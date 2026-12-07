/**
 * 本地重置某个账号的密码（并顺带启用该账号）。
 * 用法：node scripts/reset-password.js <用户名> <新密码>
 * 例：  node scripts/reset-password.js admin1 123456
 */
const bcrypt = require('bcryptjs')
const { queryOne, exec } = require('../src/db')

async function main() {
  const [username, password] = process.argv.slice(2)
  if (!username || !password) {
    console.error('用法: node scripts/reset-password.js <用户名> <新密码>')
    process.exit(1)
  }

  const user = await queryOne('SELECT id, username, mg_state FROM users WHERE username = ?', [username])
  if (!user) {
    console.error(`用户不存在: ${username}`)
    process.exit(1)
  }

  const hash = await bcrypt.hash(password, 10)
  await exec('UPDATE users SET password = ?, mg_state = 1 WHERE id = ?', [hash, user.id])
  console.log(`已重置密码并启用账号: ${user.username} (id=${user.id})`)
  process.exit(0)
}

main().catch(e => {
  console.error('重置失败:', e.message)
  process.exit(1)
})