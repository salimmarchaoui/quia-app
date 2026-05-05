const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
  signup,
  login,
} = require("../controllers/authController");

router.post("/signup", signup);
router.post("/login", login);
router.get("/profile", authMiddleware, (req, res) => {
  res.json({ msg:"protected data",user: req.user });
});

module.exports = router;