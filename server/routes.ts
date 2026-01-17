import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTypingSessionSchema } from "@shared/schema";
import OpenAI from "openai";

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // ... (previous routes)
  app.post("/api/sessions", async (req, res) => {
    try {
      const parsed = insertTypingSessionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid session data", details: parsed.error });
      }
      const session = await storage.createSession(parsed.data);
      res.status(201).json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to create session" });
    }
  });

  app.get("/api/sessions", async (_req, res) => {
    try {
      const sessions = await storage.getAllSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch session" });
    }
  });

  app.patch("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.updateSession(req.params.id, req.body);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to update session" });
    }
  });

  app.delete("/api/sessions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteSession(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete session" });
    }
  });

  app.post("/api/genius-predict", async (req, res) => {
    try {
      const { targetText, currentAttempt, isCorrect } = req.body;
      if (!targetText) {
        return res.status(400).json({ error: "targetText is required" });
      }

      const prompt = `You are a genius monkey participating in the Infinite Monkey Theorem experiment.
Target text length: ${targetText.length}
Target text start: "${targetText.substring(0, 10)}..."
Current typed progress: "${currentAttempt}"
Last character was correct: ${isCorrect}

Predict the next few characters or the rest of the text based on the target.
Output ONLY the predicted text, no explanations.`;

      const result = await model.generateContent(prompt);
      const prediction = result.response.text().trim() || "";
      res.json({ prediction });
    } catch (error) {
      console.error("Genius prediction error:", error);
      res.status(500).json({ error: "Prediction failed", prediction: "" });
    }
  });

  return httpServer;
}
