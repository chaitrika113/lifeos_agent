import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import {loadPDF,loadTextFile} from "../rag/loader.js";
import {storeChunks} from "../rag/vectorstore.js";

const router=express.Router();

const storage=multer.diskStorage({
    destination:(req,file,cb)=>{
        const uploadDir="./uploads";
        if(!fs.existsSync(uploadDir)){
            fs.mkdirSync(uploadDir,{recursive:true});
        }
        cb(null,uploadDir);
    },
    filename:(req,file,cb)=>{
        const uniqueName=`${Date.now()}-${file.originalname}`;
        cb(null,uniqueName);
    }

});

const upload=multer({
    storage,
    limits:{fileSize:10*1024*1024},
    fileFilter:(req,file,cb)=> {
        const allowedTypes = [".pdf", ".txt"];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowedTypes.includes(ext)) {
            cb(null, true);
        } else {
            cb(new Error("Only PDF and TXT files are allowed"));
        }
    }
});
router.post("/upload",upload.single("file"),async (req,res)=>{
    try{
        if(!req.file){
            return res.status(400).json({error:"No file uploaded"});
        };
        const filePath =req.file.path;
        const fileName=req.file.originalname;
        const ext=path.extname(fileName).toLowerCase();

        console.log(`Processing file:${fileName}`);

        let chunks;
        if(ext===".pdf") {
            chunks=await loadPDF(filePath,{title:fileName})
        }else if(ext==".txt"){
            chunks=await loadTextFile(filePath,{title:fileName});
        }

        const count=await storeChunks(chunks,{title:fileName});

        fs.unlikeSync(filePath);

        res.json({
            success:true,
            message:'Document processed successfully',
            fileName,
            chunksStored:count
        });

    }   catch(error){
        console.error("Upload error:",error);
        res.status(500).json({error:error.message});
    }
});
export default router;