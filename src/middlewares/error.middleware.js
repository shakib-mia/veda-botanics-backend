export const notFoundHandler = (req, res) => {
	res.status(404).json({
		ok: false,
		error: `Route not found: ${req.method} ${req.originalUrl}`,
		code: "ROUTE_NOT_FOUND",
	});
};

export const errorHandler = (error, req, res, next) => {
	console.error(error);

	const statusCode = error.statusCode || 500;

	res.status(statusCode).json({
		ok: false,
		error:
			process.env.NODE_ENV === "production"
				? "Internal server error"
				: error.message || "Something went wrong",
		code: error.code || "INTERNAL_SERVER_ERROR",
	});
};
