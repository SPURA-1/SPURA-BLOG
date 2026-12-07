<template>
  <div class="login-phone-container">
    <div class="login-title">SPURA 博客后台</div>
    <div class="switch-tabs">
      <span
        :class="{ active: isLogin }"
        @click="isLogin = true"
      >登录</span>
      <span
        :class="{ active: !isLogin }"
        @click="isLogin = false"
      >注册</span>
    </div>
    <form
      v-if="isLogin"
      @submit.prevent="loginHandler"
      class="login-form"
    >
      <input
        v-model="loginForm.username"
        type="text"
        placeholder="请输入用户名"
        autocomplete="username"
        required
      />
      <input
        v-model="loginForm.Password"
        type="password"
        placeholder="请输入密码"
        autocomplete="current-password"
        required
      />
      <div class="captcha-row">
        <input
          v-model="loginForm.captcha"
          type="text"
          placeholder="验证码"
          maxlength="6"
          required
        />
        <img
          :src="captchaImg"
          alt="验证码"
          class="captcha-img"
          @click="refreshCaptcha"
        />
      </div>
      <button
        type="submit"
        :disabled="loading"
      >
        {{ loading ? '登录中...' : '登录' }}
      </button>
    </form>
    <form
      v-else
      @submit.prevent="registerHandler"
      class="login-form"
    >
      <input
        v-model="registerForm.name"
        type="text"
        placeholder="请输入账号"
        autocomplete="username"
        required
      />
      <input
        v-model="registerForm.password"
        type="password"
        placeholder="请输入密码"
        autocomplete="new-password"
        required
      />
      <input
        v-model="registerForm.checkPass"
        type="password"
        placeholder="请再次输入密码"
        autocomplete="new-password"
        required
      />
      <button
        type="submit"
        :disabled="loading"
      >
        {{ loading ? '注册中...' : '注册' }}
      </button>
    </form>
    <div
      class="login-tip"
      v-if="isLogin"
    >请使用账号登录</div>
    <div
      class="login-tip"
      v-else
    >请填写注册信息</div>
    <button
      class="home-btn"
      @click="$router.push('/')"
    >
      返回主页
    </button>
  </div>
</template>

<script>
import { UserLogin, UserReg, UserCaptcha } from '@/api/LoginMa.api';

export default {
  name: "LoginPhone",
  data() {
    return {
      isLogin: true,
      loading: false,
      captchaImg: "",
      loginForm: {
        username: "",
        Password: "",
        captcha: ""
      },
      registerForm: {
        name: "",
        password: "",
        checkPass: ""
      }
    };
  },
  created() {
    this.refreshCaptcha();
  },
  methods: {
    async refreshCaptcha() {
      try {
        const res = await UserCaptcha();
        if (res && res.data && res.data.captcha) {
          const base64Image = res.data.captcha
          this.captchaImg = 'data:image/png;base64,' + base64Image
        }
      } catch (e) {
        this.captchaImg = "";
      }
    },
    async loginHandler() {
      if (!this.loginForm.username || !this.loginForm.Password || !this.loginForm.captcha) {
        alert("请输入用户名、密码和验证码");
        return;
      }
      this.loading = true;
      const params = new URLSearchParams();
      params.append('username', this.loginForm.username);
      params.append('password', this.loginForm.Password);
      params.append('captcha', this.loginForm.captcha);
      try {
        const res = await UserLogin(params);
        this.loading = false;
        if (res.data && res.data.status === 200) {
          sessionStorage.setItem('token', res.data.token);
          this.$message && this.$message.success('登录成功！');
          this.$store && this.$store.commit('updateToken', res.data.token);
          this.$store && this.$store.commit('login', res.data.role);
          this.$store && this.$store.commit('loginMsg', res.data.data);
          this.$router.push({ path: '/Admin-Main' });
        } else {
          this.$message && this.$message.error(res.data.message || "用户名、密码或验证码错误");
          this.refreshCaptcha();
        }
      } catch (e) {
        this.loading = false;
        alert("登录失败，请重试");
        this.refreshCaptcha();
      }
    },
    async registerHandler() {
      if (!this.registerForm.name || !this.registerForm.password || !this.registerForm.checkPass) {
        alert("请填写完整信息和验证码");
        return;
      }
      if (this.registerForm.password !== this.registerForm.checkPass) {
        alert("两次密码不一致");
        return;
      }
      this.loading = true;
      try {
        const addUserform = {
          username: this.registerForm.name,
          password: this.registerForm.password
        };
        const res = await UserReg(addUserform);
        this.loading = false;
        if (res.status === 200) {
          this.$message && this.$message.success('新用户创建成功!');
          this.isLogin = true;
          // 清空注册表单
          this.registerForm.name = "";
          this.registerForm.password = "";
          this.registerForm.checkPass = "";
        } else {
          this.$message && this.$message.error(res.data?.message || '新用户创建失败!');
          this.refreshCaptcha();
        }
      } catch (e) {
        this.loading = false;
        alert("注册失败，请重试");
        this.refreshCaptcha();
      }
    }
  }
};
</script>


