import Order from "../models/Order.js";
import Product from "../models/Product.js";
import sendEmail from "../utils/sendEmail.js";

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

export const createOrder = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const { items = [], paymentMethod = "dummy", email: overrideEmail } = req.body;
    if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: "Cart is empty" });

    let subtotal = 0;
    for (const it of items) {
      const price = Number(it.price || 0);
      const qty = Number(it.quantity || 0);
      subtotal += price * qty;
    }
    const gst = +(subtotal * 0.05).toFixed(2);
    const totalAmount = +(subtotal + gst).toFixed(2);

    let status = "Pending";
    const pm = String(paymentMethod).toLowerCase();
    if (pm === "credit-card" || pm === "dummy") status = "Paid";
    else if (pm === "cod") status = "Pending";

    const order = new Order({
      userId: user._id || user.id,
      items: items.map(i => ({
        productId: i.productId,
        name: i.name,
        price: Number(i.price || 0),
        quantity: Number(i.quantity || 0),
      })),
      subtotal,
      gst,
      totalAmount,
      paymentMethod,
      status,
    });

    await order.save();

    for (const it of items) {
      try {
        if (!it.productId) continue;
        const p = await Product.findById(it.productId);
        if (p) {
          if (typeof p.stock === "number") {
            p.stock = Math.max(0, p.stock - (Number(it.quantity) || 0));
          }
          if (typeof p.soldCount === "number") {
            p.soldCount = (p.soldCount || 0) + (Number(it.quantity) || 0);
          }
          await p.save();
        }
      } catch (err) {
        console.warn("Failed updating product", it.productId, err.message || err);
      }
    }

    const recipient = overrideEmail || user.email || user.emailAddress;
    let emailSent = false;

    if (recipient) {
      try {
        const orderLink = `${FRONTEND_URL}/my-orders`; 
        let subject;
        let html;

        if (pm === "cod") {
          subject = `COD Order Confirmation - ${order._id}`;
          html = `
            <p>Hi ${user.name || user.email || "Customer"},</p>
            <p>Thanks for your order. We have received your order <strong>${order._id}</strong>.</p>
            <p><strong>Payment method:</strong> Cash on Delivery (COD)</p>
            <p><strong>Amount due on delivery:</strong> ₹${order.totalAmount}</p>
            <h4>Items</h4>
            <ul>
              ${order.items.map(it => `<li>${it.name} — ${it.quantity} × ₹${it.price}</li>`).join("")}
            </ul>
            <p>We will notify you when your order is shipped.</p>
            <p>You can view your order here: <a href="${orderLink}">${orderLink}</a></p>
            <p>— Supermarket Team</p>
          `;
        } else if (pm === "credit-card" || pm === "dummy") {
          subject = `Payment Received - Order ${order._id}`;
          html = `
            <p>Hi ${user.name || user.email || "Customer"},</p>
            <p>Thank you! We have received your payment for order <strong>${order._id}</strong>.</p>
            <p><strong>Paid amount:</strong> ₹${order.totalAmount}</p>
            <h4>Items</h4>
            <ul>
              ${order.items.map(it => `<li>${it.name} — ${it.quantity} × ₹${it.price}</li>`).join("")}
            </ul>
            <p>Your order will be processed and shipped shortly. You'll receive another email when it's shipped.</p>
            <p>View order: <a href="${orderLink}">${orderLink}</a></p>
            <p>— Supermarket Team</p>
          `;
        } else {
          subject = `Order Confirmation - ${order._id}`;
          html = `
            <p>Hello ${user.name || user.email || "Customer"},</p>
            <p>Your order <strong>${order._id}</strong> has been created.</p>
            <p><strong>Amount:</strong> ₹${order.totalAmount}</p>
            <p>Payment method: ${order.paymentMethod}</p>
            <p>Items:</p>
            <ul>
              ${order.items.map(it => `<li>${it.name} — ${it.quantity} × ₹${it.price}</li>`).join("")}
            </ul>
            <p>View your order: <a href="${orderLink}">${orderLink}</a></p>
            <p>— Supermarket Team</p>
          `;
        }

        await sendEmail(recipient, subject, html);
        emailSent = true;
      } catch (emailErr) {
        console.warn("sendEmail error:", emailErr && (emailErr.message || emailErr));
      }
    } else {
      console.warn("No recipient email available for order confirmation (order id:", order._id, ")");
    }

    return res.status(201).json({ message: "Order created", order, emailSent });
  } catch (err) {
    console.error("createOrder error:", err);
    return res.status(500).json({ message: "Server error", error: err.message || err });
  }
};

export const getUserOrders = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const orders = await Order.find({ userId: user._id || user.id }).sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (err) {
    console.error("getUserOrders error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).populate("userId", "name email");
    return res.json({ orders });
  } catch (err) {
    console.error("getAllOrders error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    const valid = ["Pending", "Paid", "Shipped", "Delivered"];
    if (!valid.includes(status)) return res.status(400).json({ message: "Invalid status" });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    await order.save();

    try {
      const userEmail = (order.userId && order.userId.email) || (order.userEmail) || null;
      if (userEmail) {
        const subject = `Order ${order._id} - Status Updated`;
        const html = `
          <p>Hello,</p>
          <p>Your order <strong>${order._id}</strong> status is now: <strong>${status}</strong>.</p>
          <p>— Supermarket Team</p>
        `;
        await sendEmail(userEmail, subject, html);
      }
    } catch (notifyErr) {
      console.warn("Failed to send status update email:", notifyErr && (notifyErr.message || notifyErr));
    }

    return res.json({ message: "Order updated", order });
  } catch (err) {
    console.error("updateOrderStatus error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
