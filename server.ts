import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Gemini Initialization
  const ai = new GoogleGenAI({ 
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // JSON Body Parser
  app.use(express.json());

  // API routes go here
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Mock Database for Usage Tracking
  const userUsageDb: Record<string, { count: number; limit: number }> = {};

  app.get("/api/user/usage", (req, res) => {
    const userId = req.query.userId as string;
    if (!userId) return res.status(400).json({ error: "Missing userId" });
    
    if (!userUsageDb[userId]) {
      // Initialize with 0 usage for new users
      userUsageDb[userId] = { count: 0, limit: 100 };
    }
    
    res.json(userUsageDb[userId]);
  });

  app.post("/api/user/usage/increment", (req, res) => {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: "Missing userId" });

    if (!userUsageDb[userId]) {
      userUsageDb[userId] = { count: 0, limit: 100 };
    }
    
    // Increment usage
    userUsageDb[userId].count += 1;
    res.json(userUsageDb[userId]);
  });

  app.post("/api/analytics/analyze-question", async (req, res) => {
    const { question, schema } = req.body;
    if (!question || !schema) {
      return res.status(400).json({ error: "Missing question or schema" });
    }

    // If Gemini API key is not set, generate dynamic mock analysis based on the provided question
    if (!process.env.GEMINI_API_KEY) {
      const mockData = Array.from({ length: 6 }, (_, i) => ({ 
        name: `Segment ${i + 1}`, 
        value: Math.floor(Math.random() * 5000) + 1000 
      }));
      
      const mock = {
        intent: question.toLowerCase().includes('trend') ? "trend" : "comparison",
        subjectColumn: schema[0]?.name || "Category",
        metricColumn: schema.find((s: any) => s.type === "numeric")?.name || "Value",
        explanation: `Analysis of your question: "${question}". Showing distribution across available data points.`,
        data: mockData
      };
      return res.json(mock);
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: [{
          role: "user",
          parts: [{
            text: `You are a Data Analyst. Analyze this business question against the dataset schema provided.
            
Question: "${question}"
Schema (Column Name & Detected Type):
${schema.map((s: any) => `- ${s.name}: ${s.type}`).join('\n')}

Intents:
- "trend": Analysis over time. Requires a 'date' type subject.
- "comparison": Comparing categories. Requires a 'category' or 'string' subject.
- "top_performers": Identifying best items. Requires 'category' or 'string' subject and 'numeric' metric.
- "anomaly": Finding outliers. Requires 'numeric' metric.
- "summary": Single aggregate value (total revenue, average cost, etc.). Requires 'numeric' metric.

Rules:
1. 'subjectColumn' must be the dimension (X-axis).
2. 'metricColumn' must be the value (Y-axis), usually numeric.
3. If the question implies revenue but no 'Revenue' column exists, look for columns like 'Sales', 'Total', 'Price', 'Amount'.

Return JSON:
{
  "intent": "trend | comparison | top_performers | anomaly | summary",
  "subjectColumn": "exact_column_name",
  "metricColumn": "exact_column_name",
  "explanation": "Brief explanation of what this query will show"
}`
          }]
        }],
        config: {
          responseMimeType: "application/json",
        }
      });

      res.json(JSON.parse(response.text!));
    } catch (error) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Failed to analyze question" });
    }
  });

  app.post("/api/analytics/process", (req, res) => {
    const { data, schema } = req.body;
    if (!data || !schema) {
      return res.status(400).json({ error: "Missing data or schema" });
    }
    res.json({ status: "processed", count: data.length });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.post("/api/analytics/explain", async (req, res) => {
    const { analysisResult, question } = req.body;
    if (!analysisResult) {
      return res.status(400).json({ error: "Missing analysis data" });
    }
    // Mock explanation if API key missing
    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        whatHappened: `Successfully analyzed "${question || "your query"}".`,
        whyItMatters: "This breakdown helps pinpoint which segments are driving your key metrics.",
        evidence: `The visualization identifies ${analysisResult.data?.length || 0} distinct categories in this view.`,
        recommendedAction: "Examine the largest segments to identify expansion opportunities or cost-saving areas."
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-1.5-flash",
        contents: [{
          role: "user",
          parts: [{
            text: `You are a professional Business Intelligence Analyst. Explain these data results in plain English for a business owner.
            
Context/Question: "${question || "General data overview"}"
Data Summary: ${JSON.stringify(analysisResult)}

Your response MUST follow this exact structure in JSON:
{
  "whatHappened": "What does this data show? (summary)",
  "whyItMatters": "Why is this significant for the business? (impact)",
  "evidence": "Mention 1-2 specific numbers from the results.",
  "recommendedAction": "One clear, actionable advice for the owner."
}`
          }]
        }],
        config: {
          responseMimeType: "application/json",
        }
      });

      res.json(JSON.parse(response.text!));
    } catch (error) {
      console.error("AI Explanation Error:", error);
      res.status(500).json({ error: "Failed to generate AI explanation" });
    }
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
