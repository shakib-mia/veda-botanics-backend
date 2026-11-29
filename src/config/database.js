import { MongoClient } from "mongodb";

let client;
let database;

export const connectDB = async () => {
	try {
		const uri = process.env.MONGODB_URI;
		const dbName = process.env.DB_NAME;

		if (!uri || !dbName) {
			throw new Error("MongoDB environment variables are missing");
		}

		client = new MongoClient(uri);

		await client.connect();

		database = client.db(dbName);
		await database
			.collection("users")
			.createIndex({ email: 1 }, { unique: true });

		await database.command({ ping: 1 });

		console.log(`MongoDB connected: ${dbName}`);

		return database;
	} catch (error) {
		console.error("MongoDB connection failed:", error.message);
		process.exit(1);
	}
};

export const getDB = () => {
	if (!database) {
		throw new Error("Database is not connected");
	}

	return database;
};

export const closeDB = async () => {
	if (client) {
		await client.close();
		console.log("MongoDB connection closed");
	}
};
