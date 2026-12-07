<template>
  <div>
    <backTop :defaultProps="55" :date="1000" :color="topColor" style="z-index:999;"></backTop>
    <div>
      <router-link class="back-button" to="/ArticleList">返回</router-link>
    </div>
    <div class="container">
      <div class="left">
        <!-- 使用 v-html 指令渲染富文本内容 -->
        <div class="ArticleShowPage">
          <div v-html="parsedArticleContent" class="article-content"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import backTop from '../../components/nav/ToTap.vue'
import { getarticlesId } from '@/api/ArticleList.api';
import hljs from 'highlight.js'; // 导入 highlight.js 库
import 'highlight.js/styles/github.css'; // 导入高亮样式
import Clipboard from 'clipboard'; // 一键复制
export default {
  components: {
    backTop
  },
  data() {
    return {
      lastScrollTop: 0,
      fixed: false,
      hidden: false,
      searchData: this.$route.params.id,
      articleContent: '',
      parsedArticleContent: '',
      activeAnchor: null,
      headers: '',
      codeBlocks: [], // 用于存储所有的代码块内容
      // 回到顶部组件颜色
      topColor: '#66ccff',
    }
  },
  created() {
    this.searchPageList();
    // 在页面创建时重置滚动条位置
    window.scrollTo(0, 0);
  },
  mounted() {
    // 在组件挂载后调用添加复制按钮的方法
    setTimeout(() => {
      this.addCopyButtonsToCodeBlocks();
    }, 500);
  },
  methods: {
    // 在文章内容中查找标题，并生成锚点目录
    generateAnchors() {
      const parser = new DOMParser();
      const doc = parser.parseFromString(this.articleContent, 'text/html');
      // 解析并高亮代码块内的代码
      const codeBlocks = doc.querySelectorAll('pre code');
      codeBlocks.forEach(codeBlock => {
        hljs.highlightElement(codeBlock); // 使用 highlightElement
        this.codeBlocks.push({ content: codeBlock.textContent.trim() });
      });

      // 解析标题,添加ID 附上样式
      const headers = doc.querySelectorAll('h1,h2, h3, h4, h5, h6');
      this.headers = Array.from(headers).map((header, index) => ({
        id: `header-${index}`,
        text: header.textContent,
        className: `header-${header.tagName.toLowerCase()}`
      }));

      const titleElements = doc.querySelectorAll('h1, h2, h3, h4, h5, h6');
      titleElements.forEach((titleElement, index) => {
        titleElement.id = `header-${index}`;
      });

      // 清理老文章里的内联浅底/深字样式，避免深色主题下出现白块
      doc.querySelectorAll('[style]').forEach(el => {
        el.style.removeProperty('background-color');
        el.style.removeProperty('background');
        const color = el.style.color.replace(/\s/g, '');
        const rgb = color.match(/^rgb\((\d+),(\d+),(\d+)\)$/);
        let luminance = null;
        if (rgb) {
          luminance = 0.299 * +rgb[1] + 0.587 * +rgb[2] + 0.114 * +rgb[3];
        } else if (/^#[0-9a-f]{3,6}$/i.test(color)) {
          let hex = color.slice(1);
          if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
          luminance = 0.299 * parseInt(hex.slice(0, 2), 16) + 0.587 * parseInt(hex.slice(2, 4), 16) + 0.114 * parseInt(hex.slice(4, 6), 16);
        }
        if (luminance === null || luminance < 140) {
          el.style.removeProperty('color');
        }
      });

      // 获取带有临时 ID 的解析后的文章内容
      this.parsedArticleContent = doc.documentElement.innerHTML;
    },
    // 点击目录中的锚点，滚动到相应的位置
    scrollToAnchor(id) {
      const anchorElement = document.querySelector(`#${id}`);
      if (anchorElement) {
        anchorElement.scrollIntoView({
          block: "center",
          behavior: 'smooth', // 添加滚动动画效果
        });
      }
    },
    // 获取当前id的文章
    searchPageList() {
      const artId = {
        articleId: this.searchData
      }
      getarticlesId(artId)
        .then(res => {
          if (res.status === 200) {
            this.articleContent = res.data.article.content
            this.generateAnchors();
          } else {
            console.log('报错');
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
        const copyButton = document.createElement('button');
        copyButton.textContent = '复制';
        copyButton.className = 'code-copy-btn';
        copyButton.type = 'button';

        const pre = codeBlock.parentNode;
        if (pre) {
          pre.style.position = 'relative';
          pre.appendChild(copyButton);
        }

        const clipboard = new Clipboard(copyButton, {
          target: () => codeBlock,
        });

        clipboard.on('success', (e) => {
          e.clearSelection();
          this.$message({
            type: 'success',
            message: '复制成功!'
          });
          // 这里可以添加一些提示，如“代码已复制”之类的信息
        });

        clipboard.on('error', (e) => {
          // 这里可以处理复制失败的情况
          this.$message({
            type: 'warning',
            message: '复制失败!'
          });
        });
      });
    },
  }
}
</script>


<style scoped lang="less">
.container {
  padding: calc(var(--header-h) + 8px) 12px 24px;
  margin-top: 0;
}

.left {
  max-width: 100%;
  min-height: auto;
  padding: 4px;
  margin: 0;
  background: transparent;
  border-radius: 0;
}

.back-button {
  position: fixed;
  top: calc(var(--header-h) + 8px);
  left: 12px;
  z-index: 300;
  padding: 6px 14px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--cyan);
  background: rgba(4, 8, 16, 0.86);
  border: 1px solid rgba(34, 211, 238, 0.4);
  border-radius: 0;
  clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
  backdrop-filter: blur(6px);
  transition: all 0.2s ease;

  &:hover {
    color: #05080f;
    background: var(--cyan);
    box-shadow: 0 0 16px rgba(34, 211, 238, 0.5);
  }
}

