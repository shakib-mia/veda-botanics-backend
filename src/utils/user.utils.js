export const serializeUser = (user) => ({
	id: user._id.toString(),
	name: user.name,
	email: user.email,
	role: user.role,
	phone: user.phone,
	createdAt: user.createdAt.toISOString(),
});
