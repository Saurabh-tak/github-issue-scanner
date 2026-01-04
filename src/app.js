const express = require("express");
const scanRoutes = require("./routes/scan.routes");
const analyzeRoutes = require("./routes/analyze.routes");
require("dotenv").config();

const app = express();
app.use(express.json());

app.use("/", scanRoutes);
app.use("/", analyzeRoutes);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
