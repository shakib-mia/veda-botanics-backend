import { Router } from "express";
import { getDB } from "../../config/database.js";

const router = Router();

router.get("/", async (req, res, next) => {
	try {
		await getDB().command({ ping: 1 });

		res.status(200).json({
			ok: true,
			message: "Veda Botanics API is running",
			database: "connected",
			timestamp: new Date().toISOString(),
		});
	} catch (error) {
		next(error);
	}
});

export default router;
