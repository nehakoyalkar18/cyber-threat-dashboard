const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

// POST /api/threats
router.post("/", authMiddleware, async (req, res) => {
  try {
    console.log("User:", req.user); // debug

    // For now just test response
    res.json({ message: "Threat uploaded successfully" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  await Threat.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

module.exports = router;