require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const sessions = {};

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.post("/api/chat", async (req, res) => {
  const { message, sessionId } = req.body;
  if (!message) return res.status(400).json({ error: "Message is required" });

  if (!sessions[sessionId]) sessions[sessionId] = [];
  sessions[sessionId].push({ role: "user", content: message });

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "You are a helpful, friendly, and intelligent AI assistant. Respond clearly and concisely." },
          ...sessions[sessionId]
        ],
        max_tokens: 1024
      }),
    });

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "Sorry, I could not process that.";

    sessions[sessionId].push({ role: "assistant", content: reply });
    if (sessions[sessionId].length > 20) sessions[sessionId] = sessions[sessionId].slice(-20);

    res.json({ reply, sessionId });
  } catch (err) {
    console.error("Groq API error:", err);
    res.status(500).json({ error: "Failed to get response" });
  }
});

app.post("/api/reset", (req, res) => {
  const { sessionId } = req.body;
  if (sessionId) delete sessions[sessionId];
  res.json({ success: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
