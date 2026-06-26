// backend/db.js  –  PostgreSQL connection pool
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME     || 'cop_estate',
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || '',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected DB pool error:', err);
});

// Helper: run a query with optional params
const query = (text, params) => pool.query(text, params);

// Helper: get one row
const queryOne = async (text, params) => {
  const res = await pool.query(text, params);
  return res.rows[0] || null;
};

// Helper: get all rows
const queryAll = async (text, params) => {
  const res = await pool.query(text, params);
  return res.rows;
};

module.exports = { pool, query, queryOne, queryAll };
