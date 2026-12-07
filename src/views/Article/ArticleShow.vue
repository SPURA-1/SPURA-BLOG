<template>
  <div>
    <div v-if="isMobile">
      <!-- 手机端页面内容 -->
      <div class="mobile-body">
        <MobileArticleShow></MobileArticleShow>
      </div>
    </div>
    <div v-else class="page">
      <backTop :defaultProps="55" :date="1000" :color="topColor" style="z-index:999;"></backTop>

      <div class="sc-container">
        <div class="page-bar">
          <router-link class="back-link" to="/ArticleList">← 返回归档</router-link>
          <span class="page-bar__path">ARCHIVE / ARTICLE / #{{ searchData }}</span>
        </div>

        <div class="reader">
          <div class="left hud-panel">
            <div class="reader__head">
              <span class="hud-label">DOCUMENT VIEW</span>
            </div>
            <!-- 使用 v-html 指令渲染富文本内容 -->
            <div class="ArticleShowPage">
              <div v-if="!parsedArticleContent" class="reader__loading">正在载入正文...</div>
              <div v-html="parsedArticleContent" class="article-content"></div>
            </div>
          </div>

          <!-- 右侧目录 -->
          <div class="right" v-show="!isConsoleOpen && headers.length">
            <div class="toc hud-panel">
              <div class="hud-head">
                <span class="hud-head__idx">TOC</span>
                <span class="hud-head__title">目录</span>
                <span class="hud-head__line"></span>
              </div>
              <ul id="header-container">
                <li v-for="header in headers" :key="header.id">
                  <a
                    @click.prevent="scrollToAnchor(header.id)"
                    :class="['anchor-link', header.className, { 'active': activeAnchor === header.id }]"
                  >{{ header.text }}</a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import backTop from '../../components/nav/ToTap.vue'
import { getarticlesId } from '@/api/ArticleList.api';
import hljs from 'highlight.js'; // 导入 highlight.js 库
import 'highlight.js/styles/github-dark.css'; // 深色代码高亮，配合科幻主题
import Clipboard from 'clipboard'; // 一键复制
import MobileArticleShow from '@/views/Article/MobileArticleShow.vue'

