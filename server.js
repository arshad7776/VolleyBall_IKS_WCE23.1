const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static frontend files (index.html, style.css, script.js, assets/)
app.use(express.static(path.join(__dirname)));

// Sample REST API endpoint for college presentation demo
app.get("/api/project", (req, res) => {
  res.json({
    title: "Volleyball – The Art, History and Spirit of the Game",
    institution: "Walchand College of Engineering, Sangli",
    subject: "Indian Knowledge Systems (IKS)",
    academicYear: "2026-27",
    team: [
      "Arshad Mujawar",
      "Ashish Suryawanshi",
      "Prathamesh Indurkar",
      "Vishal Katale"
    ]
  });
});

// Fallback route for SPA / multi-page hash URLs
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Volleyball IKS Project running at http://localhost:${PORT}`);
});
