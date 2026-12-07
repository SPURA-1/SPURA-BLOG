const path = require('path')
const fs = require('fs')
const express = require('express')
const cors = require('cors')

const config = require('./config')
const { pool } = require('./db')

const authRouter = require('./routes/auth')
const articleRouter = require('./routes/article')
const { commentRouter, likeRouter } = require('./routes/comment')
const userRouter = require('./routes/user')
const homePageRouter = require('./routes/homePage')
const bigFileRouter = require('./routes/bigFile')
const gameRouter = require('./routes/game')
const miscRouter = require('./routes/misc')

const app = express()

// 上传目录准备
for (const sub of ['articleImages', 'contentImages', 'userImages', 'gameImages', 'sceneryImages', 'files']) {
  fs.mkdirSync(path.join(config.paths.uploads, sub), { recursive: true })
}
fs.mkdirSync(config.paths.temp, { recursive: true })

app.use(cors({
  origin(origin, cb) {
    if (!origin || config.corsOrigin.includes(origin)) return cb(null, true)
    return cb(null, true) // 本地开发放开，生产可收紧
  },
  credentials: true,
  exposedHeaders: ['Content-Disposition']
}))

app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

// 前端有个请求写成了 /comment//Updstatus，这里统一折叠多余的斜杠
app.use((req, res, next) => {
  if (req.url.includes('//')) req.url = req.url.replace(/\/{2,}/g, '/')
  next()
})

// 静态资源
app.use('/uploads', express.static(config.paths.uploads, { maxAge: '30d' }))

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 200, message: 'ok', db: 'connected' })
  } catch (e) {
    res.status(500).json({ status: 500, message: 'database error' })
  }
})

app.use('/api', authRouter)
app.use('/article', articleRouter)
app.use('/comment', commentRouter)
app.use('/likes', likeRouter)
app.use('/my', userRouter)
app.use('/homePage', homePageRouter)
app.use('/bigFile', bigFileRouter)
app.use('/game', gameRouter)
// misc 里的三个路由分属不同前缀，分别挂载
app.use('/aphorism', miscRouter)
app.use('/adminPage', miscRouter)
app.use('/blockly', miscRouter)

// 404
app.use((req, res) => {
  res.status(404).json({ status: 404, message: `接口不存在: ${req.method} ${req.originalUrl}` })
})

// 统一错误处理
app.use((err, req, res, next) => {
  console.error('[error]', req.method, req.originalUrl, err.message)
  const status = err.status || 500
  res.status(200).json({ status, message: err.message || '服务器内部错误' })
})

async function start() {
  try {
    await pool.query('SELECT 1')
    console.log('[db] connected', `${config.db.host}:${config.db.port}/${config.db.database}`)
  } catch (e) {
    console.error('[db] 连接失败:', e.message)
  }
  app.listen(config.port, () => {
    console.log(`[server] http://127.0.0.1:${config.port}`)
    console.log(`[server] uploads -> ${config.paths.uploads}`)
  })
}

start()

module.exports = app