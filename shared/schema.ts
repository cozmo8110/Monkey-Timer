import { z } from "zod";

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

export const users = null;
export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = { id: string; username: string; password: string };
