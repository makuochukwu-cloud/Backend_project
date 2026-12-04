import { connect } from "mongoose";
import express from "express";
import dotenv from "dotenv";
import carRouter from "./router/car.router.js";
import userRouter from "./router/user.router.js";
import orderRouter from "./router/order.router.js";
import fs from "fs";
import { paystackWebhook } from "./controllers/order.controller.js";
import cors from "cors";

dotenv.config();
const app = express();

app.use(cors()); // allows browsers on any website to call this API

app.post(
  "/webhooks/paystack",
  express.raw({ type: "application/json" }),
  paystackWebhook,
); // must stay above express.json()

app.use(express.json()); // parses incoming JSON
app.use("/cars", carRouter); // registers the car routes
app.use("/users", userRouter); // registers user routes
app.use("/uploads", express.static("uploads"));
app.use(express.static("public"));
app.use("/orders", orderRouter); //registers order routes

const DB_USERNAME = process.env.DB_USERNAME;
const DB_PASSWORD = process.env.DB_PASSWORD;
const PORT = process.env.PORT || 3000;

export const uploadDir = "./uploads"; // upload directory
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

async function main() {
  await connect(
    `mongodb+srv://${DB_USERNAME}:${DB_PASSWORD}@cluster0.hhd6dly.mongodb.net/test`,
  );
  console.log("database succefully connected");
}
app.listen(PORT, function () {
  console.log(`Server running on port ${PORT}`);
});
main();
