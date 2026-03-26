const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
require("dotenv").config();

const isAuth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.split(" ")[1];
    console.log("Token:", token); // Debugging

    if (!token) {
      return res.status(401).json({ msg: "No token, authorization denied" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Decoded Token:", decoded); // Debugging

    // Validate the decoded id as a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(decoded.id)) {
      console.error("Invalid ObjectId in token:", decoded.id); // Debugging
      return res.status(400).json({ msg: "Invalid user ID in token." });
    }

    req.user = decoded; // Attach the decoded token to req.user
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      res.status(401).json({ msg: "Token expired" });
    } else {
      console.error("Authentication error:", error.stack); // Log the full error stack
      res.status(500).json({ msg: "Server error" });
    }
  }
};

module.exports = isAuth;