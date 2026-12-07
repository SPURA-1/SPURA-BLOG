<template>
  <!-- 登录注册页面 -->
  <div class="login-register-container">
    <div class="bg-grid"></div>
    <div class="bg-glow"></div>

    <div class="login-card">
      <!-- 左侧品牌区 -->
      <aside class="brand">
        <div class="brand__top">
          <span class="hud-label">SPURA // CONTROL</span>
          <h1 class="brand__title">管理系统</h1>
          <p class="brand__desc">
            文章、留言、图库与游戏模块的统一控制台。<br>
            请使用管理员账号接入。
          </p>
        </div>
        <ul class="brand__meta">
          <li><span>NODE</span><b>SH-01</b></li>
          <li><span>STACK</span><b>VUE2 / EXPRESS</b></li>
          <li><span>AUTH</span><b>JWT</b></li>
        </ul>
        <p class="brand__foot">© 2026 SPURA BLOG</p>
      </aside>

      <!-- 右侧表单区 -->
      <section class="panel">
        <div class="panel__head">
          <span class="panel__idx">{{ login_show ? 'LOGIN' : 'REGISTER' }}</span>
          <span class="panel__title">{{ login_show ? '登录' : '注册新账号' }}</span>
          <span class="panel__line"></span>
        </div>

        <transition name="el-fade-in">
          <el-form
            v-show="login_show"
            :model="loginForm"
            status-icon
            :rules="Rules"
            ref="loginForm"
            label-position="top"
            class="demo-ruleForm"
            @keyup.enter.native="loginHeadler"
          >
            <el-form-item label="账号" prop="username">
              <el-input
                ref="inputUsername"
                type="text"
                v-model="loginForm.username"
                autocomplete="off"
                placeholder="请输入用户名"
                clearable
              ></el-input>
            </el-form-item>

            <el-form-item label="密码" prop="Password">
              <el-input
                type="password"
                v-model="loginForm.Password"
                autocomplete="off"
                placeholder="请输入密码"
                show-password
              ></el-input>
            </el-form-item>

            <el-form-item label="验证码" prop="Captcha">
              <div class="captcha-row">
                <el-input
                  type="text"
                  v-model="loginForm.Captcha"
                  autocomplete="off"
                  placeholder="请输入验证码"
                ></el-input>
                <img
                  class="captcha-img"
                  :src="captchaImg"
                  @click="refreshCaptcha"
                  title="点击刷新"
                >
              </div>
            </el-form-item>

            <button class="submit-btn" type="button" @click="loginHeadler">登 录</button>

            <p class="switch-line">
              还没有账号？
              <a @click="toRegister(), play()">去注册</a>
            </p>
          </el-form>
        </transition>

        <transition name="el-fade-in">
          <el-form
            v-show="!login_show"
            :model="registerForm"
            status-icon
            :rules="Rules"
            ref="registerForm"
            label-position="top"
            class="demo-ruleForm2"
            @keyup.enter.native="handleThrottledStatusChange"
          >
            <el-form-item label="账号" prop="name">
              <el-input
                ref="inputName"
                type="text"
                v-model="registerForm.name"
                autocomplete="off"
                placeholder="1-10 位字母或数字"
                clearable
              ></el-input>
            </el-form-item>

            <el-form-item label="密码" prop="password">
              <el-input
                ref="registerPass"
                type="password"
                v-model="registerForm.password"
                autocomplete="off"
                placeholder="6-15 位非空字符"
                show-password
              ></el-input>
            </el-form-item>

            <el-form-item label="确认密码" prop="checkPass">
              <el-input
                type="password"
                v-model="registerForm.checkPass"
                autocomplete="off"
                placeholder="请再次输入密码"
                show-password
              ></el-input>
            </el-form-item>

            <button class="submit-btn" type="button" @click="handleThrottledStatusChange">注 册</button>

            <p class="switch-line">
              已有账号？
              <a @click="toLogin(), play()">去登录</a>
            </p>
          </el-form>
        </transition>
      </section>
    </div>
  </div>
</template>

