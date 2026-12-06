// import { Router } from "express";
// import { chatWithEcho } from "../controllers/echo.controller.js";

// const echoRouter = Router();

// echoRouter.post("/chat", chatWithEcho);

// export default echoRouter;


import { Router } from "express";
import { chatWithEcho } from "../controllers/echo.controller.js";
import { config } from "../config/config.js";

const echoRouter = Router();

echoRouter.post("/chat", chatWithEcho);

// Temporary Cohere direct API test
echoRouter.get("/test-cohere", async (_req, res) => {
    try {
        const response = await fetch("https://api.cohere.com/v1/embed", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${config.COHERE_QUESTION_REWRITER_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "embed-english-v3.0",
                texts: ["Hello from Render"],
                input_type: "search_query"
            })
        });

        const data = await response.text();

        return res.status(response.status).json({
            status: response.status,
            headers: Object.fromEntries(response.headers.entries()),
            response: data
        });

    } catch (error) {
        console.error("[COHERE TEST]", error);

        return res.status(500).json({
            message: "Direct Cohere request failed"
        });
    }
});

export default echoRouter;
