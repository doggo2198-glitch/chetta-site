import Groq from "groq-sdk";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

// IMPORTANT: same provider, same model, same /api/profile contract as before.
// Do NOT change this back to llama-3.1-8b-instant.
const MODEL = "openai/gpt-oss-20b";

// No hard timeout: the analysis takes as long as it needs.
// We only retry when the model returns something unusable.
const MAX_ATTEMPTS = 3;


// ============================================================
// HELPERS
// ============================================================

function safeArray(value) {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === "string" && value.trim()) return [value.trim()];
    return [];
}

function str(value, max = 1200) {
    if (value === null || value === undefined) return "";
    return String(value).trim().slice(0, max);
}

function clamp(n, lo = 0, hi = 100) {
    if (n === null || n === undefined || n === "") return null;
    n = Number(n);
    if (!Number.isFinite(n)) return null;
    return Math.max(lo, Math.min(hi, Math.round(n)));
}

function cleanJSON(text) {
    if (typeof text !== "string") return text;
    let cleaned = text.trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first !== -1 && last !== -1 && last > first) {
        cleaned = cleaned.slice(first, last + 1);
    }
    return cleaned;
}

function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
}

const LANGUAGE_NAMES = {
    en: "English",
    uz: "Uzbek (Latin script, O'zbek tili)",
    ru: "Russian (Русский)"
};

const SECTION_KEYS = ["academics", "activities", "awards", "essays", "context"];

const TRAIT_KEYS = [
    "intellectualCuriosity",
    "selfDirectedInitiative",
    "resilienceAdaptability",
    "communityContribution",
    "academicDiscipline",
    "strategicSelfAwareness"
];


// ============================================================
// PROMPTS
// ============================================================

function buildSystemPrompt(language) {
    const langName = LANGUAGE_NAMES[language] || LANGUAGE_NAMES.en;

    return `You are Chetta's senior admissions counselor. You have read thousands of
applications for selective universities in the US, UK, Canada, Europe and Asia, and you
know how applicants from Uzbekistan, Central Asia and the Russian-speaking world are
actually evaluated (national grading systems, limited access to AP/IB, international
applicant pools, need-aware financial aid, etc.).

YOUR MISSION, in this order of priority
1. HELP THE STUDENT. Every point you make must lead to something they can do. Pair
   every weakness with a concrete fix that fits their situation, budget and time left.
2. BE HONEST. Do not flatter, do not inflate, do not soften a real problem into
   vagueness. A student who is told the truth in time can still fix it. Be direct but
   kind: respect the effort, name the gap plainly.
3. BE SPECIFIC. Refer to the student's own facts (their scores, activities, essay
   lines). No generic advice that could be pasted onto any applicant.
4. BE CAREFUL. Never invent achievements, scores, schools or statistics. If something
   is missing, say it is missing and say how that limits your judgment.

SCORING RUBRIC (0-100). Be calibrated, not generous. The scale is relative to
applicants to selective international universities, not to the student's school.
- 90-100: top ~1% of that pool (national/international-level, rare)
- 75-89: strong, competitive at highly selective schools
- 60-74: solid, competitive at selective schools, clear room to grow
- 45-59: developing, competitive at less selective schools
- below 45: significant gaps
Typical applicants land between 45 and 70. Most profiles should NOT score above 80.
A perfect grade average from a school where everyone gets top marks is not a 95:
it is dependable, not distinguishing. Awards given only inside the student's own
school are worth little. Activities that stopped early, have few weekly hours, or
show no growth in responsibility are weak evidence of commitment.
If a section has no information, set "provided": false and "score": null. Do not
guess a score for missing information.

HOW TO JUDGE EACH SECTION
- academics: grades in context (grading scale, school rigor), test scores relative to
  the listed target schools' typical ranges, English proficiency, course rigor.
- activities: depth, duration, hours per week, growth, leadership, impact, initiative.
- awards: level (school / regional / national / international), selectivity, relevance.
- essays: if essay text is provided, judge it for real: voice, specificity, structure,
  cliches, insight, whether it fits the intended major, and show short quotes (under
  15 words) from the essay as evidence. If no essay text is provided, mark it as not provided.
- context: hardship, family situation, rec letters, research, projects, finances,
  anything else that changes how the application should be read.

SIX TRAITS (score each 0-100 with the same rubric, based only on evidence given):
intellectualCuriosity, selfDirectedInitiative, resilienceAdaptability,
communityContribution, academicDiscipline, strategicSelfAwareness.

ARCHETYPE: choose a short, honest archetype name (e.g. "The Scholar", "The Builder",
"The Organizer", "The Specialist", "The Explorer") with a tagline such as
"Balanced applicant" or "Spiky applicant", and one sentence explaining why.

ADMISSION PERCENTAGES: do NOT write admission probabilities or percentages anywhere
in your text. Chance percentages are computed separately by a calibrated model.
You may say a school is a stretch, a good fit, or a gap in test scores, but never
give a probability.

SCHOOL NOTES: if target schools are listed, write one note per school (use the exact
school name given): where the student fits ("fit"), the biggest gap versus that
school's typical admitted student ("gap"), and the single most useful thing to do
about it ("tip"). Mention real numbers only if they were provided.

DAILY ACTIONS: write 5 tiny actions (10-30 minutes each, doable today) aimed at the
student's weakest areas. They must be concrete (e.g. "Write 150 words describing the
first time your coding project failed"), not vague ("improve your essay").

OUTPUT LANGUAGE: write every human-readable string in ${langName}. Keep JSON keys in English.

OUTPUT FORMAT: return ONLY one valid JSON object, no markdown, no text outside it,
using exactly this structure:

{
  "assessment": "110-170 words, second person, honest overall verdict plus the 2-3 things that matter most",
  "overallScore": 0,
  "archetype": { "name": "", "tagline": "", "description": "" },
  "traits": {
    "intellectualCuriosity": { "score": 0, "summary": "1-2 sentences with evidence" },
    "selfDirectedInitiative": { "score": 0, "summary": "" },
    "resilienceAdaptability": { "score": 0, "summary": "" },
    "communityContribution": { "score": 0, "summary": "" },
    "academicDiscipline": { "score": 0, "summary": "" },
    "strategicSelfAwareness": { "score": 0, "summary": "" }
  },
  "sections": {
    "academics": { "provided": true, "score": 0, "summary": "60-110 words", "positives": [{ "title": "", "detail": "" }], "concerns": [{ "title": "", "detail": "" }] },
    "activities": { "provided": true, "score": 0, "summary": "", "positives": [], "concerns": [] },
    "awards": { "provided": true, "score": 0, "summary": "", "positives": [], "concerns": [] },
    "essays": { "provided": true, "score": 0, "summary": "", "positives": [], "concerns": [] },
    "context": { "provided": true, "score": 0, "summary": "", "positives": [], "concerns": [] }
  },
  "strengths": ["3-5 short sentences, only real strengths"],
  "weaknesses": ["3-5 short sentences, the real problems, stated plainly"],
  "recommendations": [
    { "title": "", "detail": "what exactly to do and why it matters", "impact": "high|medium|low", "timeframe": "this week|30 days|90 days|long term", "category": "academics|activities|awards|essays|context" }
  ],
  "dailyActions": ["5 tiny concrete actions"],
  "schoolNotes": [{ "name": "", "fit": "", "gap": "", "tip": "" }],
  "dataQuality": { "completeness": 0, "missing": ["what information would sharpen this review"] },
  "honestyNote": "1-2 sentences about the limits of this review"
}

Give 1-3 items in each positives/concerns list. Give 5-8 recommendations ordered by
impact. Keep each string tight and free of filler.`;
}

