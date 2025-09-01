const { verifyToken } = require("../utils/token");
const User = require("../models/User");
const COOKIE = process.env.COOKIE_NAME || "sid";

async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE];
    if (!token) return res.status(401).json({ message: "Non authentifié" });
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "Session invalide" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Session expirée ou invalide" });
  }
}

module.exports = { requireAuth };

