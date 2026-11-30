import { User } from "../../type.js";
import { Schema } from "mongoose";
import { Orders } from "../../type.js";

export const userSchema = new Schema<User>(
  {
    email: {
      type: String,
      required: [true, "please provide the email"],
      index: true,
      unique: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Please provide a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "please provide the password"],
      match: [
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/,
        "Please make sure your password meets the requirements",
      ],
    },
    phoneNo: {
      type: String,
      required: [true, "please provide the phone number"],
    },
    address: {
      type: String,
      required: [true, "please provide the address"],
    },
    gender: {
      type: String,
      required: [true, "please provide the gender"],
    },
    age: {
      type: Number,
      required: [true, "please provide the age"],
    },
    relationshipStatus: {
      type: String,
      required: [true, "please provide the relationship status"],
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    profilePhoto: {
      type: String,
      default: "",
    },
    CreditCard: {
      type: String,
      default: "",
      cardHolder: {
        type: String,
      },
      last4: {
        type: String,
        maxlength: 4,
      },
      expiryDate: {
        type: String,
        match: /^(0[1-9]|1[0-2])\/\d{2}$/,
      },
    },
  },
  { timestamps: true },
);

// _id: ObjectId;
// user: string;
// products: Pick<Car, "_id" | "model" | "brand">;
// totalPrice: number;
// createdAt: string;
// updatedAt: string;
// status: "CREATED" | "PAID" | "REJECTED" | "CANCELLED";
