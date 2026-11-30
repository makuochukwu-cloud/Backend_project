import { Schema } from "mongoose";
import { Orders } from "../../type.js";

export const orderSchema = new Schema<Orders>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    items: [
      {
        car: { type: Schema.Types.ObjectId, ref: "car", required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitPrice: { type: Number, required: true },
      },
    ],

    totalPrice: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["CREATED", "PAID", "REJECTED", "CANCELLED"],
      default: "CREATED",
    },

    paystackReference: { type: String, unique: true, sparse: true },
    paidAt: { type: Date },
  },
  {
    timestamps: true,
  },
);
