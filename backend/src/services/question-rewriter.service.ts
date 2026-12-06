// import { config } from "../config/config.js";
// import { ChatCohere } from "@langchain/cohere";
// import { SystemMessage, HumanMessage } from "@langchain/core/messages";
// import { QUESTION_REWRITER_PROMPT } from "../prompts/echo.prompt.js";


// const cohere = new ChatCohere({
//     apiKey: config.COHERE_QUESTION_REWRITER_API_KEY,
//     model: "command-r-plus-08-2024"
// });

// export async function rewriteQuestion (question: string) {
//       const response = await cohere.invoke([
//         new SystemMessage(QUESTION_REWRITER_PROMPT),
//         new HumanMessage(question)
//       ]);

//       console.log("Response from question-file", response.content);
//       return response.content
// }


import { config } from "../config/config.js";
import { ChatGroq } from "@langchain/groq";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { QUESTION_REWRITER_PROMPT } from "../prompts/echo.prompt.js";

const groq = new ChatGroq({
    apiKey: config.GROQ_API_KEY,
    model: "openai/gpt-oss-120b",
});

export async function rewriteQuestion(question: string): Promise<string> {
    const response = await groq.invoke([
        new SystemMessage(QUESTION_REWRITER_PROMPT),
        new HumanMessage(question),
    ]);

    if (typeof response.content !== "string") {
        throw new Error("Groq returned an invalid rewritten question.");
    }

    console.log("[GROQ] Rewritten question:", response.content);

    return response.content;
}
