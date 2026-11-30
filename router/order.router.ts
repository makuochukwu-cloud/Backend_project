import { Router } from "express";
import { authenticateUser, requireAdmin } from "../middleware/index.js";
import {
  createOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  getOrdersByDate,
  payOrder,
  verifyPayment,
} from "../controllers/order.controller.js";

const router = Router();

router.post("/", authenticateUser, createOrder);
router.get("/", authenticateUser, getMyOrders);

router.get("/admin/all", authenticateUser, requireAdmin, getAllOrders);
router.get(
  "/admin/date/:date",
  authenticateUser,
  requireAdmin,
  getOrdersByDate,
);

router.get("/verify/:reference", authenticateUser, verifyPayment);
router.post("/:id/pay", authenticateUser, payOrder);
router.get("/:id", authenticateUser, getOrder);

export default router;