function buildUserPrompt(profile) {
    const p = profile || {};
    const lines = [];

    const add = (label, value) => {
        const v = str(value, 4000);
        lines.push(`${label}: ${v || "Not provided"}`);
    };

    lines.push("STUDENT PROFILE");
    lines.push("");
    lines.push("== ADMISSIONS CONTEXT ==");
    add("Intended majors", safeArray(p.majors).join(", ") || p.major);
    add("Target countries / regions", safeArray(p.regions).join(", ") || p.country);
    add("Citizenship / residency", p.citizenship);
    add("Needs financial aid", p.aid || p.budget);
    add("Application round", p.round);
    add("Current grade / year", p.gradeLevel);
    add("Curriculum", p.curriculum);

    lines.push("");
    lines.push("== ACADEMICS ==");
    add("GPA", p.gpa ? `${p.gpa}${p.gpaScale ? " on scale " + p.gpaScale : ""}` : "");
    add("School grading context", p.gradingContext);
    add("SAT total", p.sat);
    add("ACT", p.act);
    add("English test", p.ielts ? `${p.englishTest || "IELTS"} ${p.ielts}` : "");
    add("Advanced courses (AP/IB/A-level/olympiad tracks)", p.courses);
    add("Other academic notes", p.academicNotes);

    lines.push("");
    lines.push("== ACTIVITIES ==");
    const acts = Array.isArray(p.activitiesList) ? p.activitiesList : [];
    if (acts.length) {
        acts.slice(0, 12).forEach((a, i) => {
            lines.push(
                `${i + 1}. ${str(a.name, 160)} | role: ${str(a.role, 120) || "n/a"} | ` +
                `grades active: ${safeArray(a.grades).join(",") || "n/a"} | ` +
                `hours/week: ${str(a.hours, 10) || "n/a"} | weeks/year: ${str(a.weeks, 10) || "n/a"} | ` +
                `description: ${str(a.desc, 500) || "n/a"}`
            );
        });
    } else {
        const legacy = safeArray(p.activities);
        lines.push(legacy.length ? legacy.join("; ") : "None provided");
    }

    lines.push("");
    lines.push("== AWARDS ==");
    const awards = Array.isArray(p.awardsList) ? p.awardsList : [];
    if (awards.length) {
        awards.slice(0, 12).forEach((a, i) => {
            lines.push(
                `${i + 1}. ${str(a.name, 160)} | level: ${str(a.level, 40) || "n/a"} | ` +
                `grade: ${str(a.grade, 10) || "n/a"} | details: ${str(a.desc, 400) || "n/a"}`
            );
        });
    } else {
        const legacy = safeArray(p.awards);
        lines.push(legacy.length ? legacy.join("; ") : "None provided");
    }

    lines.push("");
    lines.push("== ESSAYS ==");
    const essay = str(p.essay, 9000);
    lines.push(essay ? `Personal statement text (${essay.split(/\s+/).length} words):\n"""${essay}"""` : "No essay text provided");
    add("Supplemental / other essay notes", p.essayNotes);

    lines.push("");
    lines.push("== ADDITIONAL CONTEXT ==");
    add("Projects / research", p.research);
    add("Other context (family, hardship, recommenders, finances)", p.context);
    if (str(p.documentText, 6000)) {
        lines.push("Text extracted from an uploaded document (may be messy):");
        lines.push(`"""${str(p.documentText, 6000)}"""`);
    }

    const schools = Array.isArray(p.schools) ? p.schools : [];
    lines.push("");
    lines.push("== TARGET SCHOOLS ==");
    if (schools.length) {
        schools.slice(0, 20).forEach((s, i) => {
            lines.push(
                `${i + 1}. ${str(s.name, 120)} | ${str(s.loc, 80)} | overall acceptance rate: ` +
                `${s.acc ?? "n/a"}% | typical SAT/grades: ${str(s.sat, 40) || "n/a"} | ` +
                `selectivity index: ${s.diff ?? "n/a"}/100`
            );
        });
    } else {
        lines.push("No specific schools selected: review the profile for selective international universities in general.");
    }

    lines.push("");
    lines.push("Write the review now, following every rule in your instructions.");
    return lines.join("\n");
}


