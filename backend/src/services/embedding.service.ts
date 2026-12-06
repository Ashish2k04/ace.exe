// import { config } from "../config/config.js";
// import { Pinecone } from '@pinecone-database/pinecone';
// import { CohereEmbeddings } from "@langchain/cohere";

// const embeddings = new CohereEmbeddings({
//    apiKey: config.COHERE_EMBEDDING_API_KEY,
//    model: "embed-english-v3.0"
// })

// const fallBackEmbeddings = new CohereEmbeddings({
//    apiKey: config.COHERE_QUESTION_REWRITER_API_KEY,
//    model: "embed-english-v3.0"
// })

// const pc = new Pinecone({
//     apiKey: config.PINECONE_API_KEY
// })

// const index = pc.index(config.PINECONE_INDEX_NAME);

// export async function userQuery(question: string) {
//    let queryEmbedding: number[];
//    try{
//       queryEmbedding = await embeddings.embedQuery(question);
//    }
//    catch(error) {
//       console.error("Primary Embedding Failed. Trying fallback...", error);
//       queryEmbedding = await fallBackEmbeddings.embedQuery(question); 
//    }

//    const result = await index.query({
//      vector: queryEmbedding,
//      topK: 10,
//      includeMetadata: true
//    })
   
//    return result;
// }


import { config } from "../config/config.js";
import { Pinecone } from "@pinecone-database/pinecone";

type JinaEmbeddingResponse = {
    data?: Array<{
        embedding?: number[];
    }>;
};

const pc = new Pinecone({
    apiKey: config.PINECONE_API_KEY,
});

const index = pc.index(config.PINECONE_INDEX_NAME);

async function generateEmbedding(
    text: string,
    task: "retrieval.query" | "retrieval.passage"
): Promise<number[]> {
    const response = await fetch(
        "https://api.jina.ai/v1/embeddings",
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${config.JINA_API_KEY}`,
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

    const data = await response.json() as JinaEmbeddingResponse;

    if (!response.ok) {
        throw new Error(
            `Jina Embedding API failed: ${response.status} ${JSON.stringify(data)}`
        );
    }

    const embedding = data.data?.[0]?.embedding;

    if (!embedding || embedding.length !== 1024) {
        throw new Error("Jina returned an invalid embedding.");
    }

    return embedding;
}

export async function userQuery(question: string) {
    const queryEmbedding = await generateEmbedding(
        question,
        "retrieval.query"
    );

    const result = await index.query({
        vector: queryEmbedding,
        topK: 10,
        includeMetadata: true,
    });

    return result;
}



