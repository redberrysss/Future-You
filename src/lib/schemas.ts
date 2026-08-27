import { z } from "zod";

// ---------------------------------------------------------------------------
// Zod schemas — every structured AI / engine output is validated here.
// ---------------------------------------------------------------------------

const nonEmpty = (min = 1, max = 240) =>
  z.string().trim().min(min).max(max).refine((s) => s.length > 0, "empty string");

export const ProfileSchema = z.object({
  name: z.string().trim().min(1).max(80).default(""),
  age: z.coerce.number().int().min(14).max(90),
  location: nonEmpty(0).default(""),
  education: nonEmpty(0).default(""),
  career: nonEmpty(0).default(""),
  skills: z.array(nonEmpty()).max(40).default([]),
  interests: z.array(nonEmpty()).max(40).default([]),
  goals: z.array(nonEmpty()).max(40).default([]),
  projects: z.array(nonEmpty()).max(40).default([]),
  desiredLifestyle: nonEmpty(0).default(""),
  financialGoals: nonEmpty(0).default(""),
  learnThings: z.array(nonEmpty()).max(40).default([]),
  biggestUncertainty: nonEmpty(0).default(""),
  values: z.array(nonEmpty()).max(40).default([]),
  story: nonEmpty(0).max(4000).default(""),
});

export const ProfileAnalysisSchema = z.object({
  identity: z.object({
    name: z.string().trim().max(100),
    age: z.number().int().min(14).max(90),
    location: z.string().trim().max(140),
    stage: z.string().trim().max(200),
  }),
  skills: z.array(nonEmpty()).min(1).max(30),
  interests: z.array(nonEmpty()).min(1).max(30),
  goals: z.array(nonEmpty()).min(1).max(30),
  constraints: z.array(nonEmpty()).min(0).max(20).default([]),
  values: z.array(nonEmpty()).min(0).max(20).default([]),
  uncertainties: z.array(nonEmpty()).min(1).max(20),
  currentSituation: z.object({
    headline: nonEmpty(),
    details: z.array(nonEmpty()).max(12).default([]),
  }),
  possibleDirections: z.array(nonEmpty()).min(2).max(12),
});

export const ScenarioIndicatorsSchema = z.object({
  risk: z.number().int().min(0).max(100),
  freedom: z.number().int().min(0).max(100),
  stability: z.number().int().min(0).max(100),
  skillGrowth: z.number().int().min(0).max(100),
});

const dims = z.number().int().min(0).max(100);
export const LifeDimensionsSchema = z.object({
  career: dims,
  finances: dims,
  skills: dims,
  projects: dims,
  location: dims,
  network: dims,
  lifestyle: dims,
  time: dims,
  learning: dims,
  opportunities: dims,
  risk: dims,
});

export const SnapshotIndicatorsSchema = z.object({
  careerGrowth: dims,
  financialStability: dims,
  skillDevelopment: dims,
  freeTime: dims,
  risk: dims,
  uncertainty: dims,
});

export const DecisionOptionSchema = z.object({
  label: z.string().trim().min(2).max(90),
  kind: z.enum([
    "accept-job",
    "reject-job",
    "start-business",
    "continue-studying",
    "move-country",
    "travel",
    "side-project",
    "learn-skill",
    "stay",
    "invest",
    "quit",
    "pivot",
  ]),
  effect: z.string().trim().min(4).max(200),
  branchTarget: z.string().trim().max(40).optional(),
});

export const TimelineEventSchema = z.object({
  id: z.string().trim().max(80),
  year: z.number().int().min(2024).max(2070),
  title: z.string().trim().min(2).max(90),
  category: z.enum([
    "career",
    "finance",
    "skill",
    "project",
    "location",
    "network",
    "lifestyle",
    "learning",
    "risk",
  ]),
  what: z.string().trim().min(4).max(600),
  why: z.string().trim().min(4).max(600),
  ledTo: z.string().trim().max(600),
  couldChange: z.string().trim().max(600),
  decision: z
    .object({
      intro: z.string().trim().min(2).max(200),
      options: z.array(DecisionOptionSchema).min(2).max(6),
    })
    .optional(),
  skills: z.array(z.string().trim().min(2).max(60)).max(12).default([]),
  opportunities: z.array(z.string().trim().min(2).max(60)).max(12).default([]),
  weight: z.number().int().min(1).max(10).default(5),
});

export const FutureSchema = z.object({
  id: z.string().trim().min(2).max(80),
  title: z.string().trim().min(2).max(60),
  subtitle: z.string().trim().max(140),
  archetype: z.enum(["engineer", "entrepreneur", "researcher", "creator", "stable", "unexpected"]),
  eraYear: z.number().int().min(2025).max(2080),
  location: z.string().trim().max(100),
  role: z.string().trim().max(100),
  company: z.string().trim().max(120),
  narrative: z.string().trim().min(10).max(1400),
  indicators: ScenarioIndicatorsSchema,
  snapshot: SnapshotIndicatorsSchema,
  dimensions: LifeDimensionsSchema,
  timeline: z.array(TimelineEventSchema).min(4).max(24),
  moments: z
    .array(
      z.object({
        id: z.string().max(80),
        year: z.number().int(),
        text: z.string().min(2).max(500),
      })
    )
    .min(2)
    .max(16),
  letter: z.object({
    salutation: z.string().trim().max(120),
    sections: z
      .array(z.object({ heading: z.string().max(120), body: z.string().min(4).max(1200) }))
      .min(1)
      .max(8),
    signoff: z.string().max(140),
  }),
  backwardPlan: z
    .array(z.object({ year: z.number().int(), title: z.string().max(160), note: z.string().max(400) }))
    .min(3)
    .max(16),
  bridge: z
    .array(
      z.object({
        title: z.string().min(2).max(160),
        how: z.string().min(4).max(400),
        experiment: z.string().min(4).max(400),
        effort: z.enum(["Low", "Medium", "High"]),
        fyi: z.string().max(300).optional(),
      })
    )
    .min(2)
    .max(16),
  curve: z
    .array(
      z.object({
        year: z.number().int(),
        career: dims,
        finance: dims,
        freedom: dims,
        stability: dims,
      })
    )
    .min(3)
    .max(30),
});

export const FuturesSchema = z.array(FutureSchema).min(4).max(8);

export const DecisionLabSchema = z.object({
  options: z.array(
    z.object({
      label: z.string().min(2).max(120),
      summary: z.string().min(4).max(500),
      risk: dims,
      optionality: dims,
      async: dims,
    })
  ).min(2).max(5),
  upsides: z.array(nonEmpty()).max(10),
  downsides: z.array(nonEmpty()).max(10),
  uncertainties: z.array(nonEmpty()).max(10),
  assumptions: z.array(nonEmpty()).max(10),
  questions: z.array(nonEmpty()).max(10),
  consequences: z.array(nonEmpty()).max(10),
});

export type ProfileInput = z.input<typeof ProfileSchema>;
export type ParsedProfile = z.infer<typeof ProfileSchema>;
export type ParsedAnalysis = z.infer<typeof ProfileAnalysisSchema>;
export type ParsedFuture = z.infer<typeof FutureSchema>;
export type ParsedFutures = z.infer<typeof FuturesSchema>;
export type ParsedDecisionLab = z.infer<typeof DecisionLabSchema>;

export function safeParse<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> | null {
  const r = schema.safeParse(data);
  return r.success ? r.data : null;
}