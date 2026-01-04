const axios = require("axios");

async function fetchOpenIssues(repo) {
  const issues = [];
  let page = 1;

  const response = await axios.get(
    `https://api.github.com/repos/${repo}/issues`,
    {
      params: {
        state: "open",
        per_page: 100,
        page,
      },
      headers: {
        Accept: "application/vnd.github+json",
      },
    }
  );

  issues.push(...response.data.filter((i) => !i.pull_request));
  page++;
  console.log(issues);

  return issues;
}

module.exports = { fetchOpenIssues };
