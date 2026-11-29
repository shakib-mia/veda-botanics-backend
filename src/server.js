import "dotenv/config";

import app from "./app.js";
import { connectDB, closeDB } from "./config/database.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
	await connectDB();

	const server = app.listen(PORT, () => {
		console.log(`Server running on http://localhost:${PORT}`);
	});

	const shutdown = async (signal) => {
		console.log(`${signal} received. Shutting down...`);

		server.close(async () => {
			await closeDB();
			process.exit(0);
		});
	};

	process.on("SIGINT", () => shutdown("SIGINT"));
	process.on("SIGTERM", () => shutdown("SIGTERM"));
};

startServer();
