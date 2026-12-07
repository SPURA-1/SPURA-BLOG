const express = require('express')
const bcrypt = require('bcryptjs')

const { query, queryOne, exec } = require('../db')
const { ok, fail, wrap } = require('../utils/resp')
const { pageParams } = require('../utils/format')
const { authRequired, authOptional } = require('../middleware/auth')
const { imageUpload, toPublicPath } = require('../middleware/upload')

const router = express.Router()
const { upload } = imageUpload('userImages')

const SAFE_COLUMNS = 'id, username, nickname, email, user_pic, mg_state, user_role'

/** GET /my/userinfo —— 用户列表（分页 / pagesize=-1 取全部 / 带 id 取单个） */
router.get('/userinfo', authOptional, wrap(async (req, res) => {
  const { id, query: keyword } = req.query

  if (id) {
    const user = await queryOne(`SELECT ${SAFE_COLUMNS} FROM users WHERE id = ?`, [Number(id)])
    if (!user) return fail(res, '用户不存在', 404)
    return ok(res, { data: { users: [user], total: 1 }, user })
  }

  const { limit, offset, pageNum, pageSize } = pageParams(req.query)
  const kw = (keyword || req.query.searchQuery || '').toString().trim()
  const where = kw ? 'WHERE username LIKE ? OR nickname LIKE ?' : ''
  const params = kw ? [`%${kw}%`, `%${kw}%`] : []

  const rows = await query(
    `SELECT ${SAFE_COLUMNS} FROM users ${where} ORDER BY id ASC LIMIT ${limit} OFFSET ${offset}`,
    params
  )
  const countRow = await queryOne(`SELECT COUNT(*) AS total FROM users ${where}`, params)

  return ok(res, {
    data: { users: rows, total: Number(countRow.total) },
    users: rows,
    total: Number(countRow.total),
    pagenum: pageNum,
    pagesize: pageSize
  })
}))

/** POST /my/userinfo —— 新增用户 */
router.post('/userinfo', wrap(async (req, res) => {
  const body = req.body || {}
  const username = (body.username || '').trim()
  const password = String(body.password ?? '')
  if (!username || !password) return fail(res, '账号和密码不能为空')

  const exists = await queryOne('SELECT id FROM users WHERE username = ?', [username])
  if (exists) return fail(res, '该账号已存在', 400)

  const hashed = await bcrypt.hash(password, 10)
  const result = await exec(
    `INSERT INTO users (username, password, nickname, email, user_pic, mg_state, user_role)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      username,
      hashed,
      body.nickname || username,
      body.email || null,
      body.user_pic || null,
      Number(body.mg_state ?? 1),
      Number(body.user_role ?? 2)
    ]
  )
  return ok(res, { id: result.insertId, message: '添加成功' })
}))

/** POST /my/updatepwd —— 修改密码（带 id 为管理员重置，否则改自己） */
router.post('/updatepwd', authOptional, wrap(async (req, res) => {
  const body = req.body || {}
  const newPwd = String(body.newPwd ?? body.newpwd ?? body.password ?? '')
  const oldPwd = String(body.oldPwd ?? body.oldpwd ?? '')
  const targetId = Number(body.id || 0) || (req.user ? Number(req.user.id) : 0)

  if (!targetId) return fail(res, '无法确定要修改的用户', 400)
  if (!newPwd) return fail(res, '新密码不能为空', 400)

  const user = await queryOne('SELECT id, password FROM users WHERE id = ?', [targetId])
  if (!user) return fail(res, '用户不存在', 404)

  // 改自己的密码时校验原密码
  if (!body.id && req.user && req.user.id === targetId && oldPwd) {
    const isHash = /^\$2[aby]\$\d{2}\$/.test(user.password)
    const same = isHash ? await bcrypt.compare(oldPwd, user.password) : String(user.password) === oldPwd
    if (!same) return fail(res, '原密码不正确', 400)
  }

  const hashed = await bcrypt.hash(newPwd, 10)
  await exec('UPDATE users SET password = ? WHERE id = ?', [hashed, targetId])
  return ok(res, { message: '密码修改成功' })
}))

/** POST /my/userUpdstatus —— 修改用户启用状态 */
router.post('/userUpdstatus', wrap(async (req, res) => {
  const body = req.body || {}
  const id = Number(body.id ?? body.userId)
  if (!id) return fail(res, '缺少用户 ID', 400)
  const state = Number(body.mg_state ?? body.status) === 0 ? 0 : 1
  await exec('UPDATE users SET mg_state = ? WHERE id = ?', [state, id])
  return ok(res, { message: '状态更新成功' })
}))

/** GET /my/getImages —— 用户头像列表（复用 image_library） */
router.get('/getImages', wrap(async (req, res) => {
  const images = await query(
    `SELECT id, file_path, name, comment, created_at FROM image_library
     WHERE comment = '3' ORDER BY id DESC`
  )
  return ok(res, { images })
}))

/** POST /my/upload —— 上传头像文件 */
router.post('/upload', upload.single('image'), wrap(async (req, res) => {
  if (!req.file) return fail(res, '未接收到文件', 400)
  const filePath = toPublicPath('userImages', req.file.filename)
  await exec('INSERT INTO image_library (file_path, comment, name) VALUES (?, ?, ?)', [
    filePath,
    '3',
    req.file.originalname || '头像'
  ])
  return ok(res, { filePath, message: '上传成功' })
}))

/** POST /my/update/avatar —— 修改用户头像 */
router.post('/update/avatar', authOptional, wrap(async (req, res) => {
  const body = req.body || {}
  const pic = body.Userimage ?? body.user_pic ?? body.avatar
  const id = Number(body.id || 0)
  if (!pic) return fail(res, '缺少头像路径', 400)

  if (id) {
    await exec('UPDATE users SET user_pic = ? WHERE id = ?', [pic, id])
  } else {
    const idFromToken = req.user ? Number(req.user.id) : 0
    if (!idFromToken) return fail(res, '缺少用户 ID', 400)
    await exec('UPDATE users SET user_pic = ? WHERE id = ?', [pic, idFromToken])
  }
  return ok(res, { message: '头像修改成功' })
}))

/** POST /my/userinfoSearch —— 后台模糊搜索用户 */
router.post('/userinfoSearch', wrap(async (req, res) => {
  const body = req.body || {}
  const kw = String(body.searchQuery ?? body.query ?? '').trim()
  const { limit, offset } = pageParams(body)
  const where = kw ? 'WHERE username LIKE ? OR nickname LIKE ?' : ''
  const params = kw ? [`%${kw}%`, `%${kw}%`] : []

  const rows = await query(
    `SELECT ${SAFE_COLUMNS} FROM users ${where} ORDER BY id ASC LIMIT ${limit} OFFSET ${offset}`,
    params
  )
  const countRow = await queryOne(`SELECT COUNT(*) AS total FROM users ${where}`, params)

  return ok(res, { data: { users: rows, total: Number(countRow.total) }, users: rows, total: Number(countRow.total) })
}))

module.exports = router