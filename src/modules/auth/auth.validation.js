import { z } from "zod";

export const registerSchema = z.object({
	name: z.string().trim().min(1, "Name is required"),
	email: z.string().trim().email("Enter a valid email"),
	password: z.string().min(8, "Password must be at least 8 characters"),
	phone: z.string().trim().min(1, "Phone is required"),
});

export const loginSchema = z.object({
	email: z.string().trim().email("Enter a valid email"),
	password: z.string().min(1, "Password is required"),
});

export const validateRequest = (schema) => (req, res, next) => {
	const result = schema.safeParse(req.body);

	if (!result.success) {
		const fieldErrors = {};

		for (const issue of result.error.issues) {
			const field = issue.path[0];

			if (field && !fieldErrors[field]) {
				fieldErrors[field] = issue.message;
			}
		}

		return res.status(400).json({
			ok: false,
			error: "Validation failed",
			code: "VALIDATION_ERROR",
			fieldErrors,
		});
	}

	req.body = result.data;
	next();
};
