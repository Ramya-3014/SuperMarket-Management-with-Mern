import Review from "../models/Review.js";
import Product from "../models/Product.js";

export const addReview = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const { productId } = req.params;
    const { rating, comment } = req.body;
    if (!rating) return res.status(400).json({ message: "Rating required" });

    const r = new Review({
      productId,
      userId: user._id || user.id,
      userName: user.name || user.email,
      rating,
      comment
    });
    await r.save();

    const reviews = await Review.find({ productId });
    const avg = reviews.reduce((s, x) => s + x.rating, 0) / reviews.length;
    const prod = await Product.findById(productId);
    if (prod) {
      prod.rating = +avg.toFixed(2);
      await prod.save();
    }

    return res.status(201).json({ message: "Review added", review: r });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const reviews = await Review.find({ productId }).sort({ createdAt: -1 });
    return res.json({ reviews });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};
