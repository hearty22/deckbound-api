import { z } from "zod";

const runActionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("enter") }),
  z.object({ type: z.literal("choose"), roomId: z.string().min(1) }),
  z.object({ type: z.literal("play"), cardIds: z.array(z.string().min(1)).min(1).max(5) }),
  z.object({ type: z.literal("discard"), cardIds: z.array(z.string().min(1)).min(1).max(5) }),
  z.object({ type: z.literal("retreat") }),
  z.object({ type: z.literal("buy"), itemId: z.string().min(1) }),
  z.object({ type: z.literal("rest") }),
  z.object({ type: z.literal("event"), optionId: z.string().min(1) }),
  z.object({ type: z.literal("claim"), rewardId: z.string().min(1) }),
  z.object({ type: z.literal("skip") }),
  z.object({ type: z.literal("advance") }),
]);

export const runLogSchema = z.object({
  version: z.literal(1),
  seed: z.string().min(1).max(64),
  engineVersion: z.string().min(1),
  actions: z.array(runActionSchema).max(1000),
});

export const submitRunSchema = z.object({
  log: runLogSchema,
  score: z.number().int().nonnegative(),
});

export const sessionSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(2)
    .max(24)
    .regex(/^[a-zA-Z0-9_-]+$/, "Use letters, numbers, underscores or hyphens"),
});
