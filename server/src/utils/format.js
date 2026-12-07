const dayjs = require('dayjs')

/** 'YYYY-MM-DD' —— 文章/评论列表用 */
function fmtDate(v) {
  if (!v) return ''
  return dayjs(v).format('YYYY-MM-DD')
}

/** 'YYYY-MM-DD HH:mm:ss' */
function fmtDateTime(v) {
  if (!v) return ''
  return dayjs(v).format('YYYY-MM-DD HH:mm:ss')
}

/** 取客户端 IP，兼容反向代理 */
function clientIp(req) {
  const raw = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || ''
  return raw.replace(/^::ffff:/, '')
}

/** 分页参数归一化：pagesize 为 -1 时返回全部 */
function pageParams(query = {}) {
  const pageSize = Number(query.pagesize ?? query.pageSize ?? 10)
  const pageNum = Number(query.pagenum ?? query.pageNum ?? 1) || 1
  const all = pageSize === -1
  const limit = all ? 100000 : Math.max(1, pageSize)
  const offset = all ? 0 : (Math.max(1, pageNum) - 1) * limit
  return { pageNum, pageSize: all ? -1 : limit, limit, offset }
}

module.exports = { fmtDate, fmtDateTime, clientIp, pageParams }