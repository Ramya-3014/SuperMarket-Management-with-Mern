// backend/routes/reviewRoutes.js
import express from "express";
import { addReview, getProductReviews } from "../controllers/reviewController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Add review (auth)
router.post("/:productId", authMiddleware, addReview);

// Get reviews for product
router.get("/:productId", getProductReviews);

export default router;
