import type { Car, CarModel, CarParam } from "../../type.ts";
import { carSchema } from "../schema/car.schema.js";

import { model } from "mongoose";

carSchema.statics.createCar = async function (param: CarParam) {
  const car = await this.create(param);
  return car.save();
};

carSchema.statics.getAllCars = async function () {
  return this.find();
};

export const Cars = model<Car, CarModel>("car", carSchema);
