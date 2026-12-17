/* Chetta Chance Me — deterministic chance engine.
 *
 * The AI never writes percentages. It scores the student's profile (0-100) and this
 * engine turns that score + each school's REAL acceptance rate / selectivity / SAT range
 * into a calibrated probability. Same input always gives the same output.
 *
 * Model: log-odds starting from the school's overall acceptance rate, shifted by how far
 * the student's strength is above/below a typical admitted student, then adjusted for
 * test-score fit and need-aware aid, and finally clamped so a hyper-selective school can
 * never show a "safe" number no matter how strong the profile is.
 */
(function (root) {
  "use strict";

  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function logit(p) { return Math.log(p / (1 - p)); }
  function sigmoid(x) { return 1 / (1 + Math.exp(-x)); }

  function parseSatRange(txt) {
    if (!txt) return null;
    const m = String(txt).replace(/[–—]/g, "-").match(/(\d{3,4})\s*-\s*(\d{3,4})/);
    if (!m) return null;
    const lo = +m[1], hi = +m[2];
    if (lo < 400 || hi > 1600 || hi < lo) return null;
    return [lo, hi];
  }

  /**
   * @param {number} strength   0-100 overall profile strength (from the AI review)
   * @param {object} school     {a: acceptance %, d: selectivity 0-100, sat: "1500-1570", r: region}
   * @param {object} opts       {sat: number|null, needsAid: bool, completeness: 0-100}
   * @returns {{p:number, low:number, high:number, tier:string}}
   */
  function chance(strength, school, opts) {
    opts = opts || {};
    const acc = clamp((Number(school.a) || 30) / 100, 0.005, 0.95);
    const diff = clamp(Number(school.d) || 50, 10, 100);

    // How far is the student from a typical admitted student at this school?
    const typical = diff * 0.85;
    let x = logit(acc) + (strength - typical) / 12;

    // Standardized-test fit (only if the school publishes a range and the student has a score)
    const range = parseSatRange(school.sat);
    const sat = Number(opts.sat);
    if (range && sat >= 400 && sat <= 1600) {
      const mid = (range[0] + range[1]) / 2;
      x += clamp((sat - mid) / 70, -1.6, 0.8) * 0.6;
    }

    // Need-aware aid at US schools is a real constraint for international applicants
    if (opts.needsAid && school.r === "usa") x -= 0.35;

    let p = sigmoid(x);

    // Honesty clamps: no profile makes a 4% school a coin flip, and no school is a sure thing.
    const cap = Math.min(0.94, acc * 4 + 0.06);
    const floor = Math.max(0.004, acc * 0.12);
    p = clamp(p, floor, cap);

    const comp = clamp(Number(opts.completeness) || 60, 0, 100);
    const spread = 0.45 + ((100 - comp) / 100) * 0.6;
    const low = clamp(sigmoid(logit(clamp(p, 0.002, 0.998)) - spread), floor * 0.6, cap);
    const high = clamp(sigmoid(logit(clamp(p, 0.002, 0.998)) + spread), floor, cap);

    return { p: p, low: Math.min(low, p), high: Math.max(high, p), tier: tierOf(p) };
  }

  function tierOf(p) {
    if (p < 0.25) return "reach";
    if (p < 0.65) return "target";
    return "safety";
  }

  /** Summarise a list of {p, tier} into the "My List outlook" numbers. */
  function outlook(results) {
    const out = { avg: 0, reach: { n: 0, avg: 0 }, target: { n: 0, avg: 0 }, safety: { n: 0, avg: 0 } };
    if (!results.length) return out;
    let total = 0;
    results.forEach(function (r) {
      total += r.p;
      const b = out[r.tier];
      b.n += 1; b.avg += r.p;
    });
    ["reach", "target", "safety"].forEach(function (k) { out[k].avg = out[k].n ? out[k].avg / out[k].n : 0; });
    out.avg = total / results.length;
    return out;
  }

  const api = { chance: chance, outlook: outlook, tierOf: tierOf, parseSatRange: parseSatRange };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ChettaChance = api;
})(typeof window !== "undefined" ? window : globalThis);
