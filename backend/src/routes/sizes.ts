import { Router } from "express";
import prisma from "../lib/prisma.js";

const router = Router();

// GET all
router.get("/", async (req, res) => {
  try {
    const sizes = await prisma.size.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(sizes);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sizes" });
  }
});

// GET one
router.get("/:id", async (req, res) => {
  try {
    const size = await prisma.size.findUnique({
      where: { id: req.params.id },
    });
    if (!size) return res.status(404).json({ error: "Size not found" });
    res.json(size);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch size" });
  }
});

// CREATE
router.post("/", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });

    const size = await prisma.size.create({
      data: { name },
    });
    res.status(201).json(size);
  } catch (error) {
    res.status(500).json({ error: "Failed to create size" });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const { name } = req.body;
    const size = await prisma.size.update({
      where: { id: req.params.id },
      data: { name },
    });
    res.json(size);
  } catch (error) {
    res.status(500).json({ error: "Failed to update size" });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    await prisma.size.delete({
      where: { id: req.params.id },
    });
    res.json({ message: "Size deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete size" });
  }
});

export default router;