import express from "express";
import {
  register,
  login,
  logout,
  updateProfile,
  checkAuth,
} from "../controllers/auth.controller.js";
import { verifyToken } from "../middlwares/verifyToken.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.put("/updateProfile", verifyToken, updateProfile);
router.get("/checkAuth", verifyToken, checkAuth);

export default router;
