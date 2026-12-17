import { Router } from "express";
import prisma from "../lib/prisma.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const [
      totalProducts,
      totalCategories,
      totalColors,
      totalSizes,
      totalStock,
      lowStock,
      recentProducts,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.color.count(),
      prisma.size.count(),
      prisma.product.aggregate({ _sum: { quantity: true } }),
      prisma.product.count({ where: { quantity: { lte: 5 } } }),
      prisma.product.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          category: true,
          colors: { include: { color: true } },
          sizes: { include: { size: true } },
        },
      }),
    ]);

    res.json({
      totalProducts,
      totalCategories,
      totalColors,
      totalSizes,
      totalStock: totalStock._sum.quantity || 0,
      lowStock,
      recentProducts,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

export default router;