import type { Profile, ProfileAnalysis } from "../types";

/**
 * Deterministic profile analysis. In AI mode this same shape is produced by
 * the server-side LLM service and validated with the same Zod schema; the demo
 * engine must produce an equally structured result from the raw profile.
 */
export function analyzeProfile(profile: Profile): ProfileAnalysis {
  const firstName = profile.name.trim().split(/\s+/)[0] || "you";
  const skills = dedupe(profile.skills.map(cleanCap));
  const interests = dedupe(profile.interests.map(cleanCap));
  const goals = dedupe(profile.goals.map(cleanCap));
  const values = dedupe(profile.values.map(cleanCap));
  const learn = dedupe(profile.learnThings.map(cleanCap));
  const constraints = dedupe(
    [
      profile.career ? `Current role: ${profile.career}` : "",
      profile.education ? `Education: ${profile.education}` : "",
      profile.location ? `Based in ${profile.location}` : "",
      profile.desiredLifestyle
        ? `Wants a lifestyle that includes ${profile.desiredLifestyle.toLowerCase()}`
        : "",
    ].filter(Boolean),
    true
  );

  const topSkill = primary(skills, profile);
  const topInterest = primary(interests, profile);
  const topGoal = primary(goals, profile);
  const learnsTech = /\b(ai|ml|machine|deep|llm|data|learn|python)\b/i.test(topSkill + " " + learn.join(" "));
  const builds = /\b(build|product|startup|company|develop|app|web|software|create)\b/i.test(
    profile.story + " " + profile.goals.join(" ")
  );
  const stableBias = /\b(stable|security|safe|steady|predict|calm|balance)\b/i.test(
    profile.story + " " + profile.values.join(" ") + " " + profile.desiredLifestyle
  );
  const freedomBias = /\b(free|autonom|independ|flexib|own|travel|remote)\b/i.test(
    profile.story + " " + profile.values.join(" ") + " " + profile.desiredLifestyle
  );
  const depthBias = /\b(deep|research|understand|theory|study|learn|science|academic)\b/i.test(
    profile.story + " " + profile.interests.join(" ")
  );
  const creativeBias = /\b(creative|design|write|content|video|art|music|teach|audience|educat)\b/i.test(
    profile.story + " " + profile.interests.join(" ")
  );

  const directions: string[] = [];
  if (builds) directions.push("Product building & entrepreneurship");
  if (learnsTech) directions.push("Applied AI & engineering depth");
  if (depthBias) directions.push("Research & advanced study");
  if (creativeBias) directions.push("Creating in public / independent work");
  if (stableBias) directions.push("A stable, compounding professional path");
  if (freedomBias) directions.push("Location-flexible, autonomous work");
  directions.push(unexpectedDirection(profile));
  const possibleDirections = dedupe(directions, true).slice(0, 6);

  const uncertainties = dedupe(
    [
      profile.biggestUncertainty.trim(),
      ...extractUncertainties(profile.story),
    ].filter(Boolean),
    true
  ).slice(0, 4);

  const headline =
    firstName && profile.career
      ? `${firstName} is a ${profile.age}-year-old ${profile.career.toLowerCase()} driven by ${(topGoal || "growth").toLowerCase()}.`
      : firstName
        ? `${firstName} is ${profile.age}, exploring a direction shaped by ${(topInterest || "curiosity").toLowerCase()}.`
        : "A profile built around curiosity and growth.";

  const details: string[] = [];
  if (skills.length) details.push(`Strongest signals: ${skills.slice(0, 3).join(", ")}.`);
  if (interests.length) details.push(`Pulls toward ${interests.slice(0, 3).join(", ").toLowerCase()}.`);
  if (profile.biggestUncertainty) details.push(`Main open question: ${profile.biggestUncertainty}.`);
  if (profile.financialGoals){const g = profile.financialGoals.trim(); details.push(`Money expectation: ${g.charAt(0).toLowerCase() + g.slice(1)}.`);}

  return {
    identity: {
      name: profile.name.trim() || "Current You",
      age: profile.age,
      location: profile.location.trim() || "unknown location",
      stage: stageLabel(profile),
    },
    skills: skills.slice(0, 12),
    interests: interests.slice(0, 12),
    goals: goals.slice(0, 10),
    constraints: constraints.slice(0, 8),
    values: values.slice(0, 10),
    uncertainties: uncertainties.slice(0, 4),
    currentSituation: {
      headline,
      details: details.slice(0, 4),
    },
    possibleDirections: possibleDirections.slice(0, 6),
  };
}

