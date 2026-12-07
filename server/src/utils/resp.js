/**
 * 统一响应封装。
 * 前端约定：HTTP 200 + body.status 判断成功与否；
 * 只有 401 走 HTTP 状态码（axios 拦截器据此跳登录页）。
 */
function ok(res, data = {}) {
  return res.json({ status: 200, message: 'success', ...data })
}

function fail(res, message = '操作失败', status = 500) {
  return res.json({ status, message })
}

/** 包裹 async 路由，统一异常出口 */
function wrap(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next)
}

module.exports = { ok, fail, wrap }