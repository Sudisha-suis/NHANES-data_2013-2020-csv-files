// Copies the built app to /docs, the folder GitHub Pages publishes. Run: npm run web
const fs = require("fs");
fs.rmSync("../docs", { recursive: true, force: true }); fs.cpSync("dist", "../docs", { recursive: true });
fs.writeFileSync("../docs/.nojekyll", ""); console.log("Web version is in /docs");
