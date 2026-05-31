const express = require("express");
const {
  initDB,
  getAllProducts,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
} = require("./data/products");

const app = express();
const PORT = 3000;

app.use(express.json());

// GET /api/products
app.get("/api/products", (req, res) => {
  const products = getAllProducts();
  res.status(200).json({
    success: true,
    message: "Data produk berhasil diambil",
    total: products.length,
    data: products,
  });
});

// POST /api/products
app.post("/api/products", (req, res) => {
  const { name, price, stock, category } = req.body;

  if (!name || price === undefined || stock === undefined || !category) {
    return res.status(400).json({
      success: false,
      message: "Field name, price, stock, dan category wajib diisi",
    });
  }

  if (typeof price !== "number" || typeof stock !== "number") {
    return res.status(400).json({
      success: false,
      message: "Field price dan stock harus berupa angka",
    });
  }

  const newProduct = addProduct({ name, price, stock, category });
  res.status(201).json({
    success: true,
    message: "Produk berhasil ditambahkan",
    data: newProduct,
  });
});

// PUT /api/products/:id
app.put("/api/products/:id", (req, res) => {
  const { price, stock } = req.body;

  if (price === undefined && stock === undefined) {
    return res.status(400).json({
      success: false,
      message: "Minimal satu field (price atau stock) harus diisi",
    });
  }

  const updated = updateProduct(req.params.id, { price, stock });
  if (!updated) {
    return res.status(404).json({
      success: false,
      message: `Produk dengan ID ${req.params.id} tidak ditemukan`,
    });
  }

  res.status(200).json({
    success: true,
    message: "Produk berhasil diupdate",
    data: updated,
  });
});

// DELETE /api/products/:id 
app.delete("/api/products/:id", (req, res) => {
  const deleted = deleteProduct(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: `Produk dengan ID ${req.params.id} tidak ditemukan`,
    });
  }

  res.status(200).json({
    success: true,
    message: "Produk berhasil dihapus",
    data: deleted,
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

// Start Server
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
    console.log("Endpoint tersedia:");
    console.log("  GET    /api/products");
    console.log("  POST   /api/products");
    console.log("  PUT    /api/products/:id");
    console.log("  DELETE /api/products/:id");
  });
});