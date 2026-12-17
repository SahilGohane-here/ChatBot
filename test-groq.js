
require("dotenv").config();
const OpenAI = require("openai");

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

async function test() {
  try {
    console.log("Testing Groq API...");

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "user", content: "Say Hello!" }
      ]
    });

    console.log("SUCCESS!");
    console.log(response.choices[0].message.content);

  } catch (error) {
    console.log("FAILED!");
    console.log("Status:", error.status);
    console.log("Error:", error.message);
  }
}

test();
