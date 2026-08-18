import { Pinecone } from "@pinecone-database/pinecone";
import { generateEmbedding, generateEmbeddings } from "./embeddings.js";

let pineconeClient = null;

function getPinecone() {
    if (!pineconeClient) {
        pineconeClient = new Pinecone({
            apiKey: process.env.PINECONE_API_KEY
        });
    }
    return pineconeClient;
}

const indexName = process.env.PINECONE_INDEX || "lifeos";

function getIndex() {
    return getPinecone().index(indexName);
}

// store document chunks in pinecone
export async function storeChunks(chunks, metadata = {}) {
    const index = getIndex();

    const texts = chunks.map(chunk => chunk.pageContent);
    const vectors = await generateEmbeddings(texts);

    const upsertData = chunks.map((chunk, i) => ({
        id: `chunk_${Date.now()}_${i}`,
        values: vectors[i],
        metadata: {
            text: chunk.pageContent,
            source: metadata.source || "unknown",
            title: metadata.title || "untitled",
            ...metadata
        }
    }));

    await index.upsert({records:upsertData});
    console.log(`✅ Stored ${chunks.length} chunks in Pinecone`);
    return upsertData.length;
}

// search similar chunks
export async function searchSimilar(query, topK = 3) {
    const index = getIndex();

    const queryVector = await generateEmbedding(query);

    const results = await index.query({
        vector: queryVector,
        topK,
        includeMetadata: true
    });

    console.log(`🔍 Found ${results.matches.length} similar chunks`);

    return results.matches.map(match => ({
        text: match.metadata.text,
        title: match.metadata.title,
        source: match.metadata.source,
        score: match.score
    }));
}

// store a single note
export async function storeNote(title, content) {
    console.log(`storeNote called with title: ${title}`);
    const index = getIndex();

    const vector = await generateEmbedding(content);
    console.log(`Vector length: ${vector.length}`);

    await index.upsert({ records: [{
            id: `note_${Date.now()}`,
            values: vector,
            metadata: {
                text: content,
                title: title,
                type: "note"
            }
        }]});

    console.log(`✅ Note "${title}" stored in Pinecone`);
}
// search notes
export async function searchNotes(query, topK = 3) {
    const index = getIndex();

    const queryVector = await generateEmbedding(query);

    const results = await index.query({
        vector: queryVector,
        topK,
        includeMetadata: true,
        filter: { type: { $eq: "note" } }
    });

    return results.matches.map(match => ({
        text: match.metadata.text,
        title: match.metadata.title,
        score: match.score
    }));
}

export default { storeChunks, searchSimilar, storeNote, searchNotes };