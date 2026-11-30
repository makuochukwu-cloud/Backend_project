import { model, isValidObjectId } from "mongoose";
import { orderSchema } from "../schema/Order.schema.js";
import { Orders, OrderModel, OrderItemInput } from "../../type.js";
import { Users } from "./user.model.js";
import { Cars } from "./car.model.js";

type PaystackInitResponse = {
  status: boolean;
  message: string;
  data?: { authorization_url: string; access_code: string; reference: string };
};

type PaystackVerifyResponse = {
  status: boolean;
  message: string;
  data?: { status: string; amount: number; reference: string };
};

orderSchema.index({ user: 1, createdAt: -1 });

orderSchema.statics.createOrder = async function (
  userId: string,
  items: OrderItemInput[],
) {
  const user = await Users.findById(userId);
  if (!user) throw Error("User not found");

  if (items.length === 0) throw Error("Cart is Empty");

  if (
    items.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1)
  )
    throw Error("Quantity must be a whole number of at least 1");

  if (items.some((item) => !isValidObjectId(item.carId)))
    throw Error("Invalid car id");

  const ids = items.map((item) => item.carId);
  const uniqueIds = [...new Set(ids)];
  const cars = await Cars.find({ _id: { $in: uniqueIds } });

  if (cars.length !== uniqueIds.length)
    throw Error("One or more Cars not found");

  const carMap = new Map(cars.map((car) => [car._id.toString(), car]));

  const orderItems = items.map((item) => {
    const car = carMap.get(item.carId);
    if (!car) throw Error("Car not found");

    return {
      car: car._id,
      quantity: item.quantity,
      unitPrice: car.price,
    };
  });

  const totalPrice = orderItems.reduce(
    (sum, line) => sum + line.unitPrice * line.quantity,
    0,
  );

  return this.create({
    user: userId,
    items: orderItems,
    totalPrice,
  });
};

orderSchema.statics.getUserOrders = async function (userId: string) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate("items.car", "brand _model");
};

orderSchema.statics.getOrderById = async function (
  id: string,
  userId?: string,
) {
  if (!isValidObjectId(id)) throw Error("Invalid order id");

  const order = await Order.findById(id).populate("items.car", "brand _model");
  if (!order) throw Error("Order not found");

  if (userId && order.user.toString() !== userId)
    throw Error("Order not found");

  return order;
};

orderSchema.statics.getOrders = async function (limit: number, skip = 0) {
  return this.find()
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate("items.car", "brand _model");
};

orderSchema.statics.getOrdersByDate = async function (date: string) {
  // expects "YYYY-MM-DD"
  const start = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime()))
    throw Error("Invalid date, use YYYY-MM-DD");

  // the end of the day is the start of the next day
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  return this.find({ createdAt: { $gte: start, $lt: end } })
    .sort({ createdAt: -1 })
    .populate("items.car", "brand _model");
};

orderSchema.statics.payOrder = async function (
  orderId: string,
  userId: string,
) {
  if (!isValidObjectId(orderId)) throw Error("Invalid order id");

  const order = await this.findById(orderId);
  if (!order || order.user.toString() !== userId)
    throw Error("Order not found");

  if (order.status !== "CREATED") throw Error("Order cannot be paid");

  const user = await Users.findById(userId);
  if (!user) throw Error("User not found");

  // Paystack only allows letters, numbers, - . = in a reference
  const reference = `order-${order._id}-${Date.now()}`;

  const response = await fetch(
    "https://api.paystack.co/transaction/initialize",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: user.email,
        // from our database, in kobo, never from the client
        amount: Math.round(order.totalPrice * 100),
        reference,
        metadata: { orderId: order._id.toString() },
      }),
    },
  );

  const result = (await response.json()) as PaystackInitResponse;
  if (!response.ok || !result.status || !result.data)
    throw Error(result.message || "Could not start payment");

  order.paystackReference = reference;
  await order.save();

  return { authorizationUrl: result.data.authorization_url, reference };
};

orderSchema.statics.markOrderPaid = async function (
  reference: string,
  amountPaid: number,
) {
  const order = await this.findOne({ paystackReference: reference });
  if (!order) throw Error("Order not found");

  // Paystack can send the same event more than once
  if (order.status === "PAID") return order;
  if (order.status !== "CREATED") throw Error("Order cannot be paid");

  if (amountPaid !== Math.round(order.totalPrice * 100))
    throw Error("Amount paid does not match the order");

  order.status = "PAID";
  order.paidAt = new Date();
  await order.save();
  return order;
};

orderSchema.statics.verifyPayment = async function (
  reference: string,
  userId: string,
) {
  const order = await this.findOne({ paystackReference: reference });
  if (!order || order.user.toString() !== userId)
    throw Error("Order not found");

  const response = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    { headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` } },
  );

  const result = (await response.json()) as PaystackVerifyResponse;
  if (!response.ok || !result.status || !result.data)
    throw Error(result.message || "Could not verify payment");

  if (result.data.status !== "success") throw Error("Payment not successful");
  return Order.markOrderPaid(reference, result.data.amount);
};

export const Order = model<Orders, OrderModel>("Order", orderSchema);
