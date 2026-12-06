import { Router } from "express";
import { chatWithEcho } from "../controllers/echo.controller.js";
import OpenAI from "openai";

const echoRouter = Router();

echoRouter.post("/chat", chatWithEcho);



echoRouter.get("/test-jina", async (_req, res) => {
    try {
        const apiKey = process.env.JINA_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                success: false,
                message: "JINA_API_KEY is missing",
            });
        }

        async function generateEmbedding(
            text: string,
            task: "retrieval.query" | "retrieval.passage"
        ) {
            const response = await fetch(
                "https://api.jina.ai/v1/embeddings",
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${apiKey}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        model: "jina-embeddings-v3",
                        task,
                        dimensions: 1024,
                        normalized: true,
                        embedding_type: "float",
                        input: [text],
                    }),
                }
            );

            const rawResponse = await response.text();

            let data;
            try {
                data = JSON.parse(rawResponse);
            } catch {
                throw new Error(
                    `Jina returned invalid JSON: ${rawResponse}`
                );
            }

            if (!response.ok) {
                throw new Error(
                    `Jina API Error (${response.status}): ${JSON.stringify(data)}`
                );
            }

            const embedding = data.data?.[0]?.embedding;

            if (!embedding || embedding.length !== 1024) {
                throw new Error("Invalid embedding response");
            }

            return embedding;
        }

        // Test both document and query embeddings
        const passageEmbedding = await generateEmbedding(
            "Ashish is a Full Stack Developer with MERN experience.",
            "retrieval.passage"
        );

        const queryEmbedding = await generateEmbedding(
            "What are Ashish's technical skills?",
            "retrieval.query"
        );

        return res.json({
            success: true,
            model: "jina-embeddings-v3",
            passageDimensions: passageEmbedding.length,
            queryDimensions: queryEmbedding.length,
            message: "Both embedding requests successful!",
        });

    } catch (error) {
        console.error("[JINA EMBEDDING TEST]", error);

        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Unknown error",
        });
    }
});



export default echoRouter;
