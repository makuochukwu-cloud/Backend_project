import type { Request, Response, NextFunction } from "express";
import type { JwtPayload } from "jsonwebtoken";
import { Users } from "../data/models/user.model.js";
import { VerifyToken } from "../helper.js";
import multer, { diskStorage } from "multer";
import { uploadDir } from "../app.js";
import path from "path";

export const authenticateUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("usertoken ")) {
    return res.status(401).json({ message: "No JWT provided" });
  }

  const token = authHeader.slice("usertoken ".length).trim();

  console.log("Header starts correctly:", authHeader.startsWith("usertoken "));
  console.log("Extracted token length:", token.length);
  console.log("JWT segments:", token.split(".").length);

  let decoded: string | JwtPayload;

  try {
    decoded = VerifyToken(token);
  } catch (error) {
    console.error("JWT verification failed:", error);
    return res.status(401).json({ message: "Invalid JWT" });
  }

  if (typeof decoded === "string" || !decoded.id) {
    return res.status(401).json({ message: "Invalid JWT payload" });
  }

  try {
    const user = await Users.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // Make the database user available to the next handler.
    res.locals.user = user;

    return next();
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const user = res.locals.user;

  if (!user || user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }

  return next();
};

export const storage = diskStorage({
  destination(req, file, cb) {
    cb(null, uploadDir);
  },

  filename(req, file, cb) {
    //generate a unique filename
    const uniqueSuffix = crypto.randomUUID();
    const extension = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${extension}`);
  },
});

const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
  const allowedMimes = ["image/jpeg", "image/png", "application/pdf"];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} is not allowed`));
  }
};

export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
});
