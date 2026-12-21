import "dotenv/config";

import express from "express";
import cors from "cors";

import { analyzeOpportunities } from "./services/openai.js";
import { analyzeProfile } from "./services/profileAnalyzer.js";
import { analyzeUniversities } from "./services/universityAnalyzer.js";
import { generateRoadmap } from "./services/roadmapAnalyzer.js";
import { gradeEssay } from "./services/essayGrader.js";
import { createHash, createPublicKey, createVerify } from "node:crypto";

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));


// ============================================================
// HOME
// ============================================================

app.get("/", (req, res) => {
    res.json({
        status: "working",
        message: "Backend is running!"
    });
});


// ============================================================
// ENVIRONMENT TEST
// ============================================================

app.get("/test", (req, res) => {
    res.json({
        status: "working",
        groq: !!process.env.GROQ_API_KEY,
        tavily: !!process.env.TAVILY_API_KEY,
        openai: !!process.env.OPENAI_API_KEY,
        gemini: !!process.env.GEMINI_API_KEY
    });
});


// ============================================================
// GROQ MODEL TEST
// ============================================================

app.get("/test-groq", async (req, res) => {
    try {
        if (!process.env.GROQ_API_KEY) {
            return res.status(500).json({
                success: false,
                error: "GROQ_API_KEY is missing"
            });
        }

        const response = await fetch(
            "https://api.groq.com/openai/v1/models",
            {
                headers: {
                    Authorization:
                        `Bearer ${process.env.GROQ_API_KEY}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                error: data
            });
        }

        res.json({
            success: true,
            models: (data.data || []).map(model => ({
                id: model.id,
                active: model.active,
                owned_by: model.owned_by
            }))
        });

    } catch (error) {
        console.error("Groq test failed:", error);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});


// ============================================================
// URL VERIFICATION
// ============================================================

async function verifyURL(url) {
    if (!url) return false;

    try {
        const response = await fetch(url, {
            method: "HEAD",
            redirect: "follow",
            signal: AbortSignal.timeout(8000)
        });

        if (response.ok) {
            return true;
        }
    } catch {
        // Try GET
    }

    try {
        const response = await fetch(url, {
            method: "GET",
            redirect: "follow",
            signal: AbortSignal.timeout(8000)
        });

        return response.ok;

    } catch {
        return false;
    }
}


// ============================================================
// CLEAN AI JSON
// ============================================================

function cleanAIJson(text) {
    if (typeof text !== "string") {
        return text;
    }

    let cleaned = text.trim();

    cleaned = cleaned
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");

    if (
        firstBrace !== -1 &&
        lastBrace !== -1 &&
        lastBrace > firstBrace
    ) {
        cleaned =
            cleaned.slice(firstBrace, lastBrace + 1);
    }

    return cleaned;
}


// ============================================================
// EXTRACURRICULAR OPPORTUNITIES
// ============================================================

app.post("/api/opportunities", async (req, res) => {

    try {

        const {
            major = "",
            interests = [],
            workStyles = [],
            city = "",
            country = ""
        } = req.body;


        const safeInterests =
            Array.isArray(interests)
                ? interests.filter(Boolean)
                : [];

        const safeWorkStyles =
            Array.isArray(workStyles)
                ? workStyles.filter(Boolean)
                : [];


        console.log("\n================================");
        console.log("OPPORTUNITY SEARCH");
        console.log("================================");

        console.log({
            major,
            interests: safeInterests,
            workStyles: safeWorkStyles,
            city,
            country
        });


        if (!process.env.TAVILY_API_KEY) {
            return res.status(500).json({
                success: false,
                error: "TAVILY_API_KEY is missing"
            });
        }

        if (!process.env.GROQ_API_KEY) {
            return res.status(500).json({
                success: false,
                error: "GROQ_API_KEY is missing"
            });
        }


        // --------------------------------------------------------
        // TAVILY QUERY
        // --------------------------------------------------------

        const query = `
${major}
${safeInterests.join(" ")}
${safeWorkStyles.join(" ")}

${city}, ${country}

high school extracurricular opportunities
research internships
student competitions
hackathons
volunteering
youth programs
leadership programs
summer programs
student organizations
`;

        console.log("Tavily query:", query);


        // --------------------------------------------------------
        // TAVILY
        // --------------------------------------------------------

        const tavilyResponse =
            await fetch(
                "https://api.tavily.com/search",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        api_key:
                            process.env.TAVILY_API_KEY,

                        query,

                        search_depth:
                            "advanced",

                        max_results: 8,

                        include_answer:
                            false,

                        include_raw_content:
                            false
                    })
                }
            );


        if (!tavilyResponse.ok) {

            const errorText =
                await tavilyResponse.text();

            console.error(
                "Tavily error:",
                errorText
            );

            return res.status(500).json({
                success: false,
                error:
                    `Tavily error: ${tavilyResponse.status}`
            });
        }


        const tavilyData =
            await tavilyResponse.json();


        const tavilyResults =
            Array.isArray(
                tavilyData.results
            )
                ? tavilyData.results
                : [];


        console.log(
            "Tavily results:",
            tavilyResults.length
        );


        // --------------------------------------------------------
        // VERIFY URLs
        // --------------------------------------------------------

        const checkedResults = [];

        for (
            const result
            of tavilyResults
        ) {

            if (!result?.url) {
                continue;
            }

            const verified =
                await verifyURL(
                    result.url
                );

            checkedResults.push({

                title:
                    result.title ||
                    "Untitled opportunity",

                url:
                    result.url,

                content:
                    result.content
                        ?.slice(0, 1200) || "",

                verified
            });
        }


        console.log(
            "Checked results:",
            checkedResults.length
        );

        console.log(
            "Verified results:",
            checkedResults.filter(
                x => x.verified
            ).length
        );


        if (checkedResults.length === 0) {

            return res.json({
                success: true,
                recommendations: []
            });
        }


        // --------------------------------------------------------
        // GROQ ANALYSIS
        // --------------------------------------------------------

        const aiResponse =
            await analyzeOpportunities(
                checkedResults,
                {
                    major,
                    interests:
                        safeInterests,
                    workStyles:
                        safeWorkStyles,
                    city,
                    country
                }
            );


        let parsed;

        try {

            parsed =
                JSON.parse(
                    cleanAIJson(
                        aiResponse
                    )
                );

        } catch {

            console.error(
                "AI JSON error:",
                aiResponse
            );

            throw new Error(
                "AI returned invalid JSON"
            );
        }


        let opportunities =
            Array.isArray(
                parsed.opportunities
            )
                ? parsed.opportunities
                : [];


        // --------------------------------------------------------
        // FALLBACK
        // --------------------------------------------------------

        if (
            opportunities.length === 0 &&
            checkedResults.length > 0
        ) {

            console.log(
                "AI returned 0 opportunities."
            );

            console.log(
                "Using Tavily fallback."
            );


            opportunities =
                checkedResults
                    .slice(0, 6)
                    .map(result => ({

                        name:
                            result.title,

                        description:
                            result.content,

                        category:
                            "Extracurricular",

                        location:
                            city ||
                            country ||
                            "Unknown",

                        whyRecommended:
                            "Found through the extracurricular opportunity search.",

                        skills: [],

                        contact: {
                            type:
                                "Not provided",
                            value:
                                "Not provided"
                        },

                        source:
                            result.url
                    }));
        }


        console.log(
            "Final opportunities:",
            opportunities.length
        );


        res.json({

            success: true,

            recommendations:
                opportunities

        });


    } catch (error) {

        console.error(
            "Extracurricular search failed:",
            error
        );

        res.status(500).json({

            success: false,

            error:
                error.message ||
                "Something went wrong"

        });
    }
});


// ============================================================
// PROFILE
// ============================================================

app.post("/api/profile", async (req, res) => {

    try {

        const analysis =
            await analyzeProfile(
                req.body
            );

        res.json({

            success: true,

            analysis

        });

    } catch (error) {

        console.error(
            "Profile analysis error:",
            error
        );

        res.status(500).json({

            success: false,

            error:
                error.message ||
                "Profile analysis failed"

        });
    }
});


// ============================================================
// UNIVERSITIES
// ============================================================

app.post("/api/universities", async (req, res) => {

    try {

        const universities =
            await analyzeUniversities(
                req.body
            );

        res.json({

            success: true,

            universities

        });

    } catch (error) {

        console.error(
            "University analysis error:",
            error
        );

        res.status(500).json({

            success: false,

            error:
                error.message ||
                "University recommendation failed"

        });
    }
});


// ============================================================
// ROADMAP
// ============================================================

app.post("/api/roadmap", async (req, res) => {

    try {

        console.log(
            "Roadmap request received"
        );

        const roadmap =
            await generateRoadmap(
                req.body
            );


        let parsed;

        try {

            parsed =
                typeof roadmap === "string"
                    ? JSON.parse(
                        cleanAIJson(
                            roadmap
                        )
                    )
                    : roadmap;

        } catch {

            console.error(
                "Roadmap JSON error:",
                roadmap
            );

            throw new Error(
                "Roadmap AI returned invalid JSON"
            );
        }


        res.json({

            success: true,

            roadmap:
                parsed

        });

    } catch (error) {

        console.error(
            "Roadmap error:",
            error
        );

        res.status(500).json({

            success: false,

            error:
                error.message ||
                "Roadmap generation failed"

        });
    }
});


// ============================================================
// ESSAY GRADER  (Pro / Lifetime only)
// Requires the GEMINI_API_KEY environment variable.
// The caller must send their Firebase ID token as a Bearer token;
// the plan is read from Firestore users/{uid} using that same token,
// so a user can never grade without a real Pro plan.
// ============================================================

const FIREBASE_PROJECT_ID =
    process.env.FIREBASE_PROJECT_ID || "chetta-81630";

const ESSAY_DAILY_LIMIT =
    Number(process.env.ESSAY_DAILY_LIMIT) || 10;

const PRO_PLANS = new Set(["pro", "lifetime"]);

const authCache = new Map();   // sha256(token) -> { uid, plan, exp }
const usage = new Map();       // uid -> { day, count }

function httpError(status, message) {
    const e = new Error(message);
    e.status = status;
    return e;
}

// Verifies a Firebase ID token without calling any Google API that needs an
// API key (web API keys are often restricted to browser referrers).
let googleCerts = { certs: null, exp: 0 };

async function getGoogleCerts(force = false) {

    if (!force && googleCerts.certs && googleCerts.exp > Date.now()) {
        return googleCerts.certs;
    }

    const r = await fetch(
        "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com",
        { signal: AbortSignal.timeout(15000) }
    );

    if (!r.ok) {
        throw httpError(503, "Could not verify your session. Try again.");
    }

    const m = /max-age=(\d+)/.exec(r.headers.get("cache-control") || "");

    googleCerts = {
        certs: await r.json(),
        exp: Date.now() + (m ? Number(m[1]) : 3600) * 1000
    };

    return googleCerts.certs;
}

async function verifyFirebaseIdToken(token) {

    const bad = () => httpError(401, "Invalid or expired session");

    const parts = token.split(".");

    if (parts.length !== 3) throw bad();

    let header, payload;

    try {
        header = JSON.parse(Buffer.from(parts[0], "base64url").toString());
        payload = JSON.parse(Buffer.from(parts[1], "base64url").toString());
    } catch {
        throw bad();
    }

    if (header.alg !== "RS256" || !header.kid) throw bad();

    let certs = await getGoogleCerts();

    if (!certs[header.kid]) {
        certs = await getGoogleCerts(true); // keys may have rotated
    }

    const pem = certs[header.kid];

    if (!pem) throw bad();

    let valid = false;

    try {
        valid = createVerify("RSA-SHA256")
            .update(parts[0] + "." + parts[1])
            .verify(createPublicKey(pem), Buffer.from(parts[2], "base64url"));
    } catch {
        valid = false;
    }

    if (
        !valid ||
        payload.aud !== FIREBASE_PROJECT_ID ||
        payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}` ||
        !payload.sub ||
        !(payload.exp * 1000 > Date.now())
    ) {
        throw bad();
    }

    return payload.sub;
}

async function verifyUser(req) {

    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ")
        ? header.slice(7).trim()
        : "";

    if (!token) {
        throw httpError(401, "Sign in required");
    }

    const key =
        createHash("sha256").update(token).digest("hex");

    const cached = authCache.get(key);

    if (cached && cached.exp > Date.now()) {
        return cached;
    }

    // 1) verify the ID token locally (signature, issuer, audience, expiry)
    const uid = await verifyFirebaseIdToken(token);

    // 2) read the plan with the user's own token (Firestore rules apply)
    const docRes = await fetch(
        `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/users/${uid}`,
        {
            headers: { Authorization: `Bearer ${token}` },
            signal: AbortSignal.timeout(15000)
        }
    );

    let plan = "standard";

    if (docRes.ok) {
        const d = await docRes.json();
        plan = d?.fields?.plan?.stringValue || "standard";
    } else if (docRes.status !== 404) {
        throw httpError(503, "Could not verify your plan. Try again.");
    }

    const entry = { uid, plan, exp: Date.now() + 60_000 };

    authCache.set(key, entry);

    if (authCache.size > 500) {
        const now = Date.now();
        for (const [k, v] of authCache) {
            if (v.exp < now) authCache.delete(k);
        }
    }

    return entry;
}

function takeDailyQuota(uid) {

    const day = new Date().toISOString().slice(0, 10);
    const u = usage.get(uid);

    if (!u || u.day !== day) {
        usage.set(uid, { day, count: 1 });
        return true;
    }

    if (u.count >= ESSAY_DAILY_LIMIT) {
        return false;
    }

    u.count += 1;
    return true;
}

app.post("/api/essay-grade", async (req, res) => {

    try {

        const user = await verifyUser(req);

        if (!PRO_PLANS.has(user.plan)) {
            return res.status(403).json({
                success: false,
                code: "PRO_REQUIRED",
                error: "Essay grading is available on Pro."
            });
        }

        const {
            essay = "",
            prompt = "",
            essayType = "commonapp",
            language = "en"
        } = req.body || {};

        if (!takeDailyQuota(user.uid)) {
            return res.status(429).json({
                success: false,
                code: "DAILY_LIMIT",
                error: "Daily essay grading limit reached."
            });
        }

        let result;

        try {
            result = await gradeEssay({
                essay,
                promptText: prompt,
                essayType,
                language
            });
        } catch (gradeError) {
            // a failed grading must not use up the daily quota
            const u = usage.get(user.uid);
            if (u && u.count > 0) u.count -= 1;
            throw gradeError;
        }

        res.json({ success: true, result });

    } catch (error) {

        console.error("Essay grading error:", error);

        res.status(error.status || 500).json({
            success: false,
            error: error.message || "Essay grading failed"
        });
    }
});


// ============================================================
// START SERVER
// ============================================================

const PORT =
    process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(
        `Server running on port ${PORT}`
    );

});