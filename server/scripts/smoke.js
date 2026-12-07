/**
 * 全量接口冒烟测试。
 * 用法：node scripts/smoke.js
 * 依赖：本地 MySQL 已导入数据，服务已在 3000 端口运行，
 *       且 .env 里 CAPTCHA_DEBUG=true（否则拿不到验证码答案，登录步骤会失败）。
 */
const BASE = process.env.SMOKE_BASE || 'http://127.0.0.1:3000'
const startedAt = Date.now() - 1000

const results = []
let token = ''

const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
)

function log(ok, name, detail = '') {
  results.push({ ok, name, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -> ' + detail : ''}`)
}

async function req(method, path, { body, form, auth = true, raw } = {}) {
  const headers = {}
  if (auth && token) headers.Authorization = token
  let payload
  if (raw) {
    payload = raw.body
    Object.assign(headers, raw.headers)
  } else if (form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded'
    payload = new URLSearchParams(form).toString()
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  const res = await fetch(BASE + path, { method, headers, body: payload })
  const text = await res.text()
  let json
  try {
    json = JSON.parse(text)
  } catch (e) {
    json = { _raw: text.slice(0, 200) }
  }
  return { http: res.status, json }
}

function expect(name, cond, extra = '') {
  log(!!cond, name, cond ? extra : extra || '断言失败')
}

async function run() {
  // 记录各表基线，跑完把新增的测试数据删掉（测试只会追加，不会改已有行）
  const db = require('../src/db')
  const baseline = {}
  for (const t of ['articles', 'categories', 'comments', 'users', 'image_library', 'scenery_photos', 'uploaded_files', 'tetris_scores']) {
    const row = await db.queryOne(`SELECT COALESCE(MAX(id), 0) m FROM ${t}`)
    baseline[t] = row.m
  }

  // ---------- 基础 ----------
  {
    const r = await req('GET', '/health', { auth: false })
    expect('GET /health', r.http === 200 && r.json.db === 'connected', JSON.stringify(r.json))
  }

  // ---------- 认证 ----------
  let captchaText = ''
  {
    const r = await req('GET', '/api/captcha', { auth: false })
    captchaText = r.json.captchaText
    expect('GET /api/captcha', r.http === 200 && typeof r.json.captcha === 'string' && r.json.captcha.length > 100,
      `base64 长度 ${String(r.json.captcha || '').length}`)
  }

  // 造一个临时账号：先注册（bcrypt），再手动把密码改成明文，用于回归「明文登录后自动升级」
  const tmpName = 'smoke_' + Date.now()
  {
    const r = await req('POST', '/api/reguser', { auth: false, body: { username: tmpName, password: '123456' } })
    expect('POST /api/reguser', r.json.status === 200, r.json.message)
  }
  {
    const db = require('../src/db')
    await db.exec('UPDATE users SET password = ?, mg_state = 1 WHERE username = ?', ['plain123', tmpName])
    const row = await db.queryOne('SELECT password FROM users WHERE username = ?', [tmpName])
    expect('明文密码写入（模拟老数据）', row.password === 'plain123', row.password)
  }
  {
    const r = await req('GET', '/api/captcha', { auth: false })
    const login = await req('POST', '/api/login', {
      auth: false,
      form: { username: tmpName, password: 'plain123', captcha: r.json.captchaText }
    })
    token = login.json.token || ''
    expect('POST /api/login（明文账号 + 验证码）', login.json.status === 200 && !!token,
      login.json.status === 200 ? `role=${login.json.role}` : login.json.message)
    const pic = login.json.data || {}
    expect('登录响应含 userImg/userNickname/useName',
      'userImg' in pic && 'userNickname' in pic && 'useName' in pic, JSON.stringify(pic))
  }
  {
    const db = require('../src/db')
    const row = await db.queryOne('SELECT password FROM users WHERE username = ?', [tmpName])
    expect('明文密码自动升级为 bcrypt', /^\$2[aby]\$/.test(row.password || ''), (row.password || '').slice(0, 12) + '...')
    const cap = await req('GET', '/api/captcha', { auth: false })
    const again = await req('POST', '/api/login', {
      auth: false,
      form: { username: tmpName, password: 'plain123', captcha: cap.json.captchaText }
    })
    expect('升级后仍可登录（bcrypt 校验）', again.json.status === 200, again.json.message)
  }
  {
    const r = await req('POST', '/api/login', {
      auth: false,
      form: { username: tmpName, password: 'wrong-pwd', captcha: 'xxxx' }
    })
    expect('错误密码被拒绝', r.json.status !== 200, r.json.message)
  }

  // ---------- 文章 ----------
  let firstArticleId = 0
  {
    const r = await req('GET', '/article/articles')
    firstArticleId = r.json.articles && r.json.articles[0] && r.json.articles[0].id
    expect('GET /article/articles', r.http === 200 && Array.isArray(r.json.articles) && r.json.articles.length > 0,
      `${r.json.articles ? r.json.articles.length : 0} 篇`)
  }
  {
    const r = await req('POST', '/article/visible', { body: { category: 1 } })
    expect('POST /article/visible', r.http === 200 && Array.isArray(r.json.articles), `${r.json.articles ? r.json.articles.length : 0} 篇`)
  }
  {
    const r = await req('POST', '/article/searchArticles', { body: { query: 'a' } })
    expect('POST /article/searchArticles', r.http === 200 && Array.isArray(r.json.articles), `${r.json.articles ? r.json.articles.length : 0} 篇`)
  }
  {
    const r = await req('GET', '/article/newArticles')
    expect('GET /article/newArticles', r.http === 200 && r.json.articles.length <= 3, `${r.json.articles ? r.json.articles.length : 0} 篇`)
  }
  {
    const r = await req('GET', '/article/newArticlesTwo')
    expect('GET /article/newArticlesTwo', r.http === 200 && r.json.articles.length <= 2, `${r.json.articles ? r.json.articles.length : 0} 篇`)
  }
  {
    const r = await req('POST', '/article/articlesID', { body: { id: firstArticleId } })
    expect('POST /article/articlesID', r.http === 200 && !!r.json.article && typeof r.json.article.content === 'string',
      `id=${firstArticleId}`)
  }
  {
    const r = await req('GET', '/article/categories_List')
    expect('GET /article/categories_List', r.http === 200 && Array.isArray(r.json.categories), `${r.json.categories ? r.json.categories.length : 0} 个分类`)
  }
  {
    const r = await req('GET', '/article/categorycount')
    expect('GET /article/categorycount', r.http === 200 && Array.isArray(r.json.categories), `${r.json.categories ? r.json.categories.length : 0} 项`)
  }
  let newArticleId = 0
  {
    const r = await req('POST', '/article/articles', { body: { title: '冒烟测试文章', Introduction: 'smoke', content: '<p>hello</p>', category: 1 } })
    newArticleId = r.json.id
    expect('POST /article/articles（发文）', r.json.status === 200 && !!newArticleId, `id=${newArticleId}`)
  }
  {
    const r = await req('POST', '/article/updateArt', { body: { id: newArticleId, title: '冒烟测试文章（已改）' } })
    expect('POST /article/updateArt', r.json.status === 200, r.json.message)
  }
  {
    const r = await req('POST', '/article/Updstatus', { body: { articleId: newArticleId, status: 0 } })
    expect('POST /article/Updstatus', r.json.status === 200, r.json.message)
  }
  {
    const fd = new FormData()
    fd.append('image', new Blob([PNG_1PX], { type: 'image/png' }), 'smoke.png')
    const r = await req('POST', '/article/upload', { raw: { body: fd, headers: {} } })
    expect('POST /article/upload（封面）', r.http === 200 && !!r.json.filePath, r.json.filePath || r.json.message)
  }
  {
    const fd = new FormData()
    fd.append('image', new Blob([PNG_1PX], { type: 'image/png' }), 'smoke-content.png')
    const r = await req('POST', '/article/contentupload', { raw: { body: fd, headers: {} } })
    expect('POST /article/contentupload（正文图）', r.http === 200 && !!r.json.fileContentPath, r.json.filePath || r.json.message)
  }
  {
    const r = await req('GET', '/article/getImages')
    expect('GET /article/getImages', r.http === 200 && Array.isArray(r.json.images), `${r.json.images ? r.json.images.length : 0} 张`)
  }
  {
    const r = await req('POST', '/article/categories', { body: { name: '冒烟分类', image_path: '/uploads/articleImages/x.png' } })
    expect('POST /article/categories', r.json.status === 200, r.json.message)
  }

  // ---------- 评论 / 点赞 ----------
  {
    const r = await req('POST', '/comment/comment', { form: { content: '冒烟测试留言', username: 'smoke' } })
    expect('POST /comment/comment', r.json.status === 200, r.json.message)
  }
  let commentId = 0
  {
    const r = await req('GET', '/comment/comments')
    commentId = r.json.comments && r.json.comments[0] && r.json.comments[0].id
    expect('GET /comment/comments', r.http === 200 && Array.isArray(r.json.comments) && r.json.comments.length > 0,
      `${r.json.comments ? r.json.comments.length : 0} 条`)
  }
  {
    const r = await req('POST', '/comment/getMoreComments', { body: { offset: 0 } })
    expect('POST /comment/getMoreComments', r.http === 200 && r.json.comments.length <= 5, `${r.json.comments ? r.json.comments.length : 0} 条`)
  }
  {
    const r = await req('POST', '/comment//Updstatus', { body: { commentId, status: 1 } })
    expect('POST /comment//Updstatus（双斜杠路径）', r.json.status === 200, r.json.message)
  }
  {
    const r = await req('GET', '/likes/likeCounts')
    const before = r.json.counts
    const w = await req('POST', '/likes/like', { body: {} })
    expect('POST /likes/like + GET /likes/likeCounts', w.json.status === 200 && w.json.counts === before + 1,
      `${before} -> ${w.json.counts}`)
  }

  // ---------- 用户 ----------
  {
    const r = await req('GET', '/my/userinfo?pagenum=1&pagesize=4')
    expect('GET /my/userinfo（分页）', r.json.status === 200 && Array.isArray(r.json.data.users) && typeof r.json.data.total === 'number',
      `total=${r.json.data && r.json.data.total}`)
  }
  {
    const r = await req('GET', '/my/userinfo?pagesize=-1')
    expect('GET /my/userinfo?pagesize=-1（全部）', r.json.status === 200 && r.json.data.users.length === r.json.data.total,
      `${r.json.data && r.json.data.users.length} 条`)
  }
  let newUserId = 0
  {
    const r = await req('POST', '/my/userinfo', { form: { username: 'smoke_tmp_' + Date.now(), password: 'abc123', nickname: '冒烟' } })
    newUserId = r.json.id
    expect('POST /my/userinfo（新增用户）', r.json.status === 200, `id=${newUserId}`)
  }
  {
    const r = await req('POST', '/my/updatepwd', { body: { id: newUserId, password: 'newpwd123' } })
    expect('POST /my/updatepwd', r.json.status === 200, r.json.message)
  }
  {
    const r = await req('POST', '/my/userUpdstatus', { body: { id: newUserId, mg_state: 0 } })
    expect('POST /my/userUpdstatus', r.json.status === 200, r.json.message)
  }
  {
    const r = await req('POST', '/my/userinfoSearch', { body: { searchQuery: 'admin' } })
    expect('POST /my/userinfoSearch', r.json.status === 200 && Array.isArray(r.json.data.users), `${r.json.data && r.json.data.users.length} 条`)
  }
  {
    const fd = new FormData()
    fd.append('image', new Blob([PNG_1PX], { type: 'image/png' }), 'avatar.png')
    const r = await req('POST', '/my/upload', { raw: { body: fd, headers: {} } })
    expect('POST /my/upload（头像文件）', r.http === 200 && !!r.json.filePath, r.json.filePath || r.json.message)
    if (r.json.filePath) {
      const a = await req('POST', '/my/update/avatar', { body: { Userimage: r.json.filePath } })
      expect('POST /my/update/avatar', a.json.status === 200, a.json.message)
    }
  }
  {
    const r = await req('GET', '/my/getImages')
    expect('GET /my/getImages', r.http === 200 && Array.isArray(r.json.images), `${r.json.images ? r.json.images.length : 0} 张`)
  }

  // ---------- 首页风景 ----------
  {
    const fd = new FormData()
    fd.append('image', new Blob([PNG_1PX], { type: 'image/png' }), 'scenery.png')
    const r = await req('POST', '/homePage/upload', { raw: { body: fd, headers: {} } })
    expect('POST /homePage/upload', r.http === 200 && !!r.json.filePath, r.json.filePath || r.json.message)
  }
  let sceneryId = 0
  {
    const r = await req('GET', '/homePage/getAlllandscapeImages')
    sceneryId = r.json.images && r.json.images[0] && r.json.images[0].id
    expect('GET /homePage/getAlllandscapeImages', r.http === 200 && Array.isArray(r.json.images), `${r.json.images ? r.json.images.length : 0} 张`)
  }
  {
    const r = await req('GET', '/homePage/getlandscapeImages')
    expect('GET /homePage/getlandscapeImages', r.http === 200 && Array.isArray(r.json.images), `${r.json.images ? r.json.images.length : 0} 张`)
  }
  {
    const r = await req('POST', '/homePage/Updstatus', { body: { id: sceneryId, status: 1 } })
    expect('POST /homePage/Updstatus', r.json.status === 200, r.json.message)
  }

  // ---------- 大文件分片 ----------
  {
    const hash = 'smoke' + Date.now()
    const partA = Buffer.alloc(2048, 1)
    const partB = Buffer.alloc(1024, 2)

    const check0 = await req('GET', `/bigFile/check?fileHash=${hash}&ext=.bin`)
    expect('GET /bigFile/check（首次）', check0.http === 200 && check0.json.shouldUpload === true,
      `existed=${JSON.stringify(check0.json.existedChunks)}`)

    for (const [i, buf] of [partA, partB].entries()) {
      const fd = new FormData()
      fd.append('index', String(i))
      fd.append('hash', hash)
      fd.append('file', new Blob([buf]), `chunk${i}`)
      const r = await req('POST', '/bigFile/upload', { raw: { body: fd, headers: {} } })
      if (r.http !== 200) expect('POST /bigFile/upload', false, r.json.message)
    }
    const check1 = await req('GET', `/bigFile/check?fileHash=${hash}&ext=.bin`)
    expect('GET /bigFile/check（续传识别）', check1.json.existedChunks.length === 2, `existed=${JSON.stringify(check1.json.existedChunks)}`)

    const merge = await req('POST', '/bigFile/merge', { body: { filename: 'smoke.bin', fileHash: hash } })
    expect('POST /bigFile/merge', merge.json.status === 200 && !!merge.json.filePath, merge.json.filePath || merge.json.message)

    const list = await req('GET', '/bigFile/files')
    expect('GET /bigFile/files', list.http === 200 && Array.isArray(list.json.data), `${list.json.data ? list.json.data.length : 0} 个文件`)

    if (merge.json.id) {
      const s = await req('POST', '/bigFile/files/status', { body: { id: merge.json.id, status: 0 } })
      expect('POST /bigFile/files/status（软删）', s.json.status === 200, s.json.message)
      const d = await req('DELETE', `/bigFile/files/${merge.json.id}`)
      expect('DELETE /bigFile/files/:id（硬删）', d.json.status === 200, d.json.message)
    }
  }

  // ---------- 游戏 ----------
  {
    const r = await req('GET', '/game/gamesList')
    expect('GET /game/gamesList', r.http === 200 && Array.isArray(r.json.games), `${r.json.games ? r.json.games.length : 0} 个`)
  }
  {
    const r = await req('GET', '/game/getGameImages')
    expect('GET /game/getGameImages', r.http === 200 && Array.isArray(r.json.images), `${r.json.images ? r.json.images.length : 0} 张`)
  }
  {
    const fd = new FormData()
    fd.append('image', new Blob([PNG_1PX], { type: 'image/png' }), 'cover.png')
    const r = await req('POST', '/game/upload', { raw: { body: fd, headers: {} } })
    expect('POST /game/upload', r.http === 200 && !!r.json.filePath, r.json.filePath || r.json.message)
  }
  {
    const w = await req('POST', '/game/TetrisGame', { body: { score: 1234, level: 3 } })
    const r = await req('GET', '/game/TetrisGame')
    expect('GET/POST /game/TetrisGame', w.json.status === 200 && r.http === 200 && Array.isArray(r.json.scores),
      `写入 id=${w.json.id}, 榜单 ${r.json.scores ? r.json.scores.length : 0} 条`)
  }

  // ---------- 杂项 ----------
  {
    const r = await req('GET', '/aphorism/aphorisms')
    expect('GET /aphorism/aphorisms', r.http === 200 && typeof r.json.aphorism === 'string' && r.json.aphorism.length > 0,
      r.json.aphorism && r.json.aphorism.slice(0, 24))
  }
  {
    const r = await req('GET', '/adminPage/dataSummary')
    const d = r.json
    expect('GET /adminPage/dataSummary',
      r.http === 200 && ['artLength', 'gameLength', 'commentLength', 'userLength'].every(k => typeof d[k] === 'number'),
      `文章 ${d.artLength} / 游戏 ${d.gameLength} / 评论 ${d.commentLength} / 用户 ${d.userLength}`)
  }
  {
    const r = await req('POST', '/blockly/generateCode', { body: { code: 'console.log(1)' } })
    expect('POST /blockly/generateCode', r.http === 200 && typeof r.json.codex2 === 'string', r.json.codex2)
  }

  // ---------- 清理测试数据 ----------
  {
    try {
      for (const t of Object.keys(baseline)) {
        await db.exec(`DELETE FROM ${t} WHERE id > ?`, [baseline[t]])
      }
      // 清理测试上传到磁盘的图片
      const fs = require('fs')
      const path = require('path')
      const roots = ['articleImages', 'contentImages', 'userImages', 'sceneryImages', 'gameImages'].map(d =>
        path.join(__dirname, '..', 'uploads', d))
      for (const dir of roots) {
        for (const f of fs.readdirSync(dir)) {
          if (fs.statSync(path.join(dir, f)).mtimeMs > startedAt) fs.unlinkSync(path.join(dir, f))
        }
      }
      console.log('已清理本次冒烟产生的测试数据与上传文件')
    } catch (e) {
      console.log('清理测试数据失败（不影响结论）:', e.message)
    }
  }

  // ---------- 汇总 ----------
  const pass = results.filter(r => r.ok).length
  const fail = results.length - pass
  console.log('\n================ 汇总 ================')
  console.log(`通过 ${pass} / 失败 ${fail} / 合计 ${results.length}`)
  if (fail) {
    console.log('失败项：')
    results.filter(r => !r.ok).forEach(r => console.log(' -', r.name, r.detail))
    process.exitCode = 1
  }

  // 脚本内用了 mysql2 连接池，不主动退出会一直挂着
  const { pool } = require('../src/db')
  if (pool && pool.end) await pool.end()
  process.exit(process.exitCode || 0)
}

run().catch(e => {
  console.error('冒烟脚本异常:', e)
  process.exitCode = 1
})