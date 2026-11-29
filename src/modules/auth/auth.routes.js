import { Router } from "express";

import { register, login, logout, getMe } from "./auth.controller.js";

import {
	registerSchema,
	loginSchema,
	validateRequest,
} from "./auth.validation.js";

import { authenticate } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", validateRequest(registerSchema), register);

router.post("/login", validateRequest(loginSchema), login);

router.post("/logout", authenticate, logout);

router.get("/me", authenticate, getMe);

export default router;
