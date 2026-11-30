import type { Car } from "../../type.ts";
import { Schema } from "mongoose";

export const carSchema = new Schema<Car>(
  {
    brand: { type: String, required: [true, "please provide the brand"] },
    _model: { type: String, required: [true, "please provide the model"] },
    year: { type: Number, required: true },
    edition: { type: String, required: true },
    bodyStyle: { type: String, required: true },
    engineType: { type: String, required: true },
    fuelType: { type: String, required: true },
    transmission: { type: String, required: true },
    drivetrain: { type: String, required: true },
    interiorColor: { type: String, required: true },
    mileage: { type: Number, required: true },
    price: { type: Number, required: true },
    horsepower: { type: Number, required: true },
    seats: { type: Number, required: true },
    hasSunroof: { type: Boolean, required: true },
    hasBluetooth: { type: Boolean, required: true },
    hasWarranty: { type: Boolean, required: true },
  },
  { timestamps: true },
);
