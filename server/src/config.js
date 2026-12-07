const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })

const root = path.join(__dirname, '..')

module.exports = {
  root,
  port: Number(process.env.PORT || 3000),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3307),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'my_db_01'
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'spura-blog-dev-secret',
    expires: process.env.JWT_EXPIRES || '7d'
  },
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:8080,http://127.0.0.1:8080')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean),
  paths: {
    uploads: path.join(root, 'uploads'),
    temp: path.join(root, 'temp')
  },
  // 验证码有效期（毫秒）
  captchaTTL: 5 * 60 * 1000,
  // 仅本地调试用：为 true 时验证码接口会额外返回 captchaText，方便自动化测试
  captchaDebug: process.env.CAPTCHA_DEBUG === 'true'
}