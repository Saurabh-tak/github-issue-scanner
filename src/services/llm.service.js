const axios = require("axios");

async function analyzeIssues(prompt, issuesText) {
  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a senior software engineering analyst.",
          },
          {
            role: "user",
            content: `${prompt}\n\nGitHub Issues:\n${issuesText}`,
          },
        ],
        temperature: 0.4,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    throw new Error("LLM analysis failed");
  }
}

module.exports = { analyzeIssues };
