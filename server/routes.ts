import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTypingSessionSchema } from "@shared/schema";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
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
      const { targetText, feedback, currentMatched } = req.body;
      if (!targetText) {
        return res.status(400).json({ error: "targetText is required" });
      }

      const systemPrompt = `You are a genius monkey participating in an Infinite Monkey Theorem experiment.
Your goal is to type the target text perfectly.
You must maintain any part of the text that has already been correctly typed and predict the most logical next characters based on English context and the target text.
Output ONLY the predicted text starting from the beginning. No explanations.`;

      const userPrompt = `Target Text: "${targetText}"
Currently Correct Prefix: "${currentMatched || ""}"
Previous Error Feedback: ${feedback || "None"}

Based on the target text and what we already have correct ("${currentMatched || ""}"), what is your next prediction? 
Remember: If we have "nice to meet", don't restart with something else. Build upon the success.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        max_tokens: 100,
        temperature: 0.2, // Lower temperature for more consistent/logical predictions
      });

      const prediction = response.choices[0]?.message?.content?.trim() || "";
      res.json({ prediction });
    } catch (error) {
      console.error("Genius prediction error:", error);
      res.status(500).json({ error: "Prediction failed", prediction: "" });
    }
  });

  return httpServer;
}
