import type { Request, Response } from "express";
import { Order } from "../data/models/order.model.js";
import crypto from "node:crypto";

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong";

export const createOrder = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user._id.toString();
    const items = req.body.items;

    const order = await Order.createOrder(userId, items);

    return res.status(201).json(order);
  } catch (error) {
    return res.status(400).json({ message: errorMessage(error) });
  }
};

export const getMyOrders = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user._id.toString();
    const orders = await Order.getUserOrders(userId);
    return res.status(200).json(orders);
  } catch (error) {
    return res.status(400).json({ message: errorMessage(error) });
  }
};

export const getOrder = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user._id.toString();
    const order = await Order.getOrderById(req.params.id as string, userId);
    return res.status(200).json(order);
  } catch (error) {
    return res.status(404).json({ message: errorMessage(error) });
  }
};

export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const skip = Math.max(Number(req.query.skip) || 0, 0);
    const orders = await Order.getOrders(limit, skip);
    return res.status(200).json(orders);
  } catch (error) {
    return res.status(400).json({ message: errorMessage(error) });
  }
};

export const getOrdersByDate = async (req: Request, res: Response) => {
  try {
    const orders = await Order.getOrdersByDate(req.params.date as string);
    return res.status(200).json(orders);
  } catch (error) {
    return res.status(400).json({ message: errorMessage(error) });
  }
};

export const payOrder = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user._id.toString();
    const result = await Order.payOrder(req.params.id as string, userId);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({ message: errorMessage(error) });
  }
};

export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.user._id.toString();
    const order = await Order.verifyPayment(
      req.params.reference as string,
      userId,
    );
    return res.status(200).json(order);
  } catch (error) {
    return res.status(400).json({ message: errorMessage(error) });
  }
};

export const paystackWebhook = async (req: Request, res: Response) => {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return res.sendStatus(500);

  // req.body is the raw Buffer here (see app.ts), which the signature needs
  const signature = req.get("x-paystack-signature") ?? "";
  const expected = crypto
    .createHmac("sha512", secret)
    .update(req.body)
    .digest("hex");

  const valid =
    signature.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  if (!valid) return res.sendStatus(401);

  try {
    const event = JSON.parse(req.body.toString("utf8"));
    if (event.event === "charge.success") {
      await Order.markOrderPaid(event.data.reference, event.data.amount);
    }
  } catch (error) {
    console.error("Paystack webhook error:", error);
  }

  // answer 200 once the signature is valid, or Paystack keeps retrying
  return res.sendStatus(200);
};