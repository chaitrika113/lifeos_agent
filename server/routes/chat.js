import express from "express";
import runAgent from "../agent/loop.js";

const router = express.Router();

// store conversation history per session (simple in-memory for now)
const sessions = {};

router.post("/chat", async (req, res) => {
    try {
        const { message, sessionId } = req.body;

        if (!message) {
            return res.status(400).json({ error: "Message is required" });
        }

        // use sessionId to maintain conversation history
        // if no sessionId, start fresh
        const id = sessionId || "default";
        if (!sessions[id]) sessions[id] = [];

        // run the agent
        const { reply, history } = await runAgent(message, sessions[id]);

        // update session history
        sessions[id] = history;

        res.json({ reply, sessionId: id });

    } catch (error) {
        console.error("Chat error:", error);
        res.status(500).json({ error: error.message });
    }
});

// clear conversation history
router.post("/reset", (req, res) => {
    const { sessionId } = req.body;
    const id = sessionId || "default";
    sessions[id] = [];
    res.json({ message: "Session cleared" });
});

export default router;