export default {
  components: {
    backTop,
    MobileArticleShow
  },
  data() {
    return {
      // 是否为手机端
      isMobile: false,
      lastScrollTop: 0,
      fixed: false,
      hidden: false,
      searchData: this.$route.params.id,
      articleContent: '',
      parsedArticleContent: '',
      activeAnchor: null,
      headers: [],
      codeBlocks: [], // 用于存储所有的代码块内容
      isConsoleOpen: false, // 控制台是否打开的状态
      // 回到顶部组件颜色
      topColor: '#22d3ee',
    }
  },
  watch: {
    isConsoleOpen: {
      handler: 'handleConsoleState',
      immediate: true
    }
  },
  created() {
    this.searchPageList();
    window.scrollTo(0, 0);
    this.checkIsMobile();
    window.addEventListener('resize', this.checkIsMobile);
  },
  mounted() {
    window.addEventListener("scroll", this.watchScroll, { passive: true });
    this.handleConsoleState();
    window.addEventListener('scroll', this.handleConsoleState, { passive: true });
  },
  beforeDestroy() {
    window.removeEventListener("scroll", this.watchScroll);
    window.removeEventListener('scroll', this.handleConsoleState);
  },
  destroyed() {
    window.removeEventListener("resize", this.checkIsMobile);
  },
  methods: {
    checkIsMobile() {
      this.isMobile = window.innerWidth < 768;
    },
    // 查看控制台状态取消目录
    handleConsoleState() {
      requestAnimationFrame(() => {
        this.isConsoleOpen = this.isConsoleOpenConsole();
      });
    },
    isConsoleOpenConsole() {
      return window.outerWidth - window.innerWidth > 100 || window.outerHeight - window.innerHeight > 100;
    },
    // 滚动时高亮当前阅读的标题
    watchScroll() {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop
      this.lastScrollTop = scrollTop;
      for (const header of this.headers) {
        const targetElement = document.querySelector(`#${header.id}`);
        if (targetElement) {
          const targetRect = targetElement.getBoundingClientRect();
          if (targetRect.top <= window.innerHeight * 0.5 && targetRect.bottom >= window.innerHeight * 0.5) {
            this.activeAnchor = header.id;
            break;
          }
        }
      }
    },
    // 在文章内容中查找标题，并生成锚点目录
    generateAnchors() {
      const parser = new DOMParser();
      const doc = parser.parseFromString(this.articleContent, 'text/html');
      const codeBlocks = doc.querySelectorAll('pre code');
      codeBlocks.forEach(codeBlock => {
        hljs.highlightElement(codeBlock);
        this.codeBlocks.push({ content: codeBlock.textContent.trim() });
      });

      // 老文章正文里残留编辑器写入的浅底/深字内联样式，在深色主题下会变成白块，这里统一清掉
      doc.querySelectorAll('[style]').forEach(el => {
        el.style.removeProperty('background-color');
        el.style.removeProperty('background');
        const color = el.style.color;
        const match = color && color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (match) {
          const lum = (Number(match[1]) + Number(match[2]) + Number(match[3])) / 3;
          if (lum < 140) el.style.removeProperty('color');
        }
      });

      const headers = doc.querySelectorAll('h1,h2, h3, h4, h5, h6');
      this.headers = Array.from(headers).map((header, index) => ({
        id: `header-${index}`,
        text: header.textContent,
        className: `header-${header.tagName.toLowerCase()}`
      }));

      headers.forEach((titleElement, index) => {
        titleElement.id = `header-${index}`;
      });

      this.parsedArticleContent = doc.documentElement.innerHTML;

      // DOM 渲染完成后再插入复制按钮
      this.$nextTick(() => {
        setTimeout(() => { this.addCopyButtonsToCodeBlocks(); }, 200);
      });
    },
    // 点击目录中的锚点，滚动到相应的位置
    scrollToAnchor(id) {
      const anchorElement = document.querySelector(`#${id}`);
      if (anchorElement) {
        const top = anchorElement.getBoundingClientRect().top + window.pageYOffset - 110;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    },
    // 获取当前id的文章
    searchPageList() {
      const artId = { articleId: this.searchData }
      getarticlesId(artId)
        .then(res => {
          if (res.status === 200) {
            this.articleContent = res.data.article.content
            this.generateAnchors();
          }
        })
        .catch(err => {
          console.log(err, 'AXIOS报错');
        })
    },
    // 添加复制按钮到代码块
    addCopyButtonsToCodeBlocks() {
      const codeBlocks = document.querySelectorAll('pre code');
      codeBlocks.forEach(codeBlock => {
        if (codeBlock.dataset.copyBound) return;
        codeBlock.dataset.copyBound = '1';

        const copyButton = document.createElement('button');
        copyButton.textContent = '复制';
        copyButton.type = 'button';
        copyButton.className = 'code-copy-btn';
        copyButton.style.cssText = [
          'position:absolute', 'top:8px', 'right:8px', 'z-index:2',
          'padding:3px 10px', 'font-size:11px', 'line-height:18px',
          'letter-spacing:1px', 'cursor:pointer',
          'color:#7de8f8', 'background:rgba(6,14,24,.82)',
          'border:1px solid rgba(34,211,238,.38)'
        ].join(';');

        const pre = codeBlock.closest('pre');
        if (pre) {
          pre.style.position = 'relative';
          pre.appendChild(copyButton);
        } else {
          codeBlock.parentNode.insertBefore(copyButton, codeBlock);
        }

        const clipboard = new Clipboard(copyButton, {
          target: () => codeBlock,
        });

        clipboard.on('success', (e) => {
          e.clearSelection();
          copyButton.textContent = '已复制';
          setTimeout(() => { copyButton.textContent = '复制'; }, 1200);
        });

        clipboard.on('error', () => {
          this.$message({ type: 'warning', message: '复制失败!' });
        });
      });
    },
  }
}
</script>

<style scoped lang="less">
.page {
  padding-top: calc(var(--header-h) + 32px);
  padding-bottom: 40px;
  min-height: 100vh;
}

.mobile-body {
  width: 100%;
  padding-top: var(--header-h);
  scroll-behavior: smooth;
}

.page-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;

  &__path {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.16em;
    color: var(--text-mute);
  }
}

.back-link {
  display: inline-flex;
  align-items: center;
  padding: 7px 16px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  color: var(--cyan);
  text-decoration: none;
  background: rgba(34, 211, 238, 0.06);
  border: 1px solid rgba(34, 211, 238, 0.32);
  transition: all 0.2s ease;

  &:hover {
    color: #04080f;
    background: var(--cyan);
    box-shadow: 0 0 24px -6px rgba(34, 211, 238, 0.85);
  }
}

.reader {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 250px;
  gap: 26px;
  align-items: start;
}

.left {
  min-width: 0;
  padding: 0 0 24px;
  overflow: hidden;
}

.reader__head {
  padding: 16px 26px 0;
}

.reader__loading {
  padding: 60px 0;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.14em;
  color: var(--text-mute);
}

.right {
  position: sticky;
  top: calc(var(--header-h) + 20px);
  z-index: 5;
}

.toc {
  max-height: calc(100vh - var(--header-h) - 60px);
  overflow-y: auto;
  padding-bottom: 8px;
}

#header-container {
  list-style: none;
  margin: 0;
  padding: 10px 16px 14px;
  overflow: hidden;
}

#header-container li {
  margin: 2px 0;
}

