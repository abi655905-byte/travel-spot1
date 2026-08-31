import "dotenv/config";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

const spotSchema = new mongoose.Schema(
  {
    place: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    bestSeason: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    visited: { type: Boolean, default: false }
  },
  { timestamps: true, collection: "spots" }
);

const Spot = mongoose.model("Spot", spotSchema);

app.get("/api/items", async (_req, res) => res.json(await Spot.find().sort({ createdAt: -1 })));
app.post("/api/items", async (req, res) => res.status(201).json(await Spot.create(req.body)));
app.put("/api/items/:id", async (req, res) => {
  const item = await Spot.findByIdAndUpdate(req.params.id, req.body, { returnDocument: "after", runValidators: true });
  if (!item) return res.status(404).json({ message: "Spot not found" });
  res.json(item);
});
app.delete("/api/items/:id", async (req, res) => {
  const item = await Spot.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Spot not found" });
  res.json({ message: "Spot deleted" });
});

const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));
app.use((_req, res) => res.sendFile(path.join(distPath, "index.html")));

mongoose
  .connect(process.env.MONGODB_URI, { dbName: "crud_travel_spots" })
  .then(() => app.listen(PORT, () => console.log(`Travel Spots running on port ${PORT}`)))
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
