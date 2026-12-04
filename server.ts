import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function safeParseJson<T>(rawText: string | undefined): T | null {
  if (!rawText) return null;
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // 1. Suggest target roles from student's interests
  app.post("/api/ai/suggest-roles", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key is not configured. Using local interest matching instead.",
      });
    }

    const { name, year, branch, interests } = req.body ?? {};
    if (!interests || typeof interests !== "string") {
      return res.status(400).json({ error: "Please provide your interests first." });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Student profile:
Name: ${String(name || "Student")}
Year of study: Year ${Number(year) || 1}
Branch: ${String(branch || "Computer Science")}
Interests: ${interests.slice(0, 600)}

Recommend the top 3 best-fitting roles strictly from this list:
- Software Developer
- Data Analyst
- ML Engineer
- Web Developer
- Cybersecurity Analyst

Keep explanations clear, encouraging, and grounded in what college students actually learn. Never invent salaries, companies, or specific job openings.`,
        config: {
          systemInstruction:
            "You are a practical college career advisor. Return strict JSON matching the requested schema. Recommend only from the 5 allowed roles.",
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              rationale: { type: Type.STRING },
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    role: { type: Type.STRING },
                    fitReason: { type: Type.STRING },
                    matchingInterests: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: ["role", "fitReason", "matchingInterests"],
                },
              },
            },
            required: ["rationale", "suggestions"],
          },
        },
      });

      const parsed = safeParseJson<{
        rationale: string;
        suggestions: Array<{ role: string; fitReason: string; matchingInterests: string[] }>;
      }>(response.text);

      if (!parsed || !Array.isArray(parsed.suggestions) || parsed.suggestions.length === 0) {
        return res
          .status(502)
          .json({ error: "Received invalid format from AI. Using local suggestions." });
      }

      return res.json(parsed);
    } catch (err) {
      console.error("suggest-roles error:", err);
      return res.status(502).json({
        error: "Could not reach Gemini right now. Using local interest matching instead.",
      });
    }
  });

  // 2. Generate 4-week block AI Roadmap
  app.post("/api/ai/roadmap", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key is not configured. Using rule-based roadmap fallback.",
      });
    }

    const { profile, skillGaps, readinessScore, stage } = req.body ?? {};
    if (!profile?.targetRole) {
      return res.status(400).json({ error: "Target role is required to generate a roadmap." });
    }

    const gapSummary = Array.isArray(skillGaps)
      ? skillGaps
          .slice(0, 8)
          .map(
            (g: { name: string; importance: string; currentLevel: string; gapScore: number }) =>
              `- ${g.name} (Importance: ${g.importance}, Current: ${g.currentLevel}, Gap: ${g.gapScore})`
          )
          .join("\n")
      : "No skill ratings provided yet.";

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Build a 12-week personalised learning roadmap structured in three 4-week blocks (Weeks 1–4, Weeks 5–8, Weeks 9–12) for this college student:
Name: ${String(profile.name || "Student")}
Year of study: Year ${Number(profile.year) || 2}
Branch: ${String(profile.branch || "Computer Science")}
Target Role: ${String(profile.targetRole)}
Current Journey Stage: ${String(stage || "Learn")} (Readiness: ${Number(readinessScore) || 0}/100)
Interests: ${String(profile.interests || "General software engineering")}

Prioritised skill gaps:
${gapSummary}

Rules:
- Focus the earliest 4-week blocks on the largest high-importance gaps.
- Each 4-week block must have:
  1. One clear skill to learn (focusSkill).
  2. One concrete project to build (projectTitle + projectDescription) suited to a Year ${Number(profile.year) || 2} student.
  3. One free resource type to use (describe the category/type of free resource, e.g., "Official language documentation and interactive sandbox exercises" — DO NOT invent specific URLs or links).
  4. 3 actionable weekly goals.
- Never invent salaries, companies, or specific job openings.`,
        config: {
          systemInstruction:
            "You are a structured college career planner. Output strict JSON matching the schema. Never invent URLs, company names, salaries, or job listings.",
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              blocks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    blockLabel: { type: Type.STRING },
                    focusSkill: { type: Type.STRING },
                    whyItMatters: { type: Type.STRING },
                    weeklyGoals: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    projectTitle: { type: Type.STRING },
                    projectDescription: { type: Type.STRING },
                    resourceType: { type: Type.STRING },
                  },
                  required: [
                    "blockLabel",
                    "focusSkill",
                    "whyItMatters",
                    "weeklyGoals",
                    "projectTitle",
                    "projectDescription",
                    "resourceType",
                  ],
                },
              },
            },
            required: ["summary", "blocks"],
          },
        },
      });

      const parsed = safeParseJson<{
        summary: string;
        blocks: Array<{
          blockLabel: string;
          focusSkill: string;
          whyItMatters: string;
          weeklyGoals: string[];
          projectTitle: string;
          projectDescription: string;
          resourceType: string;
        }>;
      }>(response.text);

      if (!parsed || !Array.isArray(parsed.blocks) || parsed.blocks.length === 0) {
        return res
          .status(502)
          .json({ error: "AI returned an unexpected format. Using rule-based roadmap." });
      }

      return res.json(parsed);
    } catch (err) {
      console.error("roadmap error:", err);
      return res.status(502).json({
        error: "Could not reach Gemini for roadmap generation. Showing rule-based roadmap instead.",
      });
    }
  });

  // 3. Resume Reviewer
  app.post("/api/ai/resume-review", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key is not configured. Using keyword-based resume check instead.",
      });
    }

    const { resumeText, targetRole, weakestSkills, strongSkills } = req.body ?? {};
    if (!resumeText || typeof resumeText !== "string" || resumeText.trim().length < 30) {
      return res
        .status(400)
        .json({ error: "Please paste at least a short resume draft (30+ characters)." });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Evaluate this college student's resume text for the target role of "${String(targetRole || "Software Developer")}".

Student's current strongest skills: ${(Array.isArray(strongSkills) ? strongSkills : []).join(", ") || "Not specified"}
Student's biggest current skill gaps: ${(Array.isArray(weakestSkills) ? weakestSkills : []).join(", ") || "Not specified"}

Resume text:
"""
${resumeText.slice(0, 6000)}
"""

Provide:
1. score: integer 0 to 100 reflecting clarity, measurable impact, and alignment with ${String(targetRole || "Software Developer")}.
2. strengths: 3 specific things working well.
3. gapsAgainstRole: 3 concrete gaps compared to the target role (connect to their skill gaps if missing from resume).
4. rewrites: exactly 3 improved bullet rewrites based on lines/projects in the resume (or suggested project bullet framing if sparse), using measurable outcome placeholders like [X%] or [N users] where numbers were missing. Never invent company names or salary facts.`,
        config: {
          systemInstruction:
            "You are a precise technical resume reviewer for college students. Return strict JSON matching the schema.",
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              gapsAgainstRole: { type: Type.ARRAY, items: { type: Type.STRING } },
              rewrites: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    originalOrFocus: { type: Type.STRING },
                    improvedBullet: { type: Type.STRING },
                    impactNote: { type: Type.STRING },
                  },
                  required: ["originalOrFocus", "improvedBullet", "impactNote"],
                },
              },
            },
            required: ["score", "strengths", "gapsAgainstRole", "rewrites"],
          },
        },
      });

      const parsed = safeParseJson<{
        score: number;
        strengths: string[];
        gapsAgainstRole: string[];
        rewrites: Array<{ originalOrFocus: string; improvedBullet: string; impactNote: string }>;
      }>(response.text);

      if (!parsed || typeof parsed.score !== "number" || !Array.isArray(parsed.rewrites)) {
        return res
          .status(502)
          .json({ error: "AI returned invalid JSON. Showing keyword-based resume review." });
      }

      parsed.score = Math.max(0, Math.min(100, Math.round(parsed.score)));
      return res.json(parsed);
    } catch (err) {
      console.error("resume-review error:", err);
      return res.status(502).json({
        error: "Could not reach Gemini for resume review. Showing keyword-based check instead.",
      });
    }
  });

  // 4. Mock Interview Question Generator
  app.post("/api/ai/interview-question", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key is not configured. Using adaptive question bank instead.",
      });
    }

    const { targetRole, year, weakestSkills, previousQuestions, mode } = req.body ?? {};

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate ONE mock interview question for a Year ${Number(year) || 2} college student targeting the role: "${String(targetRole || "Software Developer")}".

Question focus mode: ${String(mode || "mixed")} (if mixed, balance technical and behavioural; emphasise weakest skills).
Student's weakest skills right now: ${(Array.isArray(weakestSkills) ? weakestSkills : []).join(", ") || "Core fundamentals"}
Avoid repeating these previous questions:
${
  (Array.isArray(previousQuestions) ? previousQuestions : [])
    .slice(-6)
    .map((q: string) => `- ${q}`)
    .join("\n") || "None yet"
}

Return one crisp, realistic question suitable for a college internship or entry-level placement interview, plus the target skill it tests and a short hint. Never invent company names or salary details.`,
        config: {
          systemInstruction:
            "You are an adaptive mock interview coach for college students. Return strict JSON matching the schema.",
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              category: { type: Type.STRING },
              targetSkill: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              hint: { type: Type.STRING },
            },
            required: ["question", "category", "targetSkill", "difficulty", "hint"],
          },
        },
      });

      const parsed = safeParseJson<{
        question: string;
        category: string;
        targetSkill: string;
        difficulty: string;
        hint: string;
      }>(response.text);

      if (!parsed || !parsed.question) {
        return res
          .status(502)
          .json({ error: "AI returned an invalid question. Loaded a fallback question." });
      }

      return res.json(parsed);
    } catch (err) {
      console.error("interview-question error:", err);
      return res.status(502).json({
        error:
          "Could not reach Gemini for a new question. Loaded an adaptive question from the local bank.",
      });
    }
  });

  // 5. Mock Interview Answer Evaluator
  app.post("/api/ai/interview-feedback", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key is not configured. Using structured rubric feedback instead.",
      });
    }

    const { targetRole, question, category, targetSkill, answer } = req.body ?? {};
    if (!answer || typeof answer !== "string" || answer.trim().length < 10) {
      return res
        .status(400)
        .json({ error: "Please write an answer before submitting for feedback." });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Evaluate a college student's mock interview answer.
Target Role: ${String(targetRole || "Software Developer")}
Category: ${String(category || "Technical")}
Skill Tested: ${String(targetSkill || "Problem Solving")}
Question: ${String(question || "")}

Student's Answer:
"""
${answer.slice(0, 4000)}
"""

Return:
1. score: integer 0-100 based on technical accuracy, clarity, structure (e.g., STAR for behavioural), and completeness.
2. whatWasGood: 2-3 specific strengths in their answer.
3. whatWasMissing: 2-3 concrete gaps or concepts they should add.
4. sampleAnswerOutline: 3-4 concise bullet steps showing a stronger answer outline.`,
        config: {
          systemInstruction:
            "You are a fair, supportive interview coach for college students. Return strict JSON matching the schema.",
          responseMimeType: "application/json",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              whatWasGood: { type: Type.ARRAY, items: { type: Type.STRING } },
              whatWasMissing: { type: Type.ARRAY, items: { type: Type.STRING } },
              sampleAnswerOutline: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["score", "whatWasGood", "whatWasMissing", "sampleAnswerOutline"],
          },
        },
      });

      const parsed = safeParseJson<{
        score: number;
        whatWasGood: string[];
        whatWasMissing: string[];
        sampleAnswerOutline: string[];
      }>(response.text);

      if (
        !parsed ||
        typeof parsed.score !== "number" ||
        !Array.isArray(parsed.sampleAnswerOutline)
      ) {
        return res
          .status(502)
          .json({ error: "AI returned invalid JSON. Showing structured rubric feedback." });
      }

      parsed.score = Math.max(0, Math.min(100, Math.round(parsed.score)));
      return res.json(parsed);
    } catch (err) {
      console.error("interview-feedback error:", err);
      return res.status(502).json({
        error:
          "Could not reach Gemini for interview feedback. Showing structured rubric feedback instead.",
      });
    }
  });

  // Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
