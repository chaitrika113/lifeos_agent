import fs from "fs";
import path from "path";
import { createRequire } from "module";
const require =createRequire(import.meta.url);
const pdfParse = require("pdf-parse");
import { splitText } from "./splitter.js";

export async function loadPDF(filePath,metadata={}){
    console.log(`loading PDF:${filePath}`);

    const dataBuffer=fs.readFileSync(filePath);
    const pdfData= await pdfParse(dataBuffer);

    console.log(`Extracted ${pdfData.text.length} characters from PDF`);

    const chunks=await splitText(pdfData.text,{
        source: path.basename(filePath),
        type:"document",
        ...metadata
    });

   return chunks;
}

export async function loadTextFile(filePath,metadata={}){
    console.log(`Loading text file:${filePath}`);
    const text=fs.readFileSync(filePath,"utf-8");

    const chunks =await splitText(text,{
        source:path.basename(filePath),
        type:"document",
        ...metadata
    });
    return chunks;
}
export async function loadRawText(text,metadata={}){
    const chunks=await splitText(text,{
        type:"note",
        ...metadata
    });
    return chunks;
}

export default {loadPDF,loadTextFile,loadRawText};