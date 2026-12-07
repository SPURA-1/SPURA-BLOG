const express = require('express')
const bcrypt = require('bcryptjs')
const svgCaptcha = require('svg-captcha')
const sharp = require('sharp')

const { query, queryOne, exec } = require('../db')
const { ok, fail, wrap } = require('../utils/resp')
const { sign } = require('../middleware/auth')
const config = require('../config')

const router = express.Router()

/**
 * 验证码答案内存表：code -> 过期时间戳。
 * captcha_images 表没有时间字段，无法按时间裁剪，因此有效期靠内存维持。
 * 前端登录只回传 captcha 文本、不带 id，所以校验方式是「匹配任意一个未过期的验证码」。
 */
const captchaStore = new Map()

function isBcryptHash(str) {
  return typeof str === 'string' && /^\$2[aby]\$\d{2}\$/.test(str)
}

/** GET /api/captcha —— 返回 base64 PNG（前端拼 'data:image/png;base64,'） */
router.get('/captcha', wrap(async (req, res) => {
  const captcha = svgCaptcha.create({
    size: 4,
    ignoreChars: '0o1ilI',
    noise: 2,
    color: true,
    background: '#f5f5f5',
    width: 120,
    height: 40
  })

  const png = await sharp(Buffer.from(captcha.data)).png().toBuffer()

  const code = captcha.text.toUpperCase()
  captchaStore.set(code, Date.now() + config.captchaTTL)
  // 顺手清掉过期项，避免内存堆积
  for (const [k, exp] of captchaStore) if (exp < Date.now()) captchaStore.delete(k)

  try {
    await exec('INSERT INTO captcha_images (captcha_text, captcha_data) VALUES (?, ?)', [
      code,
      png.toString('base64').slice(0, 2000)
    ])
  } catch (e) {
    // 落库失败不影响验证码使用
  }

  return ok(res, {
    captcha: png.toString('base64'),
    ...(config.captchaDebug ? { captchaText: code } : {})
  })
}))

function verifyCaptcha(input) {
  if (!input) return false
  const code = String(input).trim().toUpperCase()
  const exp = captchaStore.get(code)
  if (!exp) return false
  captchaStore.delete(code)
  return exp >= Date.now()
}

/** POST /api/login —— 账号密码登录，兼容明文与 bcrypt，明文成功后自动升级为 bcrypt */
router.post('/login', wrap(async (req, res) => {
  const body = req.body || {}
  const username = (body.username || '').trim()
  const password = String(body.password ?? '')
  const captcha = body.captcha

  if (!username || !password) return fail(res, '请输入账号和密码')

  if (!verifyCaptcha(captcha)) {
    return fail(res, '验证码错误或已过期', 400)
  }

  const user = await queryOne(
    'SELECT id, username, password, nickname, email, user_pic, mg_state, user_role FROM users WHERE username = ?',
    [username]
  )
  if (!user) return fail(res, '账号或密码错误', 400)
  if (Number(user.mg_state) === 0) return fail(res, '该账号已被禁用', 403)

  let passed = false
  if (isBcryptHash(user.password)) {
    passed = await bcrypt.compare(password, user.password)
  } else {
    passed = String(user.password) === password
    if (passed) {
      // 明文密码校验通过后立即升级为 bcrypt
      const hashed = await bcrypt.hash(password, 10)
      await exec('UPDATE users SET password = ? WHERE id = ?', [hashed, user.id])
    }
  }
  if (!passed) return fail(res, '账号或密码错误', 400)

  const token = sign({ id: user.id, username: user.username, role: user.user_role })

  return ok(res, {
    token,
    role: user.user_role,
    data: {
      id: user.id,
      username: user.username,
      useName: user.username,
      userNickname: user.nickname || user.username,
      userImg: user.user_pic || '',
      email: user.email || '',
      userRole: user.user_role
    }
  })
}))

/** POST /api/reguser —— 注册 / 后台添加用户 */
router.post('/reguser', wrap(async (req, res) => {
  const body = req.body || {}
  const username = (body.username || '').trim()
  const password = String(body.password ?? '')
  if (!username || !password) return fail(res, '账号和密码不能为空')

  const exists = await queryOne('SELECT id FROM users WHERE username = ?', [username])
  if (exists) return fail(res, '该账号已存在', 400)

  const hashed = await bcrypt.hash(password, 10)
  const result = await exec(
    'INSERT INTO users (username, password, nickname, email, mg_state, user_role) VALUES (?, ?, ?, ?, 1, ?)',
    [username, hashed, body.nickname || username, body.email || null, Number(body.user_role ?? 2)]
  )

  return ok(res, { id: result.insertId, message: '注册成功' })
}))

module.exports = router