import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import authRouter from "./routes/auth.js";
import productsRouter from "./routes/products.js";
import categoriesRouter from "./routes/categories.js";
import colorsRouter from "./routes/colors.js";
import sizesRouter from "./routes/sizes.js";
import statsRouter from "./routes/stats.js";
import checkToken from "./middleware/check-token.js";

dotenv.config();

for (const key of ["ADMIN_EMAIL", "ADMIN_PASSWORD", "JWT_SECRET"]) {
  const value = process.env[key] ?? "";
  if (value === "") throw new Error(`${key} is empty in .env`);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
  })
);

app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", (_req, res) => {
  res.json({ message: "Fashion Store API is running" });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "success", message: "Backend is working correctly" });
});

app.use("/api/auth", authRouter);
app.use("/api/products", checkToken, productsRouter);
app.use("/api/categories", checkToken, categoriesRouter);
app.use("/api/colors", checkToken, colorsRouter);
app.use("/api/sizes", checkToken, sizesRouter);
app.use("/api/stats", checkToken, statsRouter);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
