import { z } from "zod";
export * from "./models/auth";

export const typingSessionSchema = z.object({
  id: z.string(),
  targetText: z.string().min(1),
  elapsedTime: z.number(),
  totalAttempts: z.number(),
  matchedLength: z.number(),
  completed: z.boolean(),
  createdAt: z.string(),
});

export const insertTypingSessionSchema = typingSessionSchema.omit({ id: true, createdAt: true });

export type TypingSession = z.infer<typeof typingSessionSchema>;
export type InsertTypingSession = z.infer<typeof insertTypingSessionSchema>;

export const giftBoxTypes = ["legendary", "diamond", "gold", "silver", "bronze"] as const;
export type GiftBoxType = typeof giftBoxTypes[number];

export const giftBoxSchema = z.object({
  type: z.enum(giftBoxTypes),
  words: z.array(z.string()),
  receivedAt: z.string(),
});

export type GiftBox = z.infer<typeof giftBoxSchema>;

export const GIFT_BOX_WORD_COUNTS: Record<GiftBoxType, number> = {
  legendary: 50,
  diamond: 20,
  gold: 10,
  silver: 5,
  bronze: 1,
};

export const focusSessionSchema = z.object({
  id: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  durationMinutes: z.number(),
  status: z.enum(["completed", "interrupted"]),
});

export type FocusSession = z.infer<typeof focusSessionSchema>;

export const dailyMissionSchema = z.object({
  id: z.string(),
  type: z.enum(["typing_count", "pomodoro_count", "word_length"]),
  description: z.string(),
  target: z.number(),
  current: z.number(),
  completed: z.boolean(),
  rewardClaimed: z.boolean(),
  lastUpdated: z.string(),
});

export type DailyMission = z.infer<typeof dailyMissionSchema>;
export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = { id: string; username: string; password: string };
