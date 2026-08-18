import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./db/connect.js";
import chatRouter from "./routes/chat.js";
import uploadRouter from "./routes/upload.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

const app = express();

// middleware
app.use(cors());
app.use(express.json());

// static files ← must be before routes
app.use(express.static(path.join(__dirname, "../client")));

// routes
app.use("/api", chatRouter);
app.use("/api", uploadRouter);

// health check
app.get("/health", (req, res) => {
    res.json({ status: "LifeOS agent is running 🚀" });
});

// start server
const PORT = process.env.PORT || 3000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`LifeOS server running on port ${PORT}`);
    });
});