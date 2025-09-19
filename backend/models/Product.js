import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, default: "General" },
  stock: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  soldCount: { type: Number, default: 0 },
  image: { type: String, default: "" }, // image URL
  description: { type: String, default: "" }
}, { timestamps: true });

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);