<style scoped>
.login-phone-container {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 0 40px;
  background:
    radial-gradient(circle at 20% 8%, rgba(34, 211, 238, 0.16), transparent 46%),
    radial-gradient(circle at 85% 92%, rgba(168, 85, 247, 0.18), transparent 50%),
    #04060c;
  overflow: hidden;
}

.login-phone-container::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(34, 211, 238, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.07) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(circle at 50% 40%, #000 20%, transparent 76%);
  pointer-events: none;
}

.login-title {
  position: relative;
  display: flex;
  justify-content: center;
  margin-bottom: 26px;
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: #eefbff;
  text-shadow: 0 0 24px rgba(34, 211, 238, 0.45);
}

.switch-tabs {
  position: relative;
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 20px;
}

.switch-tabs span {
  width: 110px;
  padding: 8px 0;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.16em;
  text-align: center;
  color: var(--text-dim);
  background: rgba(9, 16, 28, 0.8);
  border: 1px solid rgba(34, 211, 238, 0.2);
  cursor: pointer;
  transition: all 0.2s ease;
}

.switch-tabs .active {
  color: #04080f;
  font-weight: 600;
  background: #22d3ee;
  border-color: #22d3ee;
  box-shadow: 0 0 24px -6px rgba(34, 211, 238, 0.9);
}

.login-form {
  position: relative;
  width: 92vw;
  max-width: 370px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 26px 20px 24px;
  background: rgba(9, 16, 28, 0.82);
  border: 1px solid rgba(34, 211, 238, 0.2);
  clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px);
  box-shadow: 0 30px 80px -40px rgba(34, 211, 238, 0.7);
  animation: fadeIn 0.4s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.login-form input {
  height: 44px;
  padding: 0 12px;
  font-size: 15px;
  color: var(--text);
  background: rgba(4, 10, 18, 0.85);
  border: 1px solid var(--line);
  border-radius: 0;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.login-form input:focus {
  border-color: #22d3ee;
  box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.3), 0 0 18px -6px rgba(34, 211, 238, 0.8);
}

.login-form input::placeholder {
  color: var(--text-mute);
}

.captcha-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.captcha-row input {
  flex: 1;
}

.captcha-img {
  flex: none;
  width: 96px;
  height: 42px;
  object-fit: cover;
  cursor: pointer;
  border: 1px solid rgba(34, 211, 238, 0.25);
  background: #0b1524;
}

.login-form button {
  height: 44px;
  margin-top: 4px;
  font-family: var(--font-display);
  font-size: 15px;
  letter-spacing: 0.24em;
  color: #22d3ee;
  cursor: pointer;
  background: rgba(34, 211, 238, 0.1);
  border: 1px solid rgba(34, 211, 238, 0.45);
  border-radius: 0;
  transition: all 0.2s ease;
}

.login-form button:active {
  color: #04080f;
  background: #22d3ee;
}

.login-form button:disabled {
  color: var(--text-mute);
  background: rgba(143, 161, 184, 0.1);
  border-color: rgba(143, 161, 184, 0.24);
  cursor: not-allowed;
}

.login-tip {
  position: relative;
  margin-top: 22px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-align: center;
  color: var(--text-mute);
}

.home-btn {
  position: relative;
  width: 120px;
  margin-top: 18px;
  padding: 9px 18px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.14em;
  text-align: center;
  color: var(--cyan);
  background: transparent;
  border: 1px solid rgba(34, 211, 238, 0.35);
  border-radius: 0;
  cursor: pointer;
  transition: all 0.2s ease;
}

.home-btn:hover {
  color: #04080f;
  background: #22d3ee;
}
</style>