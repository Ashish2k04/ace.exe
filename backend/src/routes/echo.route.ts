// import { Router } from "express";
// import { chatWithEcho } from "../controllers/echo.controller.js";

// const echoRouter = Router();

// echoRouter.post("/chat", chatWithEcho);

// export default echoRouter;

import { GoogleGenAI } from "@google/genai";
import { config } from "../config/config.js";
import { Router } from "express";

const echoRouter = Router();

echoRouter.get("/test-gemini", async (_req, res) => {
    try {
        const ai = new GoogleGenAI({
            apiKey: config.GEMINI_API_KEY,
        });

        const response = await ai.models.embedContent({
            model: "gemini-embedding-001",
            contents: "Testing Gemini embeddings on Render",
            config: {
                outputDimensionality: 768,
            },
        });

        const embedding = response.embeddings?.[0]?.values;

        if (!embedding) {
            throw new Error("Embedding not generated");
        }

        return res.json({
            success: true,
            model: "gemini-embedding-001",
            dimensions: embedding.length,
        });

    } catch (error) {
        console.error("[GEMINI TEST ERROR]", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Unknown error",
        });
    }
});

export default echoRouter;
