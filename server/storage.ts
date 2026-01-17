import { type TypingSession, type InsertTypingSession } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createSession(session: InsertTypingSession): Promise<TypingSession>;
  getSession(id: string): Promise<TypingSession | undefined>;
  getAllSessions(): Promise<TypingSession[]>;
  updateSession(id: string, updates: Partial<InsertTypingSession>): Promise<TypingSession | undefined>;
  deleteSession(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, TypingSession>;

  constructor() {
    this.sessions = new Map();
  }

  async createSession(insertSession: InsertTypingSession): Promise<TypingSession> {
    const id = randomUUID();
    const session: TypingSession = {
      ...insertSession,
      id,
      createdAt: new Date().toISOString(),
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSession(id: string): Promise<TypingSession | undefined> {
    return this.sessions.get(id);
  }

  async getAllSessions(): Promise<TypingSession[]> {
    return Array.from(this.sessions.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async updateSession(id: string, updates: Partial<InsertTypingSession>): Promise<TypingSession | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;

    const updatedSession = { ...session, ...updates };
    this.sessions.set(id, updatedSession);
    return updatedSession;
  }

  async deleteSession(id: string): Promise<boolean> {
    return this.sessions.delete(id);
  }
}

export const storage = new MemStorage();
