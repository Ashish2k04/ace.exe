import { Router } from "express";
import { chatWithEcho } from "../controllers/echo.controller.js";
import OpenAI from "openai";

const echoRouter = Router();

echoRouter.post("/chat", chatWithEcho);


echoRouter.get("/test-openai", async (_req, res) => {
    try {
        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                success: false,
                message: "OPENAI_API_KEY is missing",
            });
        }

        const openai = new OpenAI({ apiKey });

        const response = await openai.embeddings.create({
            model: "text-embedding-3-small",
            input: "Ashish is a Full Stack Developer.",
            dimensions: 1024,
            encoding_format: "float",
        });

        const embedding = response.data[0]?.embedding;

        return res.json({
            success: true,
            model: response.model,
            dimensions: embedding?.length,
            tokens: response.usage.total_tokens,
        });

    } catch (error) {
        console.error("[OPENAI EMBEDDING TEST]", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Unknown error",
        });
    }
});


export default echoRouter;
