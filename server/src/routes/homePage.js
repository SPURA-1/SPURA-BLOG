const express = require('express')

const { query, queryOne, exec } = require('../db')
const { ok, fail, wrap } = require('../utils/resp')
const { imageUpload, toPublicPath } = require('../middleware/upload')

const router = express.Router()
const { upload } = imageUpload('sceneryImages')

function decorate(row) {
  return { ...row, formatted_upload_date: row.upload_date }
}

/** POST /homePage/upload —— 上传旅途风景 */
router.post('/upload', upload.single('image'), wrap(async (req, res) => {
  if (!req.file) return fail(res, '未接收到文件', 400)
  const filePath = toPublicPath('sceneryImages', req.file.filename)
  const result = await exec(
    'INSERT INTO scenery_photos (description, image_path, status) VALUES (?, ?, 1)',
    [(req.body && req.body.description) || '', filePath]
  )
  return ok(res, { id: result.insertId, filePath, message: '上传成功' })
}))

/** GET /homePage/getAlllandscapeImages —— 全部风景图（后台） */
router.get('/getAlllandscapeImages', wrap(async (req, res) => {
  const images = await query(
    'SELECT id, description, image_path, upload_date, status FROM scenery_photos ORDER BY id DESC'
  )
  return ok(res, { images: images.map(decorate), total: images.length })
}))

/** GET /homePage/getlandscapeImages —— 仅显示中的风景图（前台） */
router.get('/getlandscapeImages', wrap(async (req, res) => {
  const images = await query(
    'SELECT id, description, image_path, upload_date, status FROM scenery_photos WHERE status = 1 ORDER BY id DESC'
  )
  return ok(res, { images: images.map(decorate), total: images.length })
}))

/** POST /homePage/Updstatus —— 修改风景图显示状态 */
router.post('/Updstatus', wrap(async (req, res) => {
  const body = req.body || {}
  const id = Number(body.id ?? body.imageId)
  if (!id) return fail(res, '缺少图片 ID', 400)
  await exec('UPDATE scenery_photos SET status = ? WHERE id = ?', [Number(body.status) === 0 ? 0 : 1, id])
  return ok(res, { message: '状态更新成功' })
}))

module.exports = router