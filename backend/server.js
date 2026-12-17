import "dotenv/config";
import cors from "cors";
import express from "express";
import { connectToDatabase } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import roomRoutes from "./routes/roomRoutes.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors());

app.use(express.json({ limit: "2mb" }));

// Provide a lightweight endpoint for checking API availability.
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/rooms", roomRoutes);

app.use(notFound);

app.use(errorHandler);

try {
  await connectToDatabase();
  app.listen(port, () => console.log(`QuickText API listening on port ${port}`));
} catch (error) {
  console.error("Failed to start the API:", error.message);
  process.exitCode = 1;
}
