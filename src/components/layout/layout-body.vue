<template>
  <div>
    <!-- 手机端：保留轻量版页面 -->
    <div v-if="isMobile" id="layout-body" class="layout-body--mobile">
      <AdminPage></AdminPage>
    </div>

    <!-- 电脑端 -->
    <div v-else class="layout-body--pc">
      <section class="hero">
        <video class="hero__video" autoplay muted loop playsinline poster="">
          <source src="../../assets/Images/headBg.mp4" type="video/mp4">
        </video>
        <div class="hero__veil"></div>
        <div class="hero__grid"></div>

        <div class="sc-container hero__inner">
          <div class="hero__copy">
            <p class="hud-label">PERSONAL TERMINAL · ONLINE</p>

            <h1 class="hero__title" data-text="SPURA">SPURA</h1>

            <p class="hero__sub">
              <span class="jp">ようこそ、SPURAのブログへ。</span>
              <span class="en">// WHERE CODE MEETS CURIOSITY</span>
            </p>

            <p class="hero__desc">
              记录前端、后端与各种折腾的个人空间。文章、实验、游戏和留言都在这里，
              界面随便拖，顺序你说了算。
            </p>

            <div class="hero__actions">
              <router-link to="/ArticleList" class="hud-btn">
                <span>进入文章</span>
                <span class="arrow">→</span>
              </router-link>
              <router-link to="/MessageBoard" class="hud-btn hud-btn--ghost">
                <span>留下足迹</span>
              </router-link>
            </div>

            <dl class="hero__meta">
              <div><dt>NODE</dt><dd>SH-01</dd></div>
              <div><dt>STACK</dt><dd>VUE2 / EXPRESS</dd></div>
              <div><dt>STATE</dt><dd class="ok">STABLE</dd></div>
            </dl>
          </div>

          <aside class="hero__card hud-panel">
            <div class="hero__card-top">
              <span class="hud-label">OPERATOR</span>
              <span class="hud-readout">ID · 007</span>
            </div>

            <div class="avatar">
              <span class="avatar__ring"></span>
              <span class="avatar__ring avatar__ring--slow"></span>
              <img src="../../assets/Images/preview.jpg" alt="SPURA avatar">
              <i class="avatar__dot"></i>
            </div>

            <div class="hero__card-name">
              <b>SPURA</b>
              <span>前端 / 全栈 · 上海</span>
            </div>

            <ul class="hero__bars">
              <li v-for="bar in bars" :key="bar.label">
                <span class="lbl">{{ bar.label }}</span>
                <span class="track"><i :style="{ width: bar.value + '%' }"></i></span>
                <span class="val">{{ bar.value }}</span>
              </li>
            </ul>

            <div class="hero__card-foot">
              <span><i class="dot"></i>AVAILABLE FOR TALK</span>
              <span class="mono">{{ dateStr }}</span>
            </div>
          </aside>
        </div>

        <a class="scroll-hint" href="#main-content" @click.prevent="scrollToMain">
          <span>SCROLL</span>
          <i></i>
        </a>
      </section>

      <div id="main-content" class="layout-body">
        <backTop :defaultProps="55" :date="1000" :color="topColor" style="z-index:999;"></backTop>
        <Home></Home>
      </div>
    </div>

    <!-- 加载层 -->
    <transition name="fade">
      <div v-if="loading" class="loading">
        <div class="loading__ring"></div>
        <p class="loading__text">INITIALIZING<span>...</span></p>
      </div>
    </transition>
  </div>
</template>

<script>
import backTop from '../nav/ToTap.vue'
import Home from '../../views/HomeSss.vue'
import AdminPage from '@/components/mobilePage/AdminPage.vue'

export default {
  components: { backTop, Home, AdminPage },
  name: "layout-body",
  data() {
    return {
      isMobile: false,
      topColor: '#22d3ee',
      loading: true,
      timer: null,
      bars: [
        { label: "FRONTEND", value: 86 },
        { label: "BACKEND", value: 72 },
        { label: "CREATIVE", value: 64 }
      ]
    }
  },
  computed: {
    dateStr() {
      const d = new Date();
      const p = n => String(n).padStart(2, "0");
      return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
    }
  },
  created() {
    this.checkIsMobile();
    window.addEventListener("resize", this.checkIsMobile);
  },
  destroyed() {
    window.removeEventListener("resize", this.checkIsMobile);
    if (this.timer) clearTimeout(this.timer);
  },
  beforeMount() {
    this.loading = true;
  },
  mounted() {
    this.timer = setTimeout(() => { this.loading = false; }, 900);
  },
  methods: {
    checkIsMobile() {
      this.isMobile = window.innerWidth < 768;
    },
    scrollToMain() {
      const el = this.$el.querySelector("#main-content");
      if (el) {
        const top = el.getBoundingClientRect().top + window.pageYOffset;
        window.scrollTo({ top: top, behavior: "smooth" });
      }
    }
  }
}
</script>

