import express from "express";
import {
  createCar,
  deleteCar,
  getAllCars,
  GetCar,
  searchCars,
  updateCar,
} from "../controllers/car.controller.js";

const router = express.Router();

router.get("/", getAllCars);
router.get("/search", searchCars);
router.get("/:id", GetCar);
router.post("/", createCar);
router.put("/:id", updateCar);
router.delete("/:id", deleteCar);

export default router;