// helpers -------------------------------------------------------------------

function cleanCap(s: string) {
  const t = s.trim().replace(/\s+/g, " ");
  if (!t) return t;
  if (/^[a-z]/.test(t) && !/^(ai|ml|hr|ui|ux|seo|vr|ar|api)\b/i.test(t)) {
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  return t;
}

function dedupe(arr: string[], keepCase = false): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of arr) {
    const s = raw.trim();
    if (!s) continue;
    const key = keepCase ? s.toLowerCase() : s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
  }
  return out;
}

function primary(list: string[], profile: Profile): string {
  const story = profile.story.toLowerCase() + profile.goals.join(" ").toLowerCase();
  if (!list.length) return "";
  let best = list[0];
  let bestScore = -1;
  for (const item of list) {
    const score = story.includes(item.slice(0, 6).toLowerCase()) ? 1 : 0;
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best;
}

function extractUncertainties(story: string): string[] {
  const found: string[] = [];
  const tests: Array<[RegExp, string]> = [
    [/entrepreneur|startup|business|start building/i, "The direction of the first big risk"],
    [/career|job|work|role|employment/i, "Which path to commit to first"],
    [/money|financ|income|cash/i, "Financial runway and security"],
    [/university|degree|study|school/i, "Whether to continue formal education"],
    [/country|abroad|move|relocat|japan|overseas/i, "Where life happens"],
    [/fail/gi, "What failing at an early bet would mean"],
    [/(too late|behind|early|soon|old|young)/i, "The pressure of timing"],
  ];
  for (const [re, label] of tests) {
    if (re.test(story)) found.push(label);
  }
  const remaining = 3 - found.length;
  if (remaining > 0) {
    const fallback = [
      "How much risk the early years can absorb",
      "Which skills will still matter in 5 years",
      "Balancing security against momentum",
    ];
    for (let i = 0; i < remaining; i++) { if (fallback[i]) found.push(fallback[i]); }
  }
  return found;
}

function stageLabel(profile: Profile): string {
  const s = profile.story + " " + profile.career + " " + profile.education;
  if (/student|study|university|degree/i.test(s)) return "Early foundation — still forming the base";
  if (/junior|entry|new grad|first/i.test(s)) return "Early career — building the first real evidence";
  if (/\b\d{2}\b/.test(profile.career) && /years|experience/i.test(s)) return "Mid trajectory — compounding";
  if (/freelanc|independ|founder|own company/i.test(s)) return "Independent — learning to steer";
  return "Formative — exploring before committing";
}

function unexpectedDirection(profile: Profile): string {
  const interestLower = profile.interests.join(" ").toLowerCase();
  let a = "technology";
  let b = "education";
  if (/educat|teach|learn|writing|content/i.test(interestLower)) a = "education";
  if (/design|art|music|video|creative/i.test(interestLower)) b = "creative work";
  if (/health|sport|fitness|wellbeing/i.test(interestLower)) b = "health & wellbeing";
  if (/finance|money|invest/i.test(interestLower)) b = "financial tools";
  if (/game|gaming/i.test(interestLower)) b = "games";
  if (/travel|explor/i.test(interestLower)) b = "travel";
  if (/ai|machine|ml|data/i.test(interestLower)) a = "AI";
  if (/communit|social/i.test(interestLower)) b = "community";
  if (a === b) b = "the unexpected";
  return `${a} × ${b} — an unconventional intersection`;
}