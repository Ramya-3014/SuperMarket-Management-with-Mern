import Product from "../models/Product.js";

export const createProduct = async (req, res) => {
  try {
    const { name, price, category, stock, rating, description } = req.body;
    if (!name || price == null) return res.status(400).json({ message: "Name & price required" });

    const prod = new Product({
      name,
      price: Number(price),
      category,
      stock: Number(stock || 0),
      rating: Number(rating || 0),
      description: description || ""
    });

    if (req.file && req.file.filename) {
      prod.image = `/uploads/${req.file.filename}`;
    }

    await prod.save();
    return res.status(201).json({ message: "Product created", product: prod });
  } catch (err) {
    console.error("createProduct error", err);
    return res.status(500).json({ message: "Server error", error: err.message || err });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const data = { ...req.body };

    if (req.file && req.file.filename) {
      data.image = `/uploads/${req.file.filename}`;
    }

    if (data.price !== undefined) data.price = Number(data.price);
    if (data.stock !== undefined) data.stock = Number(data.stock);
    if (data.rating !== undefined) data.rating = Number(data.rating);

    const prod = await Product.findByIdAndUpdate(id, data, { new: true });
    if (!prod) return res.status(404).json({ message: "Product not found" });
    return res.json({ message: "Product updated", product: prod });
  } catch (err) {
    console.error("updateProduct error", err);
    return res.status(500).json({ message: "Server error" });
  }
};


export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const prod = await Product.findByIdAndDelete(id);
    if (!prod) {
      return res.status(404).json({ message: "Product not found" });
    }
    return res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("deleteProduct error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getProducts = async (req, res) => {
  try {
    const { limit, category, sortBy } = req.query;
    const q = {};
    if (category) q.category = category;
    let query = Product.find(q);
    if (sortBy === "rating") query = query.sort({ rating: -1 });
    else if (sortBy === "sold") query = query.sort({ soldCount: -1 });
    else query = query.sort({ createdAt: -1 });
    if (limit) query = query.limit(Number(limit));
    const products = await query.exec();
    return res.json({ products });
  } catch (err) {
    console.error("getProducts error", err);
    return res.status(500).json({ message: "Server error" });
  }
};
