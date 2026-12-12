const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Role 3: verifies the JWT and attaches the logged-in user to req.user.
async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    if (!token) {
      return res.status(401).json({ message: "Access denied. Please provide a token." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Invalid token. User not found." });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

// Role 3: Access rule — only officers may resolve complaints.
function allowOfficer(req, res, next) {
  if (!req.user || req.user.role !== "officer") {
    return res.status(403).json({ message: "Forbidden. Only an officer can resolve complaints." });
  }
  next();
}

module.exports = { authenticateToken, allowOfficer };
