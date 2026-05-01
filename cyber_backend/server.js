const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const threatRoutes = require("./routes/threats");

const app = express();

app.use(cors());
app.use(express.json()); // ✅ important
app.use("/api/auth", authRoutes);
app.use("/api/threats", threatRoutes);

const threats = [
  { id: 1, type: "Malware", country: "USA", severity: "High" },
  { id: 2, type: "Phishing", country: "India", severity: "Medium" },
  { id: 3, type: "DDoS", country: "Germany", severity: "High" },
];

// connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/cyber_dashboard";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("Mongo connected"))
  .catch((err) => console.error("Mongo error", err));
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));

app.get("/api/threats", (req, res) => {
  res.json(threats);
});

app.post("/api/threats", (req, res) => {
  const newThreat = req.body;

  threats.push({
    id: threats.length + 1,
    ...newThreat,
  });

  res.json(newThreat);
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});