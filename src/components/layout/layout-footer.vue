<template>
  <footer id="layout-footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <div class="footer-brand__logo">SPURA<span>//</span>BLOG</div>
        <p class="footer-brand__desc">个人技术手记 · 前端 / 后端 / 折腾记录</p>
        <div class="footer-brand__status">
          <span class="dot"></span>
          <span id="htmer_time"></span>
        </div>
      </div>

      <div class="footer-col">
        <div class="footer-col__title">资源</div>
        <a target="_blank" rel="noopener" href="https://segmentfault.com/weekly?utm_source=sf-footer">每周精选</a>
        <a target="_blank" rel="noopener" href="https://pixabay.com/images/search/">PIXABOY 插图</a>
      </div>

      <div class="footer-col">
        <div class="footer-col__title">导航</div>
        <router-link to="/ArticleList">文章归档</router-link>
        <router-link to="/MessageBoard">留言板</router-link>
        <router-link to="/Admin-Main">后台管理</router-link>
      </div>

      <div class="footer-col footer-col--weather">
        <div class="footer-col__title">环境</div>
        <iframe
          title="weatherFrame"
          name="weather_inc"
          src="http://i.tianqi.com/?c=code&id=1"
          width="200"
          height="20"
          frameborder="0"
          marginwidth="0"
          marginheight="0"
          scrolling="no"
        ></iframe>
      </div>
    </div>

    <div class="footer-bottom">
      <span>Copyright ©{{ year }} by <a target="_blank" rel="noopener" href="https://github.com/SPURA-1">@SPURA</a></span>
      <span class="sep"></span>
      <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">沪ICP备2023022725号</a>
      <span class="sep"></span>
      <span class="mono">BUILD 2026.12 · POWERED BY VUE2 + EXPRESS</span>
    </div>
  </footer>
</template>

<script>
import TimeOut from '../../assets/JS/TimeOut'

export default {
  name: "layout-footer",
  data() {
    return {
      year: new Date().getFullYear()
    }
  }
}
</script>

<style scoped lang="less">
#layout-footer {
  position: relative;
  margin-top: 64px;
  padding: 44px 0 26px;
  border-top: 1px solid rgba(34, 211, 238, 0.16);
  background:
    linear-gradient(180deg, rgba(34, 211, 238, 0.05), transparent 60%),
    rgba(4, 7, 13, 0.7);

  &::before {
    content: "";
    position: absolute;
    top: -1px;
    left: 0;
    width: 220px;
    height: 1px;
    background: linear-gradient(90deg, var(--cyan), transparent);
    box-shadow: 0 0 12px rgba(34, 211, 238, 0.7);
  }
}

.footer-inner {
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 24px;
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1fr;
  gap: 28px;
}

.footer-brand {
  &__logo {
    font-family: var(--font-display);
    font-size: 18px;
    letter-spacing: 0.24em;
    color: #eafcff;
    text-shadow: 0 0 16px rgba(34, 211, 238, 0.4);

    span {
      color: var(--cyan);
      margin: 0 2px;
    }
  }

  &__desc {
    margin: 10px 0 14px;
    font-size: 13px;
    color: var(--text-mute);
  }

  &__status {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.05em;
    color: #7fd6c2;

    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #34d399;
      box-shadow: 0 0 10px #34d399;
    }
  }
}

.footer-col {
  display: flex;
  flex-direction: column;
  gap: 9px;

  &__title {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--cyan);
    margin-bottom: 2px;
  }

  a {
    font-size: 13px;
    color: var(--text-dim);

    &:hover {
      color: #cdf3ff;
    }
  }

  iframe {
    max-width: 100%;
    filter: invert(0.86) hue-rotate(160deg) saturate(0.8);
    opacity: 0.9;
  }
}

.footer-bottom {
  max-width: 1240px;
  margin: 34px auto 0;
  padding: 16px 24px 0;
  border-top: 1px solid rgba(34, 211, 238, 0.1);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: var(--text-mute);

  a {
    color: var(--text-dim);
  }

  .sep {
    width: 1px;
    height: 11px;
    background: rgba(34, 211, 238, 0.2);
  }

  .mono {
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.12em;
  }
}

@media (max-width: 900px) {
  .footer-inner {
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }
}

@media (max-width: 560px) {
  #layout-footer {
    margin-top: 32px;
    padding-top: 30px;
  }

  .footer-inner {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .footer-bottom {
    font-size: 11px;

    .mono {
      display: none;
    }
  }
}
</style>