import express from 'express';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// Database connection pool
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3307,
  waitForConnections: true,
  connectionLimit: 10
});

// ==========================================
// 2. PRODUCTS ROUTES
// ==========================================

// a. Get all products
app.get('/products', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// b. Get single product by primary key (product_code)
app.get('/products/:product_code', async (req, res) => {
  try {
    const { product_code } = req.params;
    const [rows] = await db.query('SELECT * FROM products WHERE product_code = ?', [product_code]);
    if (rows.length === 0) return res.status(404).json({ message: 'Product not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// c. Insert a new product
app.post('/products', async (req, res) => {
  try {
    const { product_code, product_name, product_price, product_quantity } = req.body;
    await db.query(
      'INSERT INTO products (product_code, product_name, product_price, product_quantity) VALUES (?, ?, ?, ?)',
      [product_code, product_name, product_price, product_quantity]
    );
    res.status(201).json({ message: 'Product created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// d. Delete product by primary key
app.delete('/products/:product_code', async (req, res) => {
  try {
    const { product_code } = req.params;
    const [result] = await db.query('DELETE FROM products WHERE product_code = ?', [product_code]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// e. Update product by primary key
app.put('/products/:product_code', async (req, res) => {
  try {
    const { product_code } = req.params;
    const { product_name, product_price, product_quantity } = req.body;
    const [result] = await db.query(
      'UPDATE products SET product_name = ?, product_price = ?, product_quantity = ? WHERE product_code = ?',
      [product_name, product_price, product_quantity, product_code]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 3. USERS ROUTES
// ==========================================

// f. Get all users
app.get('/users', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM users');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// g. Get single user by primary key (id)
app.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// h. Insert a new user
app.post('/users', async (req, res) => {
  try {
    const { email, first_name, last_name, password } = req.body;
    const [result] = await db.query(
      'INSERT INTO users (email, first_name, last_name, password) VALUES (?, ?, ?, ?)',
      [email, first_name, last_name, password]
    );
    res.status(201).json({ message: 'User created successfully', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// i. Delete user by primary key
app.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});