.ArticleShowPage {
  padding: 16px 14px 22px;
  font-size: 14.5px;
  line-height: 1.9;
  letter-spacing: 0.2px;
  color: var(--text);
  background: rgba(9, 16, 28, 0.72);
  border: 1px solid rgba(34, 211, 238, 0.14);
  border-top: 2px solid rgba(34, 211, 238, 0.5);
  border-radius: 0;
  word-break: break-word;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC',
    'Microsoft YaHei', sans-serif;
}

.article-content {
  padding: 0;
  font-size: inherit;
  line-height: inherit;
  color: inherit;
  overflow-wrap: break-word;

  ::v-deep h1,
  ::v-deep h2,
  ::v-deep h3,
  ::v-deep h4,
  ::v-deep h5,
  ::v-deep h6 {
    margin: 22px 0 10px;
    font-weight: 700;
    line-height: 1.5;
    color: #eaf6ff;
  }

  ::v-deep h1 {
    font-size: 19px;
  }

  ::v-deep h2 {
    padding-left: 10px;
    font-size: 17px;
    border-left: 3px solid var(--cyan);
  }

  ::v-deep h3 {
    font-size: 15.5px;
    color: #b8ecf7;
  }

  ::v-deep p {
    margin: 0 0 12px;
    color: var(--text);
  }

  ::v-deep a {
    color: var(--cyan);
    text-decoration: none;
    border-bottom: 1px dashed rgba(34, 211, 238, 0.45);
  }

  ::v-deep ul,
  ::v-deep ol {
    padding-left: 20px;
    margin: 0 0 12px;
  }

  ::v-deep li {
    margin: 4px 0;
  }

  ::v-deep blockquote {
    margin: 14px 0;
    padding: 10px 12px;
    color: var(--text-dim);
    background: rgba(34, 211, 238, 0.06);
    border-left: 2px solid var(--violet);
  }

  ::v-deep hr {
    border: none;
    height: 1px;
    margin: 20px 0;
    background: linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.4), transparent);
  }

  ::v-deep img {
    max-width: 100%;
    height: auto;
    display: block;
    margin: 12px auto;
    border: 1px solid rgba(34, 211, 238, 0.18);
  }

  ::v-deep table {
    display: block;
    width: 100%;
    overflow-x: auto;
    margin: 14px 0;
    font-size: 12.5px;
    border-collapse: collapse;
  }

  ::v-deep th,
  ::v-deep td {
    padding: 7px 9px;
    border: 1px solid rgba(120, 165, 210, 0.22);
  }

  ::v-deep th {
    color: #a9e7f5;
    background: rgba(34, 211, 238, 0.1);
  }

  ::v-deep tr:nth-child(even) td {
    background: rgba(255, 255, 255, 0.03);
  }

  ::v-deep code {
    padding: 2px 5px;
    font-family: var(--font-mono);
    font-size: 12px;
    color: #8fe6f7;
    background: rgba(34, 211, 238, 0.12);
    border: 1px solid rgba(34, 211, 238, 0.18);
    border-radius: 2px;
  }

  ::v-deep pre {
    margin: 14px 0;
    padding: 34px 12px 12px;
    overflow-x: auto;
    background: #060b14 !important;
    border: 1px solid rgba(34, 211, 238, 0.16);
    border-radius: 2px;
  }

  ::v-deep pre code {
    padding: 0;
    color: #cfe6ff;
    background: transparent !important;
    border: none;
    font-size: 11.5px;
    line-height: 1.65;
  }

  ::v-deep .code-copy-btn {
    position: absolute;
    top: 6px;
    right: 6px;
    left: auto;
    width: auto;
    min-width: 0;
    white-space: nowrap;
    line-height: 1.3;
    z-index: 3;
    padding: 3px 8px;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    color: #8fe6f7;
    background: rgba(34, 211, 238, 0.12);
    border: 1px solid rgba(34, 211, 238, 0.32);
    border-radius: 0;
    cursor: pointer;

    &:hover {
      color: #04121a;
      background: var(--cyan);
    }
  }

  ::v-deep ::selection {
    color: #04121a;
    background: var(--cyan);
  }
}
</style>