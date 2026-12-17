import mongoose from "mongoose";

// Connect to MongoDB using the configured connection URI.
export async function connectToDatabase() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is required");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");
}
