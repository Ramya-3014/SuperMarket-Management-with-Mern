// backend/routes/cartRoutes.js
import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js"; // named import
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
} from "../controllers/cartController.js"; // ensure these are exported

const router = express.Router();


router.get("/", authMiddleware, getCart);
router.post("/", authMiddleware, addToCart);
router.put("/:itemId", authMiddleware, updateCartItem);
router.delete("/:itemId", authMiddleware, removeCartItem);
router.delete("/", authMiddleware, clearCart);

export default router;
