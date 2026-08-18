import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const splitter =new RecursiveCharacterTextSplitter({
    chunkSize:500,
    ChunkOverlap: 50,
    seperators:["\n\n","\n","."," ",""]
});

export async function splitText(text,metadata={}){
    const docs=await splitter.createDocuments(
        [text],
        [metadata]
    );
    console.log(' Split into ${docs.length} chunks');
    return docs;
}
export default splitter;