import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{ productId: String, name: String, price: Number, quantity: Number }],
  subtotal: Number,
  gst: Number,
  totalAmount: Number,
  paymentMethod: {
    type: String,
    enum: ["cod", "credit-card", "dummy"], 
    default: "cod"
  },
  status: { type: String, enum: ["Pending","Paid","Shipped","Delivered"], default: "Pending" },
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);
