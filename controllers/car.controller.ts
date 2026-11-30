import type { Request, Response } from "express";
import type { CarParam } from "../type.ts";
import { Cars } from "../data/models/car.model.js";

export const createCar = async (req: Request, res: Response) => {
  const payload: CarParam = req.body;

  try {
    const car = await Cars.createCar(payload);
    res.json({ message: "Car created successfully", data: car });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Failed to create car", data: null });
  }
};

export const getAllCars = async (_: Request, res: Response) => {
  const cars = await Cars.getAllCars();
  res.json({ message: "Cars retrieved successfully", data: cars });
};

export const GetCar = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const car = await Cars.findById(id);
    if (car) res.json({ message: "Car retrieved successfully", data: car });
    else res.status(404).json({ message: "Car not found", data: null });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Failed to retrieve car", data: null });
  }
};

// Update a car details by ID
export const updateCar = async (req: Request, res: Response) => {
  try {
    const updatedCar = await Cars.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedCar) {
      res.status(404).json({ message: "Car not found" });
      return;
    }

    res.json({ message: "Car updated successfully", data: updatedCar });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Failed to update car" });
  }
};

// Additional function to delete a car by ID
export const deleteCar = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const deletedCar = await Cars.findByIdAndDelete(id);
    if (deletedCar) {
      res.json({ message: "Car deleted successfully", data: deletedCar });
    } else {
      res.status(404).json({ message: "Car not found", data: null });
    }
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Failed to delete car", data: null });
  }
};

// filter cars by request query parameters
export const searchCars = async (req: Request, res: Response) => {
  const searchParams = req.query;

  try {
    const matchingCars = await Cars.find(searchParams);
    res.json(matchingCars);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Failed to search cars" });
  }
};
