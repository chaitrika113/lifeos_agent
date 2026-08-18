import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
    title:     { type: String, required: true },
    content:   { type: String, required: true },
    embedding: { type: [Number] },   // vector for RAG — we'll fill this later
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Note", noteSchema);