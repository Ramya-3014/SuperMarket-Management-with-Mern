// backend/routes/orderRoutes.js
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";

const router = express.Router();

// create order (user)
router.post("/", authMiddleware, createOrder);

// user orders
router.get("/my", authMiddleware, getUserOrders);

// admin: all orders
router.get("/", authMiddleware, getAllOrders);

// admin update
router.patch("/:orderId/status", authMiddleware, updateOrderStatus);

export default router;

