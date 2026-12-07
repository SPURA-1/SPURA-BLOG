const mysql = require('mysql2/promise')
const config = require('./config')

const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  dateStrings: true,
  timezone: 'local'
})

/** 查询多行 */
async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params)
  return rows
}

/** 查询单行，无结果返回 null */
async function queryOne(sql, params = []) {
  const rows = await query(sql, params)
  return rows.length ? rows[0] : null
}

/** 执行写操作，返回 ResultSetHeader */
async function exec(sql, params = []) {
  const [result] = await pool.execute(sql, params)
  return result
}

module.exports = { pool, query, queryOne, exec }