<script>
import { UserLogin, UserReg, UserCaptcha } from '@/api/LoginMa.api';
export default {
  name: "LoginAndRegisterView",
  data() {
    return {
      captchaImg: '',
      left_show: true,
      right_show: false,
      login_show: true,
      isMove: false,
      isBack: false,
      isNew: false,
      timer1: null,
      timer2: null,
      timer3: null,
      movable: true,
      nowLeft: 50,
      registerForm: {
        name: "",
        password: "",
        checkPass: "",
      },
      loginForm: {
        username: "",
        Password: "",
        Captcha: "",
      },

      Rules: {
        Password: [
          { required: true, message: "请输入密码", trigger: "blur" },
          {
            pattern: /^\S{6,15}$/,
            message: "密码必须是6-15的非空字符",
            trigger: "blur",
          },
        ],
        username: [
          { required: true, message: "请输入用户名", trigger: "blur" },
          {
            pattern: /^[a-zA-Z0-9]{1,10}$/,
            message: "用户名必须是1-10的字母数字",
            trigger: "blur",
          },
        ],
        password: [
          { required: true, message: "请输入密码", trigger: "blur" },
          {
            pattern: /^\S{6,15}$/,
            message: "密码必须是6-15的非空字符",
            trigger: "blur",
          },
        ],
        checkPass: [
          { required: true, message: "请输入确认密码", trigger: "blur" },
          {
            pattern: /^\S{6,15}$/,
            message: "密码必须是6-15的非空字符",
            trigger: "blur",
          },
          { validator: this.samePwd, trigger: "blur" },
        ],
      },
      lastUpdateTimestamp: 0,
      throttleInterval: 2000,
    };
  },
  mounted() {
    if (this.$refs.inputUsername) this.$refs.inputUsername.focus();
  },
  created() {
    this.refreshCaptcha()
  },
  methods: {
    refreshCaptcha() {
      UserCaptcha()
        .then(res => {
          if (res.status === 200) {
            const base64Image = res.data.captcha
            this.captchaImg = 'data:image/png;base64,' + base64Image
          }
        })
        .catch(err => {
          console.log(err, 'AXIOS');
        })
    },
    samePwd(rule, value, callback) {
      if (value === '') {
        callback(new Error('请再次输入密码'));
      } else if (value !== this.registerForm.password) {
        callback(new Error('两次密码不一致!'));
      } else {
        callback();
      }
    },
    toRegister() {
      if (this.movable) {
        this.timer1 = setTimeout(() => {
          this.left_show = false;
          clearTimeout(this.timer1);
          this.timer1 = null;
          this.movable = true;
          this.isNew = true;
          if (this.$refs.inputName) this.$refs.inputName.focus();
          this.reset();
        }, 700);
        this.timer2 = setTimeout(() => {
          this.right_show = true;
          clearTimeout(this.timer2);
          this.timer2 = null;
        }, 240);
        this.timer3 = setTimeout(() => {
          this.login_show = false;
          this.loginForm.username = "";
          this.loginForm.Password = "";
          this.loginForm.Captcha = "";
          clearTimeout(this.timer3);
          this.timer3 = null;
        }, 350);
      }
    },
    toLogin() {
      if (this.movable) {
        this.isNew = false;
        this.timer1 = setTimeout(() => {
          this.right_show = false;
          clearTimeout(this.timer1);
          this.timer1 = null;
          this.movable = true;
          if (this.$refs.inputUsername) this.$refs.inputUsername.focus();
          this.reset();
        }, 700);
        this.timer2 = setTimeout(() => {
          this.left_show = true;
          clearTimeout(this.timer2);
          this.timer2 = null;
        }, 240);
        this.timer3 = setTimeout(() => {
          this.login_show = true;
          this.registerForm.name = "";
          this.registerForm.password = "";
          this.registerForm.checkPass = "";
          clearTimeout(this.timer3);
          this.timer3 = null;
        }, 350);
      }
    },
    play() {
      if (this.movable) {
        this.movable = false;
      }
    },
    reset() {
      this.isMove = false;
      this.isBack = false;
      this.nowLeft = 50;
    },
    loginHeadler() {
      const Uid = this.loginForm.username
      const Pid = this.loginForm.Password
      const Cid = this.loginForm.Captcha
      const params = new URLSearchParams();
      params.append('username', Uid);
      params.append('password', Pid);
      params.append('captcha', Cid);
      UserLogin(params)
        .then((res) => {
          if (res.data.status === 200) {
            sessionStorage.setItem('token', res.data.token);
            this.$message.success('登录成功！')
            this.$store.commit('updateToken', res.data.token)
            this.$store.commit('login', res.data.role)
            this.$store.commit('loginMsg', res.data.data)
            this.$router.push({ path: '/Admin-Main' });
          } else {
            this.$message.error(res.data.message);
            this.refreshCaptcha();
          }
        })
        .catch((error) => {
          console.log(error);
          this.$message.error('登录失败，请稍后重试');
          this.refreshCaptcha();
        });
    },
    handleThrottledStatusChange() {
      const currentTime = Date.now();
      if (currentTime - this.lastUpdateTimestamp >= this.throttleInterval) {
        this.wecomeNewUser();
        this.lastUpdateTimestamp = currentTime;
      }
    },
    wecomeNewUser() {
      this.$refs.registerForm.validate(valid => {
        if (valid) {
          const addUserform = {
            username: this.registerForm.name,
            password: this.registerForm.password
          }
          UserReg(addUserform)
            .then(res => {
              if (res.status === 200) {
                this.$message.success('新用户创建成功!')
                this.toLogin()
              } else {
                this.$message.error('新用户创建失败!')
              }
            })
            .catch(err => {
              console.log(err, 'AXIOS报错');
              this.$message.error('新用户创建失败!')
            })
        } else {
          this.$message.error('请检查表单项的输入！');
        }
      });
    },
  },
};
</script>

