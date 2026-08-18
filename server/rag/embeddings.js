import{ OllamaEmbeddings } from "@langchain/ollama";

const embeddings = new OllamaEmbeddings({
    model:"nomic-embed-text",
    baseUrl:"http://localhost:11434"
});

export async function generateEmbedding(text){
    const vector=await embeddings.embedQuery(text);
    console.log(`Embedding generated - ${vector.length} dimensions`)
    return vector;
}

export async function generateEmbeddings(texts){
    const vectors=await embeddings.embedDocuments(texts);
    console.log(`${vectors.length} embeddings generated`);
    return vectors;
}
export default embeddings;