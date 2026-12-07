# SPURA-BLOG

个人博客：Vue 2 + Element UI 前端，Express + MySQL 8 后端（`server/` 目录）。后端共 50 个路由，覆盖前端全部调用点。

原先后端跑在已下线的云主机上（`47.121.187.247:5555`），站点因此打不开。现在后端在本仓库内重写，接口路径与前端调用完全对齐，本地一条命令即可整站跑起来。

## 目录结构

```
SPURA-BLOG/
├─ src/                # 前端源码（Vue 2）
├─ public/
├─ server/             # 后端服务（Express + MySQL）
│  ├─ src/             # 路由、中间件、数据库连接
│  ├─ sql/             # 增量迁移脚本
│  ├─ scripts/         # 冒烟测试、重置密码
│  └─ uploads/         # 运行时上传目录（不入库）
├─ deploy/             # 线上部署资料（数据库备份、nginx、mysql 配置）
└─ vue.config.js
```

## 环境要求

- Node.js 18+（当前验证版本 v22.23.2）
- MySQL 8.x（本地验证 8.0.43 免安装版，端口 **3307**，免密码 root）

## 一、准备数据库

以下以 Windows 免安装版为例，已配置好的机器可跳过。

1. 解压 MySQL 到 `F:\BLOG\mysql`，新建 `my.ini`（端口、字符集、数据目录）：

```ini
[mysqld]
port=3307
basedir=F:/BLOG/mysql
datadir=F:/BLOG/mysql/data
character-set-server=utf8mb4
collation-server=utf8mb4_general_ci
default_authentication_plugin=mysql_native_password
skip-log-bin
[client]
port=3307
default-character-set=utf8mb4
```

2. 初始化并启动：

```
F:\BLOG\mysql\bin\mysqld.exe --defaults-file=F:\BLOG\mysql\my.ini --initialize-insecure
F:\BLOG\mysql\bin\mysqld.exe --defaults-file=F:\BLOG\mysql\my.ini
```

3. 建库并导入备份（`deploy/sql/SPURA_BLOG.sql` 是线上导出的原始数据，14 张表）：

```
mysql -h 127.0.0.1 -P 3307 -u root -e "CREATE DATABASE my_db_01 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
mysql -h 127.0.0.1 -P 3307 -u root --default-character-set=utf8mb4 my_db_01 < deploy\sql\SPURA_BLOG.sql
```

4. 执行增量迁移（备份里没有 `uploaded_files.status`，软删除功能需要它）：

```
mysql -h 127.0.0.1 -P 3307 -u root my_db_01 < server\sql\001_add_uploaded_files_status.sql
```

## 二、启动后端

```
cd server
npm install
copy .env.example .env     # 按需改端口/数据库账号
npm start                  # http://127.0.0.1:3000
```

健康检查：`GET http://127.0.0.1:3000/health`，返回 `{"status":200,"db":"connected"}` 即数据库连通。

主要环境变量（`server/.env`）：

| 变量 | 说明 |
| --- | --- |
| `PORT` | 服务端口，默认 3000 |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | 数据库连接 |
| `JWT_SECRET` | 签发 token 的密钥，上线务必更换 |
| `JWT_EXPIRES` | token 有效期，默认 7d |
| `CORS_ORIGIN` | 允许的前端来源，逗号分隔，留空表示全放行 |
| `CAPTCHA_DEBUG` | `true` 时验证码接口额外返回 `captchaText`，**仅供本地自动化测试**，线上必须关闭 |

## 三、启动前端

懒人版：双击仓库根目录的 **`start-local.cmd`**，会依次检查 MySQL(3307) / 后端(3000) / 前端(8080)，缺哪个起哪个，最后自动打开浏览器。已经在跑的服务不会重复启动。

手动版：

```
npm install
npm run serve      # http://localhost:8080
```

前端默认请求 `http://127.0.0.1:3000`（`.env.development` 里的 `VUE_APP_API_BASE`）。接口地址只在这一个变量里配置，不再硬编码：

- `src/utils/request.js` —— axios 的 baseURL
- `src/store/index.js` —— 图片域名 `ImageUrl`
- `vue.config.js` —— devServer 代理目标
- `UserList.vue` —— 导出组件用的图片根地址

## 四、登录账号

数据库里的 `users` 密码是明文（老数据）与 bcrypt 混存的。服务端两者都认，**明文账号登录成功后会自动改写为 bcrypt**，无需手工迁移。

备份里的三个明文账号（`ads`、`admin`、`spura`）原本都是禁用状态（`mg_state=0`）。本地已把 `spura` 启用，可直接用：

- 账号 `spura` / 密码 `spura111`

忘了密码或想换账号时：

```
cd server
npm run reset-password -- admin1 新密码
```

该脚本会把密码写成 bcrypt 并同时把该账号置为启用。

## 五、接口概览

统一约定：业务成功/失败都返回 HTTP 200，用响应体的 `status` 字段区分（`200` 成功）；只有未登录/登录过期返回 HTTP 401，前端 axios 拦截器据此跳回登录页。

| 前缀 | 内容 |
| --- | --- |
| `/api` | 图形验证码（PNG base64）、登录、注册 |
| `/article` | 文章列表/详情/搜索/发布/改状态、分类、分类统计、封面与正文图上传 |
| `/comment` | 留言发布、列表、分页加载、审核状态；`/likes` 点赞计数 |
| `/my` | 用户列表/新增/改密码/启停用、头像图库与上传 |
| `/homePage` | 首页风景图上传、列表、状态 |
| `/bigFile` | 大文件分片校验、上传、合并、文件列表、软删/硬删 |
| `/game` | 游戏列表、封面图库、俄罗斯方块排行榜 |
| `/aphorism` `/adminPage` `/blockly` | 名言、后台数据看板、Blockly 代码生成兜底 |

静态资源挂在 `/uploads` 下，上传文件按业务分子目录（articleImages、contentImages、userImages、sceneryImages、gameImages、files）。

## 六、冒烟测试

后端跑起来之后：

```
cd server
npm run smoke
```

覆盖 55 项断言：登录与明文密码升级、文章增查改、分类统计、评论、点赞、用户管理、头像、风景图、大文件分片合并与删除、游戏榜单、看板统计等。脚本会记录各表基线，结束后删除本次产生的测试数据和上传文件。

## 七、构建与部署

```
npm run build          # 产物在 dist/，已开启 gzip 预压缩（>10KB 的文件生成 .gz）
```

线上需要的三件事：

1. `dist/` 交给 nginx，`deploy/server-config/nginx.conf.txt` 是原服务器配置（`/www/wwwroot/SPURABLOG/dist`，含 history 模式回退与 `/api` 反代）。
2. 后端用 pm2 之类常驻：`pm2 start server/src/app.js --name spura-blog-api`。
3. 前端构建时若后端不同源，需要设置 `VUE_APP_API_BASE`：

```
set VUE_APP_API_BASE=https://api.example.com
npm run build
```

## 已知事项

- `CAPTCHA_DEBUG=true` 只在本机 `.env` 里开着，部署前请改为 `false` 或删除该行。
- 验证码答案存在服务进程内存里（TTL 5 分钟，匹配后失效），重启即全部失效；多实例部署需要换 Redis。
- `captcha_images` 表是历史遗留的图片库，当前验证码仍会写一条记录，不影响功能。
- 密码字段历史遗留为 varchar，若扩容 bcrypt 之外更长的哈希需先改列宽。