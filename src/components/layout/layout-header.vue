<template>
  <header
    id="layout-header"
    :class="{ 'is-scrolled': scrolled, 'is-hidden': hidden, 'is-open': mobileShow }"
  >
    <div class="header-inner">
      <router-link to="/" class="brand" @click.native="mobileShow = false">
        <span class="brand__mark">
          <img src="@/assets/Main/logo.png" alt="SPURA" title="首页">
        </span>
        <span class="brand__text">
          <b>SPURA</b>
          <i>SYS // BLOG v2.6</i>
        </span>
      </router-link>

      <nav class="nav" :class="{ 'nav--open': mobileShow }">
        <router-link
          v-for="item in menus"
          :key="item.path"
          :to="item.path"
          class="nav__link"
          exact-active-class="is-active"
          @click.native="mobileShow = false"
        >
          <em>{{ item.code }}</em>
          <span>{{ item.label }}</span>
        </router-link>
        <div class="nav__status">
          <span class="dot"></span>
          <span>{{ clock }}</span>
        </div>
      </nav>

      <button class="burger" type="button" :aria-expanded="mobileShow" @click.stop="mobileShow = !mobileShow">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>
  </header>
</template>

<script>
export default {
  name: "layout-header",
  data() {
    return {
      lastScrollTop: 0,
      scrolled: false,
      hidden: false,
      mobileShow: false,
      clock: "",
      timer: null,
      menus: [
        { path: "/", label: "首页", code: "01" },
        { path: "/ArticleList", label: "文章", code: "02" },
        { path: "/EsBigScreen", label: "大屏", code: "03" },
        { path: "/blockly", label: "编程", code: "04" },
        { path: "/GameBoard", label: "娱乐", code: "05" },
        { path: "/MessageBoard", label: "留言", code: "06" },
        { path: "/Admin-Main", label: "后台", code: "07" }
      ]
    };
  },
  mounted() {
    window.addEventListener("scroll", this.watchScroll, { passive: true });
    this.tick();
    this.timer = setInterval(this.tick, 1000);
  },
  beforeDestroy() {
    window.removeEventListener("scroll", this.watchScroll);
    if (this.timer) clearInterval(this.timer);
  },
  methods: {
    tick() {
      const d = new Date();
      const p = n => String(n).padStart(2, "0");
      this.clock = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    },
    watchScroll() {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
      this.scrolled = scrollTop > 12;
      // 向下滚动收起导航，向上滚动立刻出现
      if (scrollTop > this.lastScrollTop && scrollTop > 220) {
        this.hidden = true;
        this.mobileShow = false;
      } else {
        this.hidden = false;
      }
      this.lastScrollTop = scrollTop;
    }
  }
};
</script>

<style scoped lang="less">
#layout-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 200;
  height: var(--header-h);
  transition: transform 0.32s ease, background-color 0.3s ease, box-shadow 0.3s ease,
    border-color 0.3s ease;
  border-bottom: 1px solid transparent;

  &.is-scrolled {
    background: rgba(5, 9, 16, 0.82);
    -webkit-backdrop-filter: blur(14px);
    backdrop-filter: blur(14px);
    border-bottom-color: rgba(34, 211, 238, 0.16);
    box-shadow: 0 18px 40px -30px #000;
  }

  &.is-hidden {
    transform: translateY(-100%);
  }
}

.header-inner {
  width: 100%;
  max-width: 1320px;
  height: 100%;
  margin: 0 auto;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

/* logo */
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;

  &__mark {
    position: relative;
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    flex: none;

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      filter: drop-shadow(0 0 8px rgba(34, 211, 238, 0.55));
    }
  }

  &__text {
    display: flex;
    flex-direction: column;
    line-height: 1.15;
    white-space: nowrap;

    b {
      font-family: var(--font-display);
      font-size: 17px;
      letter-spacing: 0.3em;
      color: #eafcff;
      text-shadow: 0 0 14px rgba(34, 211, 238, 0.45);
    }

    i {
      font-family: var(--font-mono);
      font-style: normal;
      font-size: 9px;
      letter-spacing: 0.24em;
      color: rgba(143, 161, 184, 0.8);
    }
  }
}

