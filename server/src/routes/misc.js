const express = require('express')

const { query, queryOne } = require('../db')
const { ok, wrap } = require('../utils/resp')

const router = express.Router()

/** GET /aphorism/aphorisms —— 随机一条名言（附作者） */
router.get('/aphorisms', wrap(async (req, res) => {
  const rows = await query('SELECT id, aphorism, author FROM quotes ORDER BY RAND() LIMIT 1')
  const one = rows[0]
  if (!one) return ok(res, { aphorism: '', aphorisms: [] })

  return ok(res, {
    aphorism: `${one.aphorism} —— ${one.author}`,
    aphorisms: [one]
  })
}))

/** GET /adminPage/dataSummary —— 后台四个统计数字 */
router.get('/dataSummary', wrap(async (req, res) => {
  const [art, game, comment, user] = await Promise.all([
    queryOne('SELECT COUNT(*) AS c FROM articles'),
    queryOne('SELECT COUNT(*) AS c FROM games'),
    queryOne('SELECT COUNT(*) AS c FROM comments'),
    queryOne('SELECT COUNT(*) AS c FROM users')
  ])

  return ok(res, {
    artLength: Number(art.c),
    gameLength: Number(game.c),
    commentLength: Number(comment.c),
    userLength: Number(user.c)
  })
}))

/**
 * POST /blockly/generateCode
 * 前端本身用 blockly 的 generator 在浏览器里生成代码，这个接口只做兜底：
 * 收到已生成的代码就原样回传，保证页面不因 404 报错。
 */
router.post('/generateCode', wrap(async (req, res) => {
  const body = req.body || {}
  const code = body.code ?? body.codex ?? body.latestCode ?? ''
  return ok(res, { code, codex: code, codex2: code, data: [] })
}))

module.exports = router