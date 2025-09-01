const { body, validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { signToken } = require("../utils/token");

const validateRegister = [
  body("name").notEmpty().withMessage("Nom requis"),
  body("email").isEmail().withMessage("Email invalide"),
  body("password").isLength({ min: 6 }).withMessage("6 caractères min"),
  body("role").optional().isIn(["ADMIN", "ORGANIZER", "PARTICIPANT"]),
];

const validateLogin = [
  body("email").isEmail().withMessage("Email invalide"),
  body("password").notEmpty().withMessage("Mot de passe requis"),
];

function bad(req, res) {
  const e = validationResult(req);
  if (!e.isEmpty()) { res.status(422).json({ errors: e.array() }); return true; }
  return false;
}

async function register(req, res) {
  if (bad(req, res)) return;
  const { name, email, password, phone, role } = req.body;

  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: "Email déjà utilisé" });

  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, phone, password: hash, role: role || "PARTICIPANT" });

  const token = signToken({ id: user._id.toString(), role: user.role });
  res.cookie(process.env.COOKIE_NAME || "sid", token, {
      httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .status(201)
    .json({ user: { ...user.toObject(), password: undefined } });
}

async function login(req, res) {
  if (bad(req, res)) return;
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user) return res.status(401).json({ message: "Identifiants invalides" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: "Identifiants invalides" });

  const token = signToken({ id: user._id.toString(), role: user.role });
  res.cookie(process.env.COOKIE_NAME || "sid", token, {
      httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .json({ user: { ...user.toObject(), password: undefined } });
}

async function me(req, res) {
  res.json({ user: req.user || null });
}

async function logout(req, res) {
  res.clearCookie(process.env.COOKIE_NAME || "sid").json({ message: "Déconnecté" });
}

module.exports = { validateRegister, validateLogin, register, login, me, logout };
