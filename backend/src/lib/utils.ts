import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import type { Response } from "express"; // fixes both type errors
import type { Types } from "mongoose";

dotenv.config();

function genToken(userId: Types.ObjectId, res: Response) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");

  // payload must be a plain object
  const token = jwt.sign({ userId: userId.toString() }, secret, {
    expiresIn: "7d",
  });

  res.cookie("jwt", token, {
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    httpOnly: true, // JS can't read the cookie (limits token theft via XSS)
    sameSite: "strict", // CSRF protection
    secure: process.env.NODE_ENV !== "development",
  });

  return token;
}

export default genToken;