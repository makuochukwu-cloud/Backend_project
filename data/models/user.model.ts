import type { createUser, User, UserModel } from "../../type.js";
import { userSchema } from "../schema/user.schema.js";
import { CreditCard } from "../../type.js";
import { encryptCardDetails, decryptCardDetails } from "../../helper.js";

import { model } from "mongoose";

userSchema.statics.createUser = async function (param: createUser) {
  return this.create(param);
};

userSchema.statics.addCreditCard = async function (
  userId: string,
  card: CreditCard,
) {
  const user = await Users.findById(userId);

  if (!user) throw Error("User not found");

  user.CreditCard = Buffer.from(
    JSON.stringify(encryptCardDetails(card)),
  ).toString("base64");

  return user.save();
};

userSchema.statics.getCard = async function (userId: string) {
  const user = await Users.findById(userId);

  if (!user) throw Error("User not found");

  if (!user.CreditCard) {
    throw Error("No credit card found");
  }

  const decryptedCard: CreditCard = decryptCardDetails(
    Buffer.from(user.CreditCard, "base64").toString("utf8"),
  );

  return decryptedCard;
};

export const Users = model<User, UserModel>("User", userSchema);