.anchor-link {
  display: block;
  padding: 5px 10px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--text-dim);
  cursor: pointer;
  border-left: 1px solid rgba(34, 211, 238, 0.16);
  transition: all 0.2s ease;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  &:hover {
    color: #bff5ff;
    background: rgba(34, 211, 238, 0.07);
  }

  &.active {
    color: var(--cyan);
    border-left-color: var(--cyan);
    background: rgba(34, 211, 238, 0.11);
    text-shadow: 0 0 14px rgba(34, 211, 238, 0.5);
  }
}

// 目录缩进层级
.header-h1 { font-size: 13px; font-weight: 600; color: var(--text); }
.header-h2 { padding-left: 20px; }
.header-h3 { padding-left: 32px; }
.header-h4 { padding-left: 44px; font-size: 12px; }
.header-h5 { padding-left: 56px; font-size: 12px; }

/* 正文 */
.ArticleShowPage {
  padding: 8px 26px 0;
  color: var(--text);
  font-size: 15px;
  line-height: 1.95;
  letter-spacing: 0.02em;
  word-break: break-word;
  font-family: var(--font-display);
  scroll-behavior: smooth;
}

/* v-html 渲染的正文不在 scoped 作用域内，需用 ::v-deep 穿透 */
.ArticleShowPage ::v-deep .article-content {
  overflow-wrap: break-word;

  &::selection,
  ::selection {
    color: #04080f;
    background: rgba(34, 211, 238, 0.75);
  }

  h1, h2, h3, h4, h5, h6 {
    margin: 1.6em 0 0.7em;
    font-weight: 600;
    line-height: 1.45;
    color: #eaf9ff;
  }

  h1 {
    font-size: 26px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(34, 211, 238, 0.25);
  }

  h2 {
    font-size: 21px;
    padding-left: 12px;
    border-left: 3px solid var(--cyan);
    box-shadow: -1px 0 18px -8px rgba(34, 211, 238, 0.9);
  }

  h3 { font-size: 17px; color: #bfeeff; }
  h4 { font-size: 15px; }

  p { margin: 0 0 1em; }

  a {
    color: var(--cyan);
    text-decoration: none;
    border-bottom: 1px solid rgba(34, 211, 238, 0.4);

    &:hover { color: #a5f3ff; }
  }

  strong { color: #fff; }
  em { color: #c9b6ff; font-style: normal; }

  ul, ol {
    margin: 0 0 1em;
    padding-left: 22px;
  }

  li { margin: 0.35em 0; }

  img {
    max-width: 100%;
    height: auto;
    margin: 0.6em 0;
    border: 1px solid rgba(34, 211, 238, 0.16);
  }

  blockquote {
    margin: 1.2em 0;
    padding: 12px 18px;
    color: var(--text-dim);
    background: rgba(34, 211, 238, 0.05);
    border-left: 2px solid rgba(34, 211, 238, 0.5);
  }

  hr {
    height: 1px;
    border: 0;
    margin: 1.8em 0;
    background: linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.35), transparent);
  }

  table {
    width: 100%;
    margin: 1.2em 0;
    border-collapse: collapse;
    font-size: 13.5px;

    th, td {
      padding: 9px 12px;
      border: 1px solid rgba(34, 211, 238, 0.16);
      text-align: left;
    }

    th {
      color: #c9f6ff;
      background: rgba(34, 211, 238, 0.09);
      font-weight: 600;
    }

    tr:nth-child(even) td { background: rgba(255, 255, 255, 0.02); }
  }

  /* 行内代码 */
  code {
    padding: 2px 6px;
    font-family: var(--font-mono);
    font-size: 13px;
    color: #86e8f8;
    background: rgba(34, 211, 238, 0.1);
    border: 1px solid rgba(34, 211, 238, 0.16);
  }

  /* 代码块 */
  pre {
    position: relative;
    margin: 1.2em 0;
    padding: 0;
    background: #060b14;
    border: 1px solid rgba(34, 211, 238, 0.2);
    border-left: 2px solid rgba(34, 211, 238, 0.6);
    overflow-x: auto;

    code {
      display: block;
      padding: 16px 18px;
      font-family: var(--font-mono);
      font-size: 12.5px;
      line-height: 1.75;
      color: #cfe9f5;
      background: transparent !important;
      border: 0;
      white-space: pre;
    }
  }
}

/* 响应式 */
@media (max-width: 1080px) {
  .reader {
    grid-template-columns: minmax(0, 1fr);
  }

  .right {
    position: static;
    order: -1;
  }

  .toc {
    max-height: none;
  }
}

@media (max-width: 640px) {
  .ArticleShowPage {
    padding: 8px 16px 0;
    font-size: 14.5px;
  }

  .reader__head {
    padding: 14px 16px 0;
  }

  .page-bar__path {
    display: none;
  }
}
</style>