/* 导航 */
.nav {
  display: flex;
  align-items: center;
  gap: 4px;

  &__link {
    position: relative;
    display: flex;
    align-items: baseline;
    gap: 6px;
    padding: 9px 13px;
    color: #a9bacd;
    font-size: 14px;
    letter-spacing: 0.06em;
    transition: color 0.2s ease;

    em {
      font-family: var(--font-mono);
      font-style: normal;
      font-size: 9px;
      letter-spacing: 0.1em;
      color: rgba(34, 211, 238, 0.5);
      transition: color 0.2s ease;
    }

    &::after {
      content: "";
      position: absolute;
      left: 13px;
      right: 13px;
      bottom: 2px;
      height: 1px;
      background: linear-gradient(90deg, var(--cyan), rgba(168, 85, 247, 0.7));
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.26s ease;
      box-shadow: 0 0 8px rgba(34, 211, 238, 0.8);
    }

    &:hover {
      color: #eafcff;
      text-shadow: none;

      &::after {
        transform: scaleX(1);
      }
    }

    &.is-active {
      color: #eafcff;

      em {
        color: var(--cyan);
      }

      &::after {
        transform: scaleX(1);
      }
    }
  }

  &__status {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: 14px;
    padding-left: 16px;
    border-left: 1px solid rgba(34, 211, 238, 0.18);
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.12em;
    color: var(--text-mute);

    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #34d399;
      box-shadow: 0 0 10px #34d399;
      animation: hud-pulse 2.4s ease-in-out infinite;
    }
  }
}

/* 汉堡按钮 */
.burger {
  display: none;
  width: 42px;
  height: 42px;
  padding: 11px 9px;
  background: rgba(34, 211, 238, 0.06);
  border: 1px solid rgba(34, 211, 238, 0.28);
  cursor: pointer;
  flex-direction: column;
  justify-content: space-between;

  span {
    display: block;
    height: 1px;
    background: var(--cyan);
    box-shadow: 0 0 6px rgba(34, 211, 238, 0.8);
    transition: transform 0.25s ease, opacity 0.25s ease;
  }
}

#layout-header.is-open .burger span:nth-child(1) {
  transform: translateY(9px) rotate(45deg);
}

#layout-header.is-open .burger span:nth-child(2) {
  opacity: 0;
}

#layout-header.is-open .burger span:nth-child(3) {
  transform: translateY(-9px) rotate(-45deg);
}

/* 中等屏：收窄间距 */
@media (max-width: 1100px) {
  .nav__link {
    padding: 9px 9px;
    font-size: 13px;

    &::after {
      left: 9px;
      right: 9px;
    }
  }

  .nav__status {
    display: none;
  }
}

/* 移动端：抽屉式菜单 */
@media (max-width: 860px) {
  .header-inner {
    padding: 0 16px;
  }

  .burger {
    display: flex;
  }

  .nav {
    position: fixed;
    top: var(--header-h);
    left: 0;
    right: 0;
    display: block;
    max-height: 0;
    overflow: hidden;
    background: rgba(5, 9, 16, 0.97);
    -webkit-backdrop-filter: blur(18px);
    backdrop-filter: blur(18px);
    border-bottom: 1px solid transparent;
    transition: max-height 0.34s ease, border-color 0.34s ease;

    &--open {
      max-height: 70vh;
      overflow-y: auto;
      border-bottom-color: rgba(34, 211, 238, 0.2);
    }

    &__link {
      padding: 15px 22px;
      font-size: 15px;
      border-bottom: 1px solid rgba(34, 211, 238, 0.07);

      &::after {
        display: none;
      }

      em {
        font-size: 10px;
      }
    }

    &__status {
      display: flex;
      margin: 0;
      padding: 14px 22px;
      border-left: 0;
      border-top: 1px solid rgba(34, 211, 238, 0.12);
    }
  }
}

@media (max-width: 420px) {
  .brand__text i {
    display: none;
  }
}
</style>