const express = require("express");
const router = express.Router();
const db = require("../db");
const { analyzeIssues } = require("../services/llm.service");

router.post("/analyze", async (req, res) => {
  console.log(req.body);
  try {
    const { repo, prompt } = req.body;

    // 1. Validation
    if (!repo || !repo.includes("/")) {
      return res.status(400).json({
        error: "Invalid repo format. Use 'owner/repository-name'",
      });
    }

    if (!prompt) {
      return res.status(400).json({
        error: "prompt is required",
      });
    }

    // 2. Fetch cached issues
    const issues = db
      .prepare("SELECT title, body FROM issues WHERE repo = ?")
      .all(repo);

    // 3. Edge cases
    if (issues.length === 0) {
      return res.status(404).json({
        error: "No cached issues found. Please scan repo first.",
      });
    }

    // 4. Prepare LLM input (limit context)
    const issuesText = issues
      .slice(0, 30) // context safety
      .map(
        (issue, index) =>
          `Issue ${index + 1}:\nTitle: ${issue.title}\nBody: ${
            issue.body || "No description"
          }`
      )
      .join("\n\n");

    // 5. Call LLM
    const analysis = await analyzeIssues(prompt, issuesText);

    // 6. Response
    res.json({
      analysis,
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to analyze issues",
      details: error.message,
    });
  }
});

module.exports = router;
