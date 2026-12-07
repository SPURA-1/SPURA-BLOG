const express = require('express')

const { query, exec } = require('../db')
const { ok, fail, wrap } = require('../utils/resp')
const { imageUpload, toPublicPath } = require('../middleware/upload')

const router = express.Router()
const { upload } = imageUpload('gameImages')

/** GET /game/gamesList —— 全部游戏 */
router.get('/gamesList', wrap(async (req, res) => {
  const games = await query('SELECT id, name, description, cover, componentName FROM games ORDER BY id ASC')
  return ok(res, { games, total: games.length })
}))

/** GET /game/getGameImages —— 游戏封面图库（image_library.comment = '2'） */
router.get('/getGameImages', wrap(async (req, res) => {
  const images = await query(
    `SELECT id, file_path, name, comment, created_at FROM image_library WHERE comment = '2' ORDER BY id DESC`
  )
  return ok(res, { images })
}))

/** POST /game/upload —— 上传游戏封面 */
router.post('/upload', upload.single('image'), wrap(async (req, res) => {
  if (!req.file) return fail(res, '未接收到文件', 400)
  const filePath = toPublicPath('gameImages', req.file.filename)
  await exec('INSERT INTO image_library (file_path, comment, name) VALUES (?, ?, ?)', [
    filePath,
    '2',
    req.file.originalname || '游戏封面'
  ])
  return ok(res, { filePath, message: '上传成功' })
}))

/** GET /game/TetrisGame —— 俄罗斯方块排行榜 */
router.get('/TetrisGame', wrap(async (req, res) => {
  const scores = await query('SELECT id, score, level FROM tetris_scores ORDER BY score DESC, id ASC LIMIT 10')
  return ok(res, { scores, total: scores.length })
}))

/** POST /game/TetrisGame —— 保存一局分数 */
router.post('/TetrisGame', wrap(async (req, res) => {
  const body = req.body || {}
  const score = Number(body.score)
  const level = Number(body.level)
  if (!Number.isFinite(score) || !Number.isFinite(level)) return fail(res, '分数或等级不合法', 400)
  const result = await exec('INSERT INTO tetris_scores (score, level) VALUES (?, ?)', [score, level])
  return ok(res, { id: result.insertId, message: '保存成功' })
}))

module.exports = router