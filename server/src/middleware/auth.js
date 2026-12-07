const jwt = require('jsonwebtoken')
const config = require('../config')

function sign(payload) {
  return jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expires })
}

function readToken(req) {
  const h = req.headers.authorization || req.headers.Authorization || ''
  if (!h) return ''
  return h.startsWith('Bearer ') ? h.slice(7).trim() : h.trim()
}

/** 必须登录：不合法直接 401，前端拦截器会跳登录页 */
function authRequired(req, res, next) {
  const token = readToken(req)
  if (!token) return res.status(401).json({ status: 401, message: '未登录或登录已过期' })
  try {
    req.user = jwt.verify(token, config.jwt.secret)
    next()
  } catch (e) {
    return res.status(401).json({ status: 401, message: '登录已过期，请重新登录' })
  }
}

/** 可选登录：有 token 就解析，没有也放行（首页、留言板等公开接口用） */
function authOptional(req, res, next) {
  const token = readToken(req)
  if (token) {
    try {
      req.user = jwt.verify(token, config.jwt.secret)
    } catch (e) {
      req.user = null
    }
  }
  next()
}

module.exports = { sign, authRequired, authOptional, readToken }