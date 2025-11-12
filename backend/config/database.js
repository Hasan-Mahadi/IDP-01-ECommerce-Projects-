const oracledb = require("oracledb");
const bcrypt = require("bcryptjs");

let pool;

async function initialize() {
  try {
    pool = await oracledb.createPool({
      // user: process.env.DB_USER || 'ecommerce_user',
      // password: process.env.DB_PASSWORD || 'password123',
      // connectString: process.env.DB_CONNECTION_STRING || 'localhost:1521/XE',
      user: process.env.DB_USER || "ecommerce_user",
      password: process.env.DB_PASSWORD || "password123",
      connectString: process.env.DB_CONNECTION_STRING || "localhost:1521/XEPDB1",
      poolMin: 2,
      poolMax: 10,
      poolIncrement: 2,
      poolTimeout: 60,
    });

    console.log("Oracle connection pool created");
    return true;
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
}

async function close() {
  if (pool) {
    try {
      await pool.close();
      console.log("Oracle connection pool closed");
    } catch (error) {
      console.error("Error closing connection pool:", error);
    }
  }
}

async function executeQuery(sql, params = {}, options = {}) {
  let connection;
  try {
    connection = await pool.getConnection();

    const result = await connection.execute(sql, params, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
      autoCommit: options.autoCommit !== false,
      ...options,
    });

    return result;
  } catch (error) {
    console.error("Database query error:", error);
    throw error;
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (error) {
        console.error("Error closing connection:", error);
      }
    }
  }
}

async function hashPassword(password) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

module.exports = {
  initialize,
  close,
  executeQuery,
  hashPassword,
  comparePassword,
};
