import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { getDB } from "../../config/database.js";
import { serializeUser } from "../../utils/user.utils.js";

const getCookieOptions = () => ({
	httpOnly: true,
	secure: process.env.NODE_ENV === "production",
	sameSite: "lax",
	path: "/",
});

const createToken = (user) => {
	return jwt.sign(
		{
			userId: user._id.toString(),
			role: user.role,
		},
		process.env.JWT_SECRET,
		{
			expiresIn: process.env.JWT_EXPIRES_IN || "7d",
		},
	);
};

const setSessionCookie = (res, token) => {
	const cookieName = process.env.COOKIE_NAME || "session";

	res.cookie(cookieName, token, {
		...getCookieOptions(),
		maxAge: 7 * 24 * 60 * 60 * 1000,
	});
};

// POST /api/auth/register
export const register = async (req, res, next) => {
	try {
		const { name, email, password, phone } = req.body;

		const users = getDB().collection("users");

		const normalizedEmail = email.toLowerCase();

		const existingUser = await users.findOne({
			email: normalizedEmail,
		});

		if (existingUser) {
			return res.status(409).json({
				ok: false,
				error: "Email already registered",
				code: "EMAIL_ALREADY_REGISTERED",
			});
		}

		const hashedPassword = await bcrypt.hash(password, 12);

		const newUser = {
			name,
			email: normalizedEmail,
			password: hashedPassword,
			phone,
			role: "BUYER",
			createdAt: new Date(),
		};

		const result = await users.insertOne(newUser);

		const createdUser = {
			...newUser,
			_id: result.insertedId,
		};

		return res.status(201).json({
			ok: true,
			user: serializeUser(createdUser),
		});
	} catch (error) {
		if (error.code === 11000) {
			return res.status(409).json({
				ok: false,
				error: "Email already registered",
				code: "EMAIL_ALREADY_REGISTERED",
			});
		}

		next(error);
	}
};

// POST /api/auth/login
export const login = async (req, res, next) => {
	try {
		const { email, password } = req.body;

		const user = await getDB().collection("users").findOne({
			email: email.toLowerCase(),
		});

		if (!user) {
			return res.status(401).json({
				ok: false,
				error: "Invalid email or password",
				code: "INVALID_CREDENTIALS",
			});
		}

		const isPasswordValid = await bcrypt.compare(password, user.password);

		if (!isPasswordValid) {
			return res.status(401).json({
				ok: false,
				error: "Invalid email or password",
				code: "INVALID_CREDENTIALS",
			});
		}

		const token = createToken(user);

		setSessionCookie(res, token);

		return res.status(200).json({
			ok: true,
			user: serializeUser(user),
		});
	} catch (error) {
		next(error);
	}
};

// POST /api/auth/logout
export const logout = (req, res) => {
	const cookieName = process.env.COOKIE_NAME || "session";

	res.clearCookie(cookieName, getCookieOptions());

	return res.status(200).json({
		ok: true,
		message: "Session ended",
	});
};

// GET /api/auth/me
export const getMe = (req, res) => {
	return res.status(200).json(serializeUser(req.user));
};
