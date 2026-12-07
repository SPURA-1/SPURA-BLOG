const express = require('express')
const dayjs = require('dayjs')

const { query, queryOne, exec } = require('../db')
const { ok, fail, wrap } = require('../utils/resp')
const { fmtDate, fmtDateTime } = require('../utils/format')
const { imageUpload, toPublicPath } = require('../middleware/upload')

const router = express.Router()
const { upload } = imageUpload('articleImages')

/** 给文章行补上前端要的格式化日期字段 */
function decorate(row) {
  if (!row) return row
  return {
    ...row,
    formatted_publish_date: fmtDate(row.publish_date),
    formatted_date: fmtDateTime(row.publish_date)
  }
}

async function selectArticles(where = '', params = [], limit = '') {
  const sql = `SELECT id, title, Introduction, category, image_path, status, publish_date
               FROM articles ${where} ORDER BY publish_date DESC, id DESC ${limit}`
  const rows = await query(sql, params)
  return rows.map(decorate)
}

/** GET /article/articles —— 后台文章列表（全部状态） */
router.get('/articles', wrap(async (req, res) => {
  const articles = await selectArticles()
  return ok(res, { articles, total: articles.length })
}))

/** POST /article/articles —— 发表文章，封面取所属分类的图片 */
router.post('/articles', wrap(async (req, res) => {
  const { title, Introduction, content, category } = req.body || {}
  if (!title || !content) return fail(res, '标题和内容不能为空')

  let categoryId = category === '' || category === undefined || category === null ? null : Number(category)
  let imagePath = null
  if (categoryId) {
    const cat = await queryOne('SELECT image_path FROM categories WHERE id = ?', [categoryId])
    if (cat) imagePath = cat.image_path
  } else {
    categoryId = null
  }

  const result = await exec(
    `INSERT INTO articles (title, content, publish_date, category, image_path, status, Introduction)
     VALUES (?, ?, ?, ?, ?, 1, ?)`,
    [title, content, dayjs().format('YYYY-MM-DD HH:mm:ss'), categoryId, imagePath, Introduction || '']
  )
  return ok(res, { id: result.insertId, message: '发表成功' })
}))

/** POST /article/visible —— 首页按分类筛选已发布文章 */
router.post('/visible', wrap(async (req, res) => {
  const { category } = req.body || {}
  const cat = category === undefined || category === null || category === '' ? null : Number(category)
  const articles = cat
    ? await selectArticles('WHERE status = 1 AND category = ?', [cat])
    : await selectArticles('WHERE status = 1')
  return ok(res, { articles, total: articles.length })
}))

/** POST /article/searchArticles —— 标题/简介模糊搜索 */
router.post('/searchArticles', wrap(async (req, res) => {
  const body = req.body || {}
  const keyword = (body.query ?? body.searchQuery ?? body.keyword ?? '').trim()
  if (!keyword) {
    const articles = await selectArticles('WHERE status = 1')
    return ok(res, { articles, total: articles.length })
  }
  const like = `%${keyword}%`
  const articles = await selectArticles(
    'WHERE status = 1 AND (title LIKE ? OR Introduction LIKE ?)',
    [like, like]
  )
  return ok(res, { articles, total: articles.length })
}))

/** GET /article/newArticles —— 最近三篇已发布文章 */
router.get('/newArticles', wrap(async (req, res) => {
  const articles = await selectArticles('WHERE status = 1', [], 'LIMIT 3')
  return ok(res, { articles })
}))

/** GET /article/newArticlesTwo —— 最近两篇已发布文章 */
router.get('/newArticlesTwo', wrap(async (req, res) => {
  const articles = await selectArticles('WHERE status = 1', [], 'LIMIT 2')
  return ok(res, { articles })
}))

/** POST /article/articlesID —— 单篇文章详情 */
router.post('/articlesID', wrap(async (req, res) => {
  const id = Number((req.body || {}).id ?? (req.body || {}).articleId ?? req.query.id)
  if (!id) return fail(res, '缺少文章 ID', 400)
  const row = await queryOne('SELECT * FROM articles WHERE id = ?', [id])
  if (!row) return fail(res, '文章不存在', 404)
  return ok(res, { article: decorate(row) })
}))

