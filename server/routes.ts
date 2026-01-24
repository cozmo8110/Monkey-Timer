import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTypingSessionSchema } from "@shared/schema";
import OpenAI from "openai";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);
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

  app.post("/api/translate-words", async (req, res) => {
    try {
      const { words } = req.body;
      if (!words || !Array.isArray(words) || words.length === 0) {
        return res.status(400).json({ error: "words array is required" });
      }

      const batchSize = 50;
      const batch = words.slice(0, batchSize);

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a translator. Translate English words to Japanese. Output valid JSON only: {"word": "日本語訳", ...}.
Be concise - use 1-3 words for each translation. If a word has multiple meanings, choose the most common one.
IMPORTANT: Output ONLY a valid JSON object, no markdown, no code blocks, no explanations.`
          },
          {
            role: "user",
            content: `Translate these English words to Japanese and return as JSON: ${JSON.stringify(batch)}`
          }
        ],
        max_tokens: 2000,
        temperature: 0.1,
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message?.content?.trim() || "{}";
      let translations: Record<string, string> = {};
      try {
        translations = JSON.parse(content);
      } catch (e) {
        console.error("Failed to parse translations:", e);
        try {
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            translations = JSON.parse(jsonMatch[0]);
          }
        } catch (e2) {
          console.error("Fallback parse also failed:", e2);
        }
      }
      
      batch.forEach(word => {
        if (!translations[word]) {
          translations[word] = "-";
        }
      });

      res.json({ translations });
    } catch (error) {
      console.error("Translation error:", error);
      res.status(500).json({ error: "Translation failed", translations: {} });
    }
  });

  app.post("/api/genius-predict", async (req, res) => {
    try {
      const { targetText, feedback, currentMatched } = req.body;
      if (!targetText) {
        return res.status(400).json({ error: "targetText is required" });
      }

      const systemPrompt = `You are an ELITE AI text predictor. Your ONLY goal is to perfectly predict the target text provided.
You are given the TARGET TEXT and the CURRENTLY MATCHED PREFIX.
You MUST output the FULL target text correctly.
If the currently matched prefix is "nice to ", and the target is "nice to meet you", your output MUST be "nice to meet you".
NEVER deviate from the target text. NEVER restart with different words if the prefix is already matching the target.
Output ONLY the predicted text. No explanations, no markers.`;

      const userPrompt = `TARGET TEXT: "${targetText}"
CURRENTLY MATCHED PREFIX: "${currentMatched || ""}"
PREVIOUS ERROR FEEDBACK: ${feedback || "None"}

Generate the prediction now. It must start with "${currentMatched || ""}" and match the TARGET TEXT exactly.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        max_tokens: 200,
        temperature: 0.0, // Absolute minimum randomness for direct matching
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
