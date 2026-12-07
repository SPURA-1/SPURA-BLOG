const express = require('express')
const path = require('path')
const fs = require('fs')
const fsp = require('fs/promises')

const config = require('../config')
const { query, queryOne, exec } = require('../db')
const { ok, fail, wrap } = require('../utils/resp')
const { chunkUpload, ensureDir } = require('../middleware/upload')

const router = express.Router()
const upload = chunkUpload()

const chunkDirOf = hash => path.join(config.paths.temp, hash)
const finalDir = path.join(config.paths.uploads, 'files')

/** GET /bigFile/files —— 已上传文件列表 */
router.get('/files', wrap(async (req, res) => {
  const rows = await query(
    'SELECT id, name, file_path, created_time, status FROM uploaded_files WHERE status = 1 ORDER BY id DESC'
  )
  return ok(res, { data: rows, files: rows, total: rows.length })
}))

/** GET /bigFile/check —— 断点续传：返回已有分片序号 */
router.get('/check', wrap(async (req, res) => {
  const fileHash = String(req.query.fileHash || '').replace(/[^\w-]/g, '')
  if (!fileHash) return fail(res, '缺少 fileHash', 400)

  const dir = chunkDirOf(fileHash)
  if (!fs.existsSync(dir)) return ok(res, { shouldUpload: true, existedChunks: [] })

  const names = await fsp.readdir(dir)
  const existedChunks = names
    .map(n => Number(path.parse(n).name))
    .filter(n => Number.isInteger(n) && n >= 0)
    .sort((a, b) => a - b)

  // 已合并且文件存在 → 不需要再传
  const merged = await queryOne('SELECT id FROM uploaded_files WHERE file_path = ? AND status = 1', [
    `/uploads/files/${fileHash}${req.query.ext || ''}`
  ])
  if (merged) return ok(res, { shouldUpload: false, existedChunks, fileId: merged.id })

  return ok(res, { shouldUpload: true, existedChunks })
}))

/** POST /bigFile/upload —— 上传单个分片（字段：index、hash、file） */
router.post('/upload', upload.single('file'), wrap(async (req, res) => {
  const index = Number(req.body.index)
  const hash = String(req.body.hash || '').replace(/[^\w-]/g, '')
  if (!Number.isInteger(index) || index < 0) return fail(res, '分片序号不合法', 400)
  if (!hash) return fail(res, '缺少 hash', 400)
  if (!req.file) return fail(res, '未接收到分片', 400)

  const dir = chunkDirOf(hash)
  ensureDir(dir)
  await fsp.rename(req.file.path, path.join(dir, String(index)))
  return ok(res, { index, hash })
}))

/** POST /bigFile/merge —— 合并分片（字段：filename、fileHash） */
router.post('/merge', wrap(async (req, res) => {
  const body = req.body || {}
  const filename = String(body.filename || '').trim()
  const hash = String(body.fileHash || '').replace(/[^\w-]/g, '')
  if (!filename || !hash) return fail(res, '缺少 filename 或 fileHash', 400)

  const dir = chunkDirOf(hash)
  if (!fs.existsSync(dir)) return fail(res, '没有可合并的分片', 400)

  const chunks = (await fsp.readdir(dir))
    .filter(n => /^\d+$/.test(n))
    .map(Number)
    .sort((a, b) => a - b)
  if (!chunks.length) return fail(res, '没有可合并的分片', 400)

  ensureDir(finalDir)
  const ext = path.extname(filename)
  const outPath = path.join(finalDir, `${hash}${ext}`)

  await new Promise((resolve, reject) => {
    const ws = fs.createWriteStream(outPath)
    ws.on('error', reject)
    ws.on('finish', resolve)
    ;(async () => {
      try {
        for (const i of chunks) {
          const buf = await fsp.readFile(path.join(dir, String(i)))
          if (!ws.write(buf)) {
            await new Promise(r => ws.once('drain', r))
          }
        }
        ws.end()
      } catch (e) {
        ws.destroy(e)
      }
    })()
  })

  await fsp.rm(dir, { recursive: true, force: true })

  const filePath = `/uploads/files/${hash}${ext}`
  const exists = await queryOne('SELECT id FROM uploaded_files WHERE file_path = ?', [filePath])
  let id = exists && exists.id
  if (!exists) {
    const result = await exec('INSERT INTO uploaded_files (name, file_path) VALUES (?, ?)', [filename, filePath])
    id = result.insertId
  }

  return ok(res, { id, filePath, filename, message: '合并完成' })
}))

/** POST /bigFile/files/status —— 软删除 */
router.post('/files/status', wrap(async (req, res) => {
  const body = req.body || {}
  const id = Number(body.id ?? body.fileId)
  if (!id) return fail(res, '缺少文件 ID', 400)
  await exec('UPDATE uploaded_files SET status = ? WHERE id = ?', [Number(body.status) === 0 ? 0 : 1, id])
  return ok(res, { message: '状态更新成功' })
}))

/** DELETE /bigFile/files/:id —— 硬删除（同时删磁盘文件） */
router.delete('/files/:id', wrap(async (req, res) => {
  const id = Number(req.params.id)
  const row = await queryOne('SELECT id, file_path FROM uploaded_files WHERE id = ?', [id])
  if (!row) return fail(res, '文件不存在', 404)

  const abs = path.join(config.root, row.file_path.replace(/^\//, ''))
  await fsp.rm(abs, { force: true })

  // 顺带清理可能残留的分片目录
  const hash = path.parse(row.file_path).name
  await fsp.rm(chunkDirOf(hash), { recursive: true, force: true })

  await exec('DELETE FROM uploaded_files WHERE id = ?', [id])
  return ok(res, { message: '删除成功' })
}))

module.exports = router