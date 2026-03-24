const express = require("express");
const path = require("path");

const app = express();
const PORT = Number(process.env.WEB_PORT || 8888);
const distDir = path.join(__dirname, "..", "dist");

app.use(express.static(distDir));

app.get("*", (_req, res) => {
  res.sendFile(path.join(distDir, "index.html"));
});

app.listen(PORT, () => {
  console.log(`TitanSecure web preview listening on http://127.0.0.1:${PORT}`);
});