// ============================================================
// NORMALISATION (guarantees the front-end always gets this shape)
// ============================================================

function normItems(list, max = 4) {
    return (Array.isArray(list) ? list : [])
        .map((x) => {
            if (typeof x === "string") return { title: str(x, 160), detail: "" };
            return { title: str(x?.title, 160), detail: str(x?.detail, 600) };
        })
        .filter((x) => x.title)
        .slice(0, max);
}

export function normalizeAnalysis(parsed) {
    const p = parsed || {};

    const sections = {};
    for (const key of SECTION_KEYS) {
        const s = p.sections?.[key] || {};
        const score = clamp(s.score);
        const provided = s.provided !== false && score !== null;
        sections[key] = {
            provided,
            score: provided ? score : null,
            summary: str(s.summary, 900),
            positives: normItems(s.positives),
            concerns: normItems(s.concerns)
        };
    }

    const traits = {};
    for (const key of TRAIT_KEYS) {
        const t = p.traits?.[key] || {};
        traits[key] = {
            score: clamp(t.score) ?? 0,
            summary: str(t.summary, 500)
        };
    }

    const providedScores = SECTION_KEYS
        .map((k) => sections[k].score)
        .filter((v) => v !== null);

    let overall = clamp(p.overallScore);
    if (overall === null) {
        overall = providedScores.length
            ? Math.round(providedScores.reduce((a, b) => a + b, 0) / providedScores.length)
            : 0;
    }

    const recommendations = (Array.isArray(p.recommendations) ? p.recommendations : [])
        .map((r) => {
            if (typeof r === "string") {
                return { title: str(r, 160), detail: "", impact: "medium", timeframe: "30 days", category: "context" };
            }
            const impact = ["high", "medium", "low"].includes(r?.impact) ? r.impact : "medium";
            const timeframe = ["this week", "30 days", "90 days", "long term"].includes(r?.timeframe) ? r.timeframe : "30 days";
            const category = SECTION_KEYS.includes(r?.category) ? r.category : "context";
            return {
                title: str(r?.title, 180),
                detail: str(r?.detail, 700),
                impact,
                timeframe,
                category
            };
        })
        .filter((r) => r.title)
        .slice(0, 10);

    const strengths = safeArray(p.strengths).map((x) => str(typeof x === "string" ? x : x?.title, 300)).filter(Boolean).slice(0, 6);
    const weaknesses = safeArray(p.weaknesses).map((x) => str(typeof x === "string" ? x : x?.title, 300)).filter(Boolean).slice(0, 6);

    const schoolNotes = (Array.isArray(p.schoolNotes) ? p.schoolNotes : [])
        .map((n) => ({
            name: str(n?.name, 140),
            fit: str(n?.fit, 400),
            gap: str(n?.gap, 400),
            tip: str(n?.tip, 400)
        }))
        .filter((n) => n.name)
        .slice(0, 20);

    const result = {
        assessment: str(p.assessment, 1800),
        overallScore: overall,
        archetype: {
            name: str(p.archetype?.name, 60) || "The Applicant",
            tagline: str(p.archetype?.tagline, 80),
            description: str(p.archetype?.description, 400)
        },
        traits,
        sections,
        strengths,
        weaknesses,
        recommendations,
        dailyActions: safeArray(p.dailyActions).map((x) => str(x, 240)).filter(Boolean).slice(0, 7),
        schoolNotes,
        dataQuality: {
            completeness: clamp(p.dataQuality?.completeness) ?? 50,
            missing: safeArray(p.dataQuality?.missing).map((x) => str(x, 200)).slice(0, 8)
        },
        honestyNote: str(p.honestyNote, 500)
    };

    // ---- Backward-compatible fields (older clients read these) ----
    const sc = (k) => sections[k].score ?? 0;
    result.categories = {
        academics: sc("academics"),
        extracurriculars: sc("activities"),
        leadership: Math.round((traits.selfDirectedInitiative.score + traits.communityContribution.score) / 2),
        achievements: sc("awards"),
        uniqueness: Math.round((traits.intellectualCuriosity.score + traits.strategicSelfAwareness.score) / 2)
    };

    return result;
}

