import { Router } from "express";
import jwt from "jsonwebtoken";

const router = Router();

// LOGIN
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (
    email === process.env.ADMIN_EMAIL &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign({ email }, String(process.env.JWT_SECRET), {
      expiresIn: "1d",
    });
    return res.json({ token });
  }

  res.status(401).json({ error: "Wrong email or password" });
});

export default router;
