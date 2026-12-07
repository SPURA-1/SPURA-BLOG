const path = require('path')
const fs = require('fs')
const multer = require('multer')
const config = require('../config')

/** 确保目录存在 */
function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg', '.ico']

/**
 * 生成一个图片上传中间件。
 * field 固定为 image（前端所有图片上传都用这个字段名）。
 */
function imageUpload(subDir, { maxSize = 20 * 1024 * 1024 } = {}) {
  const dest = path.join(config.paths.uploads, subDir)
  ensureDir(dest)

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, dest),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.png'
      const stamp = Date.now()
      const rand = Math.floor(Math.random() * 1e4)
      cb(null, `${subDir}-${stamp}-${rand}${ext}`)
    }
  })

  const upload = multer({
    storage,
    limits: { fileSize: maxSize },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase()
      if (!IMAGE_EXT.includes(ext)) return cb(new Error('只允许上传图片文件'))
      cb(null, true)
    }
  })

  return { upload, dest, subDir }
}

/** 上传后返回给前端的相对路径，例如 /uploads/articleImages/xxx.png */
function toPublicPath(subDir, filename) {
  return `/uploads/${subDir}/${filename}`
}

/** 分片暂存中间件：按 hash 建子目录 */
function chunkUpload() {
  const dest = path.join(config.paths.temp)
  ensureDir(dest)
  return multer({ dest, limits: { fileSize: 20 * 1024 * 1024 } })
}

module.exports = { imageUpload, toPublicPath, chunkUpload, ensureDir }