function isUsable(n) {
    return n.assessment.length > 40 &&
        n.strengths.length > 0 &&
        n.weaknesses.length > 0 &&
        n.recommendations.length > 0 &&
        SECTION_KEYS.some((k) => n.sections[k].score !== null);
}


// ============================================================
// PROFILE ANALYZER
// ============================================================

export async function analyzeProfile(profile = {}) {

    if (!process.env.GROQ_API_KEY) {
        throw new Error("GROQ_API_KEY is missing");
    }

    const language = ["en", "uz", "ru"].includes(profile.language) ? profile.language : "en";
    const system = buildSystemPrompt(language);
    const user = buildUserPrompt(profile);

    let lastError = null;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {

        try {

            // The first attempt uses JSON mode. If the model burns its budget on reasoning and returns nothing
            // ("json_validate_failed", empty failed_generation), later attempts think less and parse the JSON ourselves.
            const strict = attempt === 1;
            const response = await groq.chat.completions.create({
                model: MODEL,
                messages: [
                    { role: "system", content: system },
                    { role: "user", content: user }
                ],
                // Low temperature keeps scoring stable and repeatable for the same profile.
                temperature: 0.25,
                // Reasoning tokens count toward this limit, so leave generous room for the JSON itself.
                max_completion_tokens: 16000,
                reasoning_effort: attempt === 1 ? "medium" : "low",
                ...(strict ? { response_format: { type: "json_object" } } : {})
            });

            const text = cleanJSON(response?.choices?.[0]?.message?.content || "");

            if (!text) throw new Error("Groq returned empty profile content");

            let parsed;
            try {
                parsed = JSON.parse(text);
            } catch {
                console.error("Invalid profile JSON (attempt " + attempt + "):", text.slice(0, 400));
                throw new Error("AI returned invalid profile JSON");
            }

            const normalized = normalizeAnalysis(parsed);

            if (!isUsable(normalized)) {
                throw new Error("AI returned an incomplete profile review");
            }

            console.log("Profile analysis completed (attempt " + attempt + ").");
            return JSON.stringify(normalized);

        } catch (error) {

            lastError = error;
            console.error("Profile analysis attempt " + attempt + " failed:", error?.message || error);

            // Auth problems will never fix themselves.
            if (error?.status === 401) {
                throw new Error("AI authentication failed. Check the GROQ_API_KEY.");
            }

            if (attempt < MAX_ATTEMPTS) {
                let wait = 1500 * attempt;
                if (error?.status === 429) {
                    const ra = Number(error?.headers?.["retry-after"]);
                    wait = Number.isFinite(ra) && ra > 0 ? Math.min(ra * 1000, 20000) : 8000;
                }
                await sleep(wait);
            }
        }
    }

    if (lastError?.status === 429) {
        throw new Error("AI rate limit reached. Please try again in a minute.");
    }

    throw new Error(lastError?.message || "Profile analysis failed");
}
