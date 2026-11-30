import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { User } from "./type.js";
import { CreditCard } from "./type.js";
import { randomBytes, createCipheriv, createDecipheriv } from "crypto";

dotenv.config();

const SECRET = process.env.JWT_SECRET_KEY;

if (!SECRET) {
  throw new Error("JWT_SECRET_KEY is missing from .env");
}

export const HashPassword = (password: string) => bcrypt.hash(password, 12);

export const VerifyHash = (password: string, hash: string) =>
  bcrypt.compare(password, hash);

export const CreateToken = (
  obj: Pick<User, "_id" | "email" | "phoneNo" | "role" | "profilePhoto">,
) => {
  return jwt.sign(
    {
      id: obj._id.toString(),
      email: obj.email,
      phoneNo: obj.phoneNo,
      role: obj.role,
      profilePhoto: obj.profilePhoto,
    },
    SECRET,
  );
};

export const VerifyToken = (token: string) => {
  return jwt.verify(token, SECRET);
};

export const encryptCardDetails = (card: CreditCard) => {
  const iv = randomBytes(12);
  const key = randomBytes(32);

  const cipher = createCipheriv("aes-256-gcm", key, iv);

  let cipherText = cipher.update(JSON.stringify(card), "utf-8", "hex");

  cipherText += cipher.final("hex");

  const authTag = cipher.getAuthTag().toString("hex");

  return {
    authTag,
    iv: iv.toString("hex"),
    cipherText,
    key: key.toString("hex"),
  };
};
export const decryptCardDetails = (card: string) => {
  const cardObj = JSON.parse(card) as {
    authTag: string;
    iv: string;
    cipherText: string;
    key: string;
  };

  const decipher = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(cardObj.key, "hex"),
    Buffer.from(cardObj.iv, "hex"),
  );

  const authTag = Buffer.from(cardObj.authTag, "hex");

  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(cardObj.cipherText, "hex", "utf8");

  decrypted += decipher.final("utf8");

  return JSON.parse(decrypted) as CreditCard;
};
