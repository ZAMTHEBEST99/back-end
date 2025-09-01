const express = require("express");
const router = express.Router();

const {
  validateRegister,
  validateLogin,
  register,
  login,
  me,
  logout,
} = require("../controllers/auth.Controller"); // <-- chemin/nom EXACTS

const { requireAuth } = require("../middleware/auth"); // <-- bon middleware

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.get("/me", requireAuth, me);
router.post("/logout", requireAuth, logout);

module.exports = router; // <-- IMPORTANT: on exporte le router directement

