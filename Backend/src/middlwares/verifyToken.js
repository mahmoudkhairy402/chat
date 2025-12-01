import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { config } from "dotenv";
config();
export const verifyToken = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res
      .status(401)
      .json({ message: "Access denied, no token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

export const verifyAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Access denied: Admins only" });
  }
};

export const verifyUser = (req, res, next) => {
  if (req.user && req.user._id.toString() === req.params.id) {
    next();
  } else {
    res
      .status(403)
      .json({ message: "Access denied: Users can only modify their own data" });
  }
};

export const verifyUserOrAdmin = (req, res, next) => {
  if (
    req.user &&
    (req.user._id.toString() === req.params.id || req.user.role === "admin")
  ) {
    next();
  } else {
    res
      .status(403)
      .json({ message: "Access denied: Users can only modify their own data" });
  }
};
