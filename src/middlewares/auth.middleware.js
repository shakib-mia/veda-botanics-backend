import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";
import { getDB } from "../config/database.js";

export const authenticate = async (req, res, next) => {
	try {
		const cookieName = process.env.COOKIE_NAME || "session";
		const token = req.cookies?.[cookieName];

		if (!token) {
			return res.status(401).json({
				ok: false,
				error: "Not authenticated",
				code: "UNAUTHORIZED",
			});
		}

		const decoded = jwt.verify(token, process.env.JWT_SECRET);

		if (!ObjectId.isValid(decoded.userId)) {
			return res.status(401).json({
				ok: false,
				error: "Invalid session",
				code: "INVALID_SESSION",
			});
		}

		const user = await getDB()
			.collection("users")
			.findOne({ _id: new ObjectId(decoded.userId) });

		if (!user) {
			return res.status(401).json({
				ok: false,
				error: "User not found",
				code: "USER_NOT_FOUND",
			});
		}

		req.user = user;
		next();
	} catch (error) {
		if (
			error.name === "JsonWebTokenError" ||
			error.name === "TokenExpiredError"
		) {
			return res.status(401).json({
				ok: false,
				error: "Invalid or expired session",
				code: "INVALID_SESSION",
			});
		}

		next(error);
	}
};

export const authorize =
	(...roles) =>
	(req, res, next) => {
		if (!req.user || !roles.includes(req.user.role)) {
			return res.status(403).json({
				ok: false,
				error: "You do not have permission to perform this action",
				code: "FORBIDDEN",
			});
		}

		next();
	};
