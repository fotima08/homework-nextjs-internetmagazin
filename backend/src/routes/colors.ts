import { Router } from "express";
import prisma from "../lib/prisma.js";

const router = Router();

// GET all
router.get("/", async (req, res) => {
  try {
    const colors = await prisma.color.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(colors);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch colors" });
  }
});

// GET one
router.get("/:id", async (req, res) => {
  try {
    const color = await prisma.color.findUnique({
      where: { id: req.params.id },
    });
    if (!color) return res.status(404).json({ error: "Color not found" });
    res.json(color);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch color" });
  }
});

// CREATE
router.post("/", async (req, res) => {
  try {
    const { name, hex } = req.body;
    if (!name || !hex) return res.status(400).json({ error: "Name and hex are required" });

    const color = await prisma.color.create({
      data: { name, hex },
    });
    res.status(201).json(color);
  } catch (error) {
    res.status(500).json({ error: "Failed to create color" });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const { name, hex } = req.body;
    const color = await prisma.color.update({
      where: { id: req.params.id },
      data: { name, hex },
    });
    res.json(color);
  } catch (error) {
    res.status(500).json({ error: "Failed to update color" });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    await prisma.color.delete({
      where: { id: req.params.id },
    });
    res.json({ message: "Color deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete color" });
  }
});

export default router;