<style lang="less" scoped>
.login-register-container {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 60px 24px;
  overflow: hidden;
  background: radial-gradient(circle at 18% 12%, rgba(34, 211, 238, 0.14), transparent 46%),
    radial-gradient(circle at 82% 88%, rgba(168, 85, 247, 0.16), transparent 50%),
    #04060c;
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(34, 211, 238, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.07) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(circle at 50% 45%, #000 25%, transparent 78%);
  pointer-events: none;
}

.bg-glow {
  position: absolute;
  width: 620px;
  height: 620px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(34, 211, 238, 0.16), transparent 68%);
  filter: blur(30px);
  pointer-events: none;
}

.login-card {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 0.82fr 1fr;
  width: min(920px, 100%);
  background: rgba(7, 13, 24, 0.82);
  border: 1px solid rgba(34, 211, 238, 0.22);
  clip-path: polygon(18px 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%, 0 18px);
  box-shadow: 0 40px 120px -50px rgba(34, 211, 238, 0.6), 0 30px 60px -40px #000;
  backdrop-filter: blur(8px);
}

/* 左侧品牌 */
.brand {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 30px;
  padding: 44px 36px;
  background: linear-gradient(160deg, rgba(34, 211, 238, 0.1), rgba(168, 85, 247, 0.08) 62%, transparent);
  border-right: 1px solid rgba(34, 211, 238, 0.16);

  &__title {
    margin: 14px 0 12px;
    font-size: 34px;
    letter-spacing: 0.1em;
    color: #eefbff;
    text-shadow: 0 0 28px rgba(34, 211, 238, 0.45);
  }

  &__desc {
    margin: 0;
    font-size: 12.5px;
    line-height: 2;
    color: var(--text-mute);
  }

  &__meta {
    list-style: none;
    margin: 0;
    padding: 18px 0 0;
    border-top: 1px solid rgba(34, 211, 238, 0.14);

    li {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      padding: 5px 0;
      font-family: var(--font-mono);
      font-size: 10.5px;
      letter-spacing: 0.1em;
      color: var(--text-mute);

      b {
        color: #8fe6f7;
        font-weight: 500;
      }
    }
  }

  &__foot {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.12em;
    color: rgba(143, 161, 184, 0.55);
  }
}

/* 右侧表单 */
.panel {
  padding: 44px 40px;
}

.panel__head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
}

.panel__idx {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.18em;
  color: rgba(34, 211, 238, 0.6);
}

.panel__title {
  font-size: 16px;
  letter-spacing: 0.16em;
  color: #d8f4ff;
}

.panel__line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, rgba(34, 211, 238, 0.4), transparent);
}

.captcha-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.captcha-img {
  flex: none;
  width: 108px;
  height: 38px;
  object-fit: cover;
  cursor: pointer;
  border: 1px solid rgba(34, 211, 238, 0.25);
  background: #0b1524;
}

.submit-btn {
  width: 100%;
  margin-top: 6px;
  padding: 11px 0;
  font-family: var(--font-display);
  font-size: 14px;
  letter-spacing: 0.24em;
  color: #22d3ee;
  cursor: pointer;
  background: rgba(34, 211, 238, 0.1);
  border: 1px solid rgba(34, 211, 238, 0.45);
  transition: all 0.2s ease;

  &:hover {
    color: #04080f;
    background: #22d3ee;
    box-shadow: 0 0 30px -6px rgba(34, 211, 238, 0.9);
  }
}

.switch-line {
  margin: 16px 0 0;
  font-size: 12.5px;
  text-align: center;
  color: var(--text-mute);

  a {
    color: var(--cyan);
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }
}

/* Element 表单微调 */
::v-deep .el-form-item {
  margin-bottom: 18px;
}

::v-deep .el-form-item__label {
  padding-bottom: 4px !important;
  font-family: var(--font-mono);
  font-size: 11px !important;
  letter-spacing: 0.14em;
  color: var(--text-mute) !important;
  line-height: 1.6;
}

::v-deep .el-input__inner {
  height: 40px;
  line-height: 40px;
  color: var(--text);
  background: rgba(4, 10, 18, 0.85);
  border: 1px solid var(--line);
  border-radius: 0;

  &:focus {
    border-color: var(--cyan);
  }
}

::v-deep .el-form-item__error {
  padding-top: 4px;
  font-size: 11px;
  color: #f472b6;
}

@media (max-width: 860px) {
  .login-card {
    grid-template-columns: 1fr;
  }

  .brand {
    padding: 28px 24px 20px;
    border-right: 0;
    border-bottom: 1px solid rgba(34, 211, 238, 0.16);

    &__meta,
    &__foot {
      display: none;
    }

    &__title {
      font-size: 26px;
    }
  }

  .panel {
    padding: 26px 24px 32px;
  }
}

@media (max-width: 480px) {
  .login-register-container {
    padding: 32px 12px;
  }
}
</style>