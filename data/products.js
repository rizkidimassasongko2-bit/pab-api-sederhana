const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "database.db");

let db;

// Simpan database ke file .db
const saveDB = () => {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
};

// Inisialisasi database & buat tabel
const initDB = async () => {
  const SQL = await initSqlJs();

  // Load dari file jika sudah ada, buat baru jika belum
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    console.log("Database dimuat dari file: database.db");
  } else {
    db = new SQL.Database();
    console.log("Database baru dibuat: database.db");
  }

  // Buat tabel produk jika belum ada
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      name     TEXT    NOT NULL,
      price    INTEGER NOT NULL,
      stock    INTEGER NOT NULL,
      category TEXT    NOT NULL
    )
  `);

  // Isi data awal jika tabel masih kosong
  const result = db.exec("SELECT COUNT(*) as total FROM products");
  const total = result[0].values[0][0];

  if (total === 0) {
    db.run(`INSERT INTO products (name, price, stock, category) VALUES
      ('Laptop Asus VivoBook', 8500000, 15, 'Elektronik'),
      ('Mouse Logitech M331',  250000,  50, 'Aksesoris'),
    `);
    saveDB();
    console.log("Data awal berhasil ditambahkan");
  }

  return db;
};

// Fungsi CRUD 

const rowsToObjects = (result) => {
  if (!result || result.length === 0) return [];
  const { columns, values } = result[0];
  return values.map((row) =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  );
};

const getAllProducts = () => {
  const result = db.exec("SELECT * FROM products");
  return rowsToObjects(result);
};

const getProductById = (id) => {
  const result = db.exec("SELECT * FROM products WHERE id = ?", [id]);
  const rows = rowsToObjects(result);
  return rows[0] || null;
};

const addProduct = ({ name, price, stock, category }) => {
  db.run(
    "INSERT INTO products (name, price, stock, category) VALUES (?, ?, ?, ?)",
    [name, price, stock, category]
  );
  saveDB();
  // Ambil produk yang baru ditambahkan
  const result = db.exec("SELECT * FROM products ORDER BY id DESC LIMIT 1");
  return rowsToObjects(result)[0];
};

const updateProduct = (id, { price, stock }) => {
  const product = getProductById(id);
  if (!product) return null;

  const newPrice = price !== undefined ? price : product.price;
  const newStock = stock !== undefined ? stock : product.stock;

  db.run("UPDATE products SET price = ?, stock = ? WHERE id = ?", [
    newPrice,
    newStock,
    id,
  ]);
  saveDB();
  return getProductById(id);
};

const deleteProduct = (id) => {
  const product = getProductById(id);
  if (!product) return null;
  db.run("DELETE FROM products WHERE id = ?", [id]);
  saveDB();
  return product;
};

module.exports = {
  initDB,
  getAllProducts,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
};