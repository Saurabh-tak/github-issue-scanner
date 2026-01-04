const express = require("express");
const router = express.Router();
const db = require("../db");
const { fetchOpenIssues } = require("../services/github.service");

router.post("/scan", async (req, res) => {
  try {
    const { repo } = req.body;

    if (!repo) {
      return res.status(400).json({ error: "repo is required" });
    }

    const issues = await fetchOpenIssues(repo);

    if (!issues || issues.length === 0) {
      return res.status(200).json({
        repo,
        issues_fetched: 0,
        cached_successfully: false,
        message: "No open issues found",
      });
    }

    console.log("Issues fetched:", issues.length);

    // ✅ TRANSACTION (IMPORTANT)
    const insert = db.transaction((issues) => {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO issues
        (id, repo, title, body, html_url, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      for (const issue of issues) {
        console.log("Saving issue:", issue.id);

        stmt.run(
          issue.id,
          repo,
          issue.title,
          issue.body || "",
          issue.html_url,
          issue.created_at
        );
      }
    });

    insert(issues);

    res.json({
      repo,
      issues_fetched: issues.length,
      cached_successfully: true,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to fetch issues",
      details: error.message,
    });
  }
});

module.exports = router;
