import { Router, Request, Response } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import prisma from "../lib/prisma.js";

const router = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// GET all
router.get("/", async (req: Request, res: Response) => {
  try {
    const { search, categoryId, status } = req.query;

    const products = await prisma.product.findMany({
      where: {
        AND: [
          search
            ? { name: { contains: String(search), mode: "insensitive" } }
            : {},
          categoryId ? { categoryId: String(categoryId) } : {},
          status ? { status: String(status) } : {},
        ],
      },
      include: {
        category: true,
        colors: { include: { color: true } },
        sizes: { include: { size: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

// GET one
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        colors: { include: { color: true } },
        sizes: { include: { size: true } },
      },
    });

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// CREATE
router.post("/", upload.array("images", 10), async (req: Request, res: Response) => {
  try {
    const { name, description, price, quantity, status, categoryId, colorIds, sizeIds } =
      req.body;

    if (!name || !price) {
      return res.status(400).json({ error: "Name and price are required" });
    }

    const files = (req.files as any[]) || [];
    const imagePaths = files.map((f) => `/uploads/${f.filename}`);

    const parsedColorIds = colorIds ? JSON.parse(colorIds) : [];
    const parsedSizeIds = sizeIds ? JSON.parse(sizeIds) : [];

    const product = await prisma.product.create({
      data: {
        name,
        description: description || null,
        price: parseFloat(price),
        quantity: parseInt(quantity) || 0,
        status: status || "active",
        images: imagePaths,
        categoryId: categoryId || null,
        colors: {
          create: parsedColorIds.map((id: string) => ({ colorId: id })),
        },
        sizes: {
          create: parsedSizeIds.map((id: string) => ({ sizeId: id })),
        },
      },
      include: {
        category: true,
        colors: { include: { color: true } },
        sizes: { include: { size: true } },
      },
    });

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create product" });
  }
});

// UPDATE
router.put("/:id", upload.array("images", 10), async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const { name, description, price, quantity, status, categoryId, colorIds, sizeIds } =
      req.body;

    const files = (req.files as any[]) || [];
    const newImages = files.map((f) => `/uploads/${f.filename}`);

    await prisma.productColor.deleteMany({ where: { productId: id } });
    await prisma.productSize.deleteMany({ where: { productId: id } });

    const parsedColorIds = colorIds ? JSON.parse(colorIds) : [];
    const parsedSizeIds = sizeIds ? JSON.parse(sizeIds) : [];

    const existing = await prisma.product.findUnique({
      where: { id },
    });

    const images = newImages.length > 0 ? newImages : existing?.images || [];

    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        description: description || null,
        price: parseFloat(price),
        quantity: parseInt(quantity) || 0,
        status: status || "active",
        images,
        categoryId: categoryId || null,
        colors: {
          create: parsedColorIds.map((cId: string) => ({ colorId: cId })),
        },
        sizes: {
          create: parsedSizeIds.map((sId: string) => ({ sizeId: sId })),
        },
      },
      include: {
        category: true,
        colors: { include: { color: true } },
        sizes: { include: { size: true } },
      },
    });

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update product" });
  }
});

// DELETE
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);

    await prisma.product.delete({
      where: { id },
    });

    res.json({ message: "Product deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete product" });
  }
});

export default router;