import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

export default function checkToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const token = String(req.headers.authorization).replace("Bearer ", "");
    jwt.verify(token, String(process.env.JWT_SECRET));
    next();
  } catch (error) {
    res.status(401).json({ error: "Please log in" });
  }
}
