import express from "express"
import { Login, Logout, RefreshToken, Register } from "../controller/user.controller.js";

const router = express.Router();
router.post("/register",Register);
router.post("/login",Login);
router.post("/refresh-token",RefreshToken);
router.post("/logout",Logout);

export default router;