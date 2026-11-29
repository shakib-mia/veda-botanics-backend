import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";
import authRoutes from "./modules/auth/auth.routes.js";
import healthRoutes from "./modules/health/health.routes.js";

import {
	notFoundHandler,
	errorHandler,
} from "./middlewares/error.middleware.js";

const app = express();

app.use(helmet());

app.use(
	cors({
		origin: process.env.CLIENT_URL,
		credentials: true,
	}),
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV !== "production") {
	app.use(morgan("dev"));
}

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/health", healthRoutes);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