<style scoped>
.layout-body {
  width: 100%;
  min-height: calc(100vh - var(--header-h));
  padding: 40px 24px 0;
}

.layout-body--mobile {
  padding-top: var(--header-h);
  min-height: calc(100vh - var(--header-h));
}

/* ---------------- HERO ---------------- */

.hero {
  position: relative;
  min-height: calc(100vh - var(--header-h));
  margin-top: var(--header-h);
  display: flex;
  align-items: center;
  overflow: hidden;
  padding: 60px 0 90px;
}

.hero__video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.38;
  filter: saturate(0.55) contrast(1.05) brightness(0.72);
}

.hero__veil {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(900px 480px at 20% 30%, rgba(34, 211, 238, 0.16), transparent 65%),
    radial-gradient(700px 460px at 82% 62%, rgba(168, 85, 247, 0.16), transparent 68%),
    linear-gradient(180deg, rgba(4, 6, 12, 0.72) 0%, rgba(4, 6, 12, 0.86) 62%, var(--bg-0) 100%);
}

.hero__grid {
  position: absolute;
  inset: auto 0 0 0;
  height: 46%;
  background-image:
    linear-gradient(rgba(34, 211, 238, 0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.14) 1px, transparent 1px);
  background-size: 58px 58px;
  transform: perspective(420px) rotateX(62deg);
  transform-origin: bottom center;
  -webkit-mask-image: linear-gradient(to top, #000, transparent 82%);
  mask-image: linear-gradient(to top, #000, transparent 82%);
  opacity: 0.5;
  pointer-events: none;
}

.hero__inner {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  align-items: center;
  gap: 56px;
}

.hero__copy {
  min-width: 0;
}

.hero__title {
  position: relative;
  margin: 18px 0 0;
  font-size: clamp(52px, 9vw, 128px);
  line-height: 0.94;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #f2feff;
  text-shadow: 0 0 18px rgba(34, 211, 238, 0.45), 0 0 60px rgba(34, 211, 238, 0.22);
}

/* 轻微色差，只在大标题上用一次 */
.hero__title::before,
.hero__title::after {
  content: attr(data-text);
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  opacity: 0.55;
  pointer-events: none;
}

.hero__title::before {
  color: #22d3ee;
  transform: translate(-2px, 1px);
  clip-path: inset(0 0 58% 0);
  animation: glitch-a 7s steps(1) infinite;
}

.hero__title::after {
  color: #f472b6;
  transform: translate(2px, -1px);
  clip-path: inset(62% 0 0 0);
  animation: glitch-b 7s steps(1) infinite;
}

@keyframes glitch-a {
  0%, 92%, 100% { transform: translate(-2px, 1px); }
  93% { transform: translate(-6px, 1px); }
  95% { transform: translate(3px, -1px); }
}

@keyframes glitch-b {
  0%, 92%, 100% { transform: translate(2px, -1px); }
  94% { transform: translate(6px, 1px); }
  96% { transform: translate(-3px, 1px); }
}

.hero__sub {
  margin: 22px 0 0;
  display: flex;
  flex-direction: column;
  gap: 6px;

  .jp {
    font-size: clamp(15px, 1.6vw, 19px);
    color: #d7ecf8;
    letter-spacing: 0.04em;
  }

  .en {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.28em;
    color: rgba(34, 211, 238, 0.75);
  }
}

.hero__desc {
  margin: 20px 0 0;
  max-width: 46ch;
  font-size: 14px;
  line-height: 1.9;
  color: var(--text-dim);
}

.hero__actions {
  margin-top: 30px;
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.hud-btn--ghost {
  color: #c9d7e6;
  border-color: rgba(201, 215, 230, 0.25);
  background: rgba(255, 255, 255, 0.03);

  &:hover {
    color: #04080f;
    background: #c9d7e6;
    box-shadow: 0 0 20px rgba(201, 215, 230, 0.35);
  }
}

.arrow {
  transition: transform 0.2s ease;
}

.hud-btn:hover .arrow {
  transform: translateX(3px);
}

.hero__meta {
  margin: 40px 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 28px;

  div {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  dt {
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.22em;
    color: var(--text-mute);
  }

  dd {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.1em;
    color: #cfe3f5;
  }

  .ok {
    color: #34d399;
    text-shadow: 0 0 12px rgba(52, 211, 153, 0.6);
  }
}

/* 右侧人物卡 */
.hero__card {
  padding: 22px 22px 18px;
  animation: float-in 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

@keyframes float-in {
  from { opacity: 0; transform: translateY(26px); }
  to { opacity: 1; transform: translateY(0); }
}

.hero__card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(34, 211, 238, 0.14);
}

.avatar {
  position: relative;
  width: 132px;
  height: 132px;
  margin: 26px auto 18px;
  display: grid;
  place-items: center;

  img {
    width: 96px;
    height: 96px;
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid rgba(34, 211, 238, 0.5);
    box-shadow: 0 0 26px -6px rgba(34, 211, 238, 0.8), inset 0 0 18px rgba(0, 0, 0, 0.6);
    transition: transform 0.6s ease, filter 0.4s ease;
  }

  &:hover img {
    transform: scale(1.05);
    filter: saturate(1.15);
  }

  &__ring {
    position: absolute;
    inset: 0;
    border: 1px dashed rgba(34, 211, 238, 0.45);
    border-radius: 50%;
    animation: spin 22s linear infinite;

    &--slow {
      inset: 10px;
      border-style: solid;
      border-color: rgba(168, 85, 247, 0.35);
      border-top-color: transparent;
      border-left-color: transparent;
      animation-duration: 14s;
      animation-direction: reverse;
    }
  }

  &__dot {
    position: absolute;
    right: 22px;
    bottom: 22px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #34d399;
    border: 2px solid #061018;
    box-shadow: 0 0 12px #34d399;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.hero__card-name {
  text-align: center;

  b {
    display: block;
    font-size: 20px;
    letter-spacing: 0.3em;
    color: #eafcff;
    text-shadow: 0 0 16px rgba(34, 211, 238, 0.4);
  }

  span {
    display: block;
    margin-top: 6px;
    font-size: 12px;
    letter-spacing: 0.12em;
    color: var(--text-mute);
  }
}

.hero__bars {
  list-style: none;
  margin: 22px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 11px;

  li {
    display: grid;
    grid-template-columns: 74px 1fr 26px;
    align-items: center;
    gap: 10px;
  }

  .lbl {
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.16em;
    color: var(--text-mute);
  }

  .track {
    height: 4px;
    background: rgba(34, 211, 238, 0.1);
    overflow: hidden;

    i {
      display: block;
      height: 100%;
      background: linear-gradient(90deg, rgba(34, 211, 238, 0.9), rgba(168, 85, 247, 0.85));
      box-shadow: 0 0 12px rgba(34, 211, 238, 0.6);
    }
  }

  .val {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--cyan);
    text-align: right;
  }
}

.hero__card-foot {
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px solid rgba(34, 211, 238, 0.14);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.14em;
  color: var(--text-mute);

  .dot {
    display: inline-block;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #34d399;
    margin-right: 6px;
    box-shadow: 0 0 8px #34d399;
  }

  .mono {
    color: rgba(34, 211, 238, 0.7);
  }
}

/* 滚动提示 */
.scroll-hint {
  position: absolute;
  left: 50%;
  bottom: 22px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: 0.3em;
  color: rgba(143, 161, 184, 0.75);
  z-index: 2;

  i {
    width: 1px;
    height: 34px;
    background: linear-gradient(180deg, var(--cyan), transparent);
    animation: hint 1.9s ease-in-out infinite;
  }
}

@keyframes hint {
  0%, 100% { opacity: 0.25; transform: scaleY(0.6); }
  50% { opacity: 1; transform: scaleY(1); }
}

/* 加载层 */
.loading {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;
  background: radial-gradient(circle at 50% 45%, #0a1524 0%, #04060c 70%);
}

.loading__ring {
  width: 74px;
  height: 74px;
  border-radius: 50%;
  border: 1px solid rgba(34, 211, 238, 0.2);
  border-top-color: var(--cyan);
  border-right-color: rgba(168, 85, 247, 0.8);
  box-shadow: 0 0 26px -4px rgba(34, 211, 238, 0.55);
  animation: spin 1s linear infinite;
}

.loading__text {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.34em;
  color: var(--cyan);

  span {
    animation: hud-pulse 1.2s ease-in-out infinite;
  }
}

.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-leave-to {
  opacity: 0;
}

/* ---------------- 响应式 ---------------- */

@media (max-width: 1024px) {
  .hero__inner {
    grid-template-columns: 1fr;
    gap: 40px;
  }

  .hero__card {
    max-width: 460px;
    width: 100%;
    margin: 0 auto;
  }

  .hero {
    min-height: auto;
    padding: 48px 0 70px;
  }

  .scroll-hint {
    display: none;
  }
}

@media (max-width: 640px) {
  .hero {
    padding: 28px 0 48px;
  }

  .hero__title {
    font-size: clamp(44px, 17vw, 72px);
  }

  .hero__desc {
    font-size: 13px;
    line-height: 1.85;
  }

  .hero__meta {
    gap: 18px;
    margin-top: 28px;
  }

  .hero__actions {
    gap: 10px;

    .hud-btn {
      flex: 1 1 auto;
      justify-content: center;
      padding: 10px 16px;
    }
  }

  .avatar {
    width: 116px;
    height: 116px;

    img {
      width: 84px;
      height: 84px;
    }
  }

  .layout-body {
    padding: 24px 14px 0;
  }
}
</style>