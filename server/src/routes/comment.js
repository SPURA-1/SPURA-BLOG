const express = require('express')
const dayjs = require('dayjs')

const { query, queryOne, exec } = require('../db')
const { ok, fail, wrap } = require('../utils/resp')
const { fmtDate, clientIp } = require('../utils/format')

const commentRouter = express.Router()
const likeRouter = express.Router()

function decorateComment(row) {
  return {
    ...row,
    formatted_publish_date: fmtDate(row.publish_date || row.created_time),
    ip: row.city // 前端 CommentManage 用 item.city 作为 ip 展示
  }
}

/** POST /comment/comment —— 发送评论（表单格式） */
commentRouter.post('/comment', wrap(async (req, res) => {
  const body = req.body || {}
  const content = String(body.content ?? '').trim()
  const username = String(body.username ?? '').trim() || '匿名'
  if (!content) return fail(res, '评论内容不能为空', 400)
  if (content.length > 255) return fail(res, '评论内容过长', 400)

  const now = dayjs()
  const ip = clientIp(req)
  const result = await exec(
    `INSERT INTO comments (username, content, created_time, ip_address, city, status, publish_date)
     VALUES (?, ?, ?, ?, ?, 1, ?)`,
    [username, content, now.format('YYYY-MM-DD HH:mm:ss'), ip, '未知', now.format('YYYY-MM-DD HH:mm:ss')]
  )
  return ok(res, { id: result.insertId, message: '评论成功' })
}))

/** GET /comment/comments —— 全部已显示评论（前端自己截取可见条数） */
commentRouter.get('/comments', wrap(async (req, res) => {
  const rows = await query(
    `SELECT id, username, content, created_time, ip_address, city, status, publish_date
     FROM comments WHERE status = 1 ORDER BY publish_date DESC, id DESC`
  )
  return ok(res, { comments: rows.map(decorateComment), total: rows.length })
}))

/** POST /comment/Updstatus —— 修改评论显示状态 */
commentRouter.post('/Updstatus', wrap(async (req, res) => {
  const body = req.body || {}
  const id = Number(body.commentId ?? body.id)
  if (!id) return fail(res, '缺少评论 ID', 400)
  await exec('UPDATE comments SET status = ? WHERE id = ?', [Number(body.status) === 0 ? 0 : 1, id])
  return ok(res, { message: '状态更新成功' })
}))

/** POST /comment/getMoreComments —— 按 offset 分页取 5 条 */
commentRouter.post('/getMoreComments', wrap(async (req, res) => {
  const body = req.body || {}
  const offset = Math.max(0, Number(body.offset ?? 0))
  const size = Math.max(1, Number(body.size ?? 5))
  const rows = await query(
    `SELECT id, username, content, created_time, ip_address, city, status, publish_date
     FROM comments WHERE status = 1 ORDER BY publish_date DESC, id DESC LIMIT ${size} OFFSET ${offset}`
  )
  return ok(res, { comments: rows.map(decorateComment), offset, size })
}))

/** POST /likes/like —— 点赞 +1；如传入 counts 则直接设定 */
likeRouter.post('/like', wrap(async (req, res) => {
  const body = req.body || {}
  const row = await queryOne('SELECT id, counts FROM likes ORDER BY id ASC LIMIT 1')

  if (!row) {
    const preset = Number(body.counts ?? 1)
    const result = await exec('INSERT INTO likes (counts) VALUES (?)', [preset])
    return ok(res, { id: result.insertId, counts: preset })
  }

  const next = body.counts !== undefined ? Number(body.counts) : Number(row.counts) + 1
  await exec('UPDATE likes SET counts = ? WHERE id = ?', [next, row.id])
  return ok(res, { id: row.id, counts: next })
}))

/** GET /likes/likeCounts —— 点赞总数 */
likeRouter.get('/likeCounts', wrap(async (req, res) => {
  const row = await queryOne('SELECT counts FROM likes ORDER BY id ASC LIMIT 1')
  return ok(res, { counts: row ? Number(row.counts) : 0 })
}))

module.exports = { commentRouter, likeRouter }