/** POST /article/updateArt —— 修改文章 */
router.post('/updateArt', wrap(async (req, res) => {
  const body = req.body || {}
  const id = Number(body.id ?? body.articleId)
  if (!id) return fail(res, '缺少文章 ID', 400)

  const fields = []
  const params = []
  const map = {
    title: 'title',
    content: 'content',
    Introduction: 'Introduction',
    category: 'category',
    status: 'status',
    image_path: 'image_path'
  }
  for (const [key, col] of Object.entries(map)) {
    if (body[key] !== undefined) {
      fields.push(`${col} = ?`)
      params.push(col === 'category' ? (body[key] === '' ? null : Number(body[key])) : body[key])
    }
  }
  if (!fields.length) return fail(res, '没有需要更新的字段', 400)

  params.push(id)
  await exec(`UPDATE articles SET ${fields.join(', ')} WHERE id = ?`, params)
  return ok(res, { message: '修改成功' })
}))

/** GET /article/categories_List —— 全部分类 */
router.get('/categories_List', wrap(async (req, res) => {
  const categories = await query('SELECT id, name, image_path FROM categories ORDER BY id ASC')
  return ok(res, { categories })
}))

/** GET /article/categorycount —— 各分类文章数量（饼图用） */
router.get('/categorycount', wrap(async (req, res) => {
  const rows = await query(
    `SELECT c.id, c.name, COUNT(a.id) AS count
     FROM categories c LEFT JOIN articles a ON a.category = c.id AND a.status = 1
     GROUP BY c.id, c.name ORDER BY c.id ASC`
  )
  const categories = rows.map(r => ({ ...r, count: Number(r.count), value: Number(r.count) }))
  return ok(res, { categories })
}))

/** POST /article/categories —— 新增分类 */
router.post('/categories', wrap(async (req, res) => {
  const { name, image_path } = req.body || {}
  if (!name) return fail(res, '分类名称不能为空', 400)
  const result = await exec('INSERT INTO categories (name, image_path) VALUES (?, ?)', [name, image_path || null])
  return ok(res, { id: result.insertId, message: '添加成功' })
}))

/** POST /article/Updstatus —— 修改文章显示状态 */
router.post('/Updstatus', wrap(async (req, res) => {
  const body = req.body || {}
  const id = Number(body.articleId ?? body.id)
  if (!id) return fail(res, '缺少文章 ID', 400)
  const status = Number(body.status) === 0 ? 0 : 1
  await exec('UPDATE articles SET status = ? WHERE id = ?', [status, id])
  return ok(res, { message: '状态更新成功' })
}))

/** GET /article/getImages —— 文章封面图库 */
router.get('/getImages', wrap(async (req, res) => {
  const images = await query(
    `SELECT id, file_path, name, comment, created_at FROM image_library
     WHERE comment = '1' OR comment IS NULL OR comment = '' ORDER BY id DESC`
  )
  return ok(res, { images })
}))

/** POST /article/upload —— 上传文章封面（写入 image_library） */
router.post('/upload', upload.single('image'), wrap(async (req, res) => {
  if (!req.file) return fail(res, '未接收到文件', 400)
  const filePath = toPublicPath('articleImages', req.file.filename)
  await exec('INSERT INTO image_library (file_path, comment, name) VALUES (?, ?, ?)', [
    filePath,
    '1',
    req.file.originalname || '封面图'
  ])
  return ok(res, { filePath, message: '上传成功' })
}))

/** POST /article/contentupload —— 上传正文内嵌图片 */
const contentUploader = imageUpload('contentImages').upload
router.post('/contentupload', contentUploader.single('image'), wrap(async (req, res) => {
  if (!req.file) return fail(res, '未接收到文件', 400)
  const filePath = toPublicPath('contentImages', req.file.filename)
  return ok(res, { filePath, fileContentPath: filePath, message: '上传成功' })
}))

module.exports = router