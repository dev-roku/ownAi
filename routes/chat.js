import { Router } from "express";
import Thread from "../models/Thread.js";
import getOpenAIResponse from "../utils/openai.js";

const router = Router();

// GET /threads — list all threads (summary only)
router.get("/threads", async (req, res) => {
    try {
        const threads = await Thread.find()
            .sort({ updatedAt: -1 })
            .select("threadId title updatedAt")
            .lean();
        res.json(threads);
    } catch (err) {
        console.error("Error fetching threads:", err.message);
        res.status(500).json({ error: "Failed to fetch threads" });
    }
});

// GET /threads/:threadId — get a single thread with messages
router.get("/threads/:threadId", async (req, res) => {
    try {
        const thread = await Thread.findOne({ threadId: req.params.threadId });
        if (!thread) {
            return res.status(404).json({ error: "Thread not found" });
        }
        res.json(thread);
    } catch (err) {
        console.error("Error fetching thread:", err.message);
        res.status(500).json({ error: "Failed to fetch thread" });
    }
});

// POST /chat — send a message and get AI reply
router.post("/chat", async (req, res) => {
    try {
        const { message, threadId } = req.body;

        if (!message || !threadId) {
            return res.status(400).json({ error: "message and threadId are required" });
        }

        // Find or create the thread
        let thread = await Thread.findOne({ threadId });
        let isNewThread = false;

        if (!thread) {
            isNewThread = true;
            thread = new Thread({
                threadId,
                title: message.substring(0, 40),
                messages: [],
            });
        }

        // Push the user message
        thread.messages.push({ role: "user", content: message });

        // Build conversation history for OpenAI context
        const conversationHistory = thread.messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
        }));

        // Get AI response
        const assistantReply = await getOpenAIResponse(conversationHistory);

        // Push assistant reply
        thread.messages.push({ role: "assistant", content: assistantReply });

        // Save the thread
        await thread.save();

        res.json({ reply: assistantReply, threadId });
    } catch (err) {
        console.error("Error in /chat:", err.message);
        res.status(500).json({ error: "Failed to get AI response" });
    }
});

// DELETE /threads/:threadId — delete a thread
router.delete("/threads/:threadId", async (req, res) => {
    try {
        const thread = await Thread.findOneAndDelete({ threadId: req.params.threadId });
        if (!thread) {
            return res.status(404).json({ error: "Thread not found" });
        }
        res.json({ message: "Thread deleted successfully" });
    } catch (err) {
        console.error("Error deleting thread:", err.message);
        res.status(500).json({ error: "Failed to delete thread" });
    }
});

export default router;
