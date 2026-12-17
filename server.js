
require("dotenv").config();

const express = require("express");
const OpenAI = require("openai");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3001;

// Check API key
if (!process.env.GROQ_API_KEY) {
    console.error("GROQ_API_KEY is missing in .env");
    process.exit(1);
}

// Groq client
const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});

// Middleware
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Homepage
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Health check
app.get("/health", (req, res) => {
    res.json({
        status: "running",
        provider: "Groq",
        model: "openai/gpt-oss-120b"
    });
});

// Chat API
app.post("/chat", async (req, res) => {
    try {
        const { messages } = req.body;

        // Validate input
        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: "Please enter a message."
            });
        }

        if (
            messages.length > 50 ||
            !messages.every(m =>
                m &&
                ["user", "assistant"].includes(m.role) &&
                typeof m.content === "string" &&
                m.content.trim().length > 0 &&
                m.content.length <= 10000
            )
        ) {
            return res.status(400).json({
                error: "Invalid message format."
            });
        }

        // Groq API request
        const completion = await groq.chat.completions.create({
            model: "openai/gpt-oss-120b",

            messages: [
                {
                    role: "system",
                    content: `
You are a friendly and intelligent AI chatbot.

Your responsibilities:
- Answer questions clearly.
- Have natural conversations.
- Help with coding and programming.
- Explain difficult topics simply.
- Be polite and helpful.
`
                },
                ...messages
            ],

            temperature: 0.7,
            max_completion_tokens: 2048
        });

        const reply =
            completion.choices[0]?.message?.content ||
            "Sorry, I could not generate a response.";

        res.json({
            success: true,
            reply: reply
        });

    } catch (error) {
        console.error("========== GROQ API ERROR ==========");
        console.error("Message:", error.message);
        console.error("Status:", error.status);
        console.error("Code:", error.code);
        console.error("====================================");

        res.status(500).json({
            success: false,
            error: error.message || "Groq API request failed."
        });
    }
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: "Route not found."
    });
});

// Start server
const server = app.listen(PORT, () => {
    console.log("==================================");
    console.log("       GROQ AI CHATBOT");
    console.log("==================================");
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Health: http://localhost:${PORT}/health`);
    console.log("Provider: Groq");
    console.log("Model: openai/gpt-oss-120b");
    console.log("==================================");
});

// Port error handling
server.on("error", (error) => {
    console.error("Server error:", error.message);

    if (error.code === "EADDRINUSE") {
        console.error(`Port ${PORT} is already occupied.`);
        console.error("Change PORT in your .env file.");
    }

    process.exit(1);
});

// Graceful shutdown
process.on("SIGINT", () => {
    console.log("\nStopping server...");

    server.close(() => {
        console.log("Server stopped.");
        process.exit(0);
    });
});
