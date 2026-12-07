<template>
  <div>
    <!-- 手机端 -->
    <div v-if="isMobile" class="mobile-body">
      <MobileArticleList></MobileArticleList>
    </div>

    <!-- 桌面端 -->
    <div v-else class="page">
      <backTop :defaultProps="55" :date="1000" :color="topColor" style="z-index:999;"></backTop>

      <div class="sc-container">
        <header class="page-head">
          <p class="hud-label">ARCHIVE · {{ String(articles.length).padStart(2, '0') }} ENTRIES</p>
          <h1 class="page-title">文章归档</h1>
          <p class="page-desc">按时间倒序排列，可按分类筛选或直接搜索标题与摘要。</p>
        </header>

        <div class="archive">
          <section class="list-col">
            <div v-if="loading" class="state">正在拉取文章索引...</div>

            <div v-else-if="!articles.length" class="state">没有匹配的文章，换个关键词试试。</div>

            <article
              v-for="(article, index) in articles"
              v-else
              :key="article.id"
              class="card hud-panel hud-panel--hover"
              @click="navigateToArticle(article.id)"
            >
              <div class="card__index">{{ String(index + 1).padStart(2, '0') }}</div>

              <div class="card__cover">
                <img
                  :src="coverOf(article)"
                  :alt="article.title"
                  loading="lazy"
                  @error="onImgError($event)"
                >
              </div>

              <div class="card__body">
                <h2 class="card__title">{{ article.title }}</h2>
                <p class="card__intro">{{ truncateContent(article.Introduction) }}</p>
                <div class="card__meta">
                  <span class="chip">{{ article.category || '未分类' }}</span>
                  <span class="date">{{ article.publish_date }}</span>
                </div>
              </div>

              <span class="card__arrow">→</span>
            </article>
          </section>

          <aside class="side-col">
            <div class="side hud-panel">
              <div class="hud-head">
                <span class="hud-head__idx">FILTER</span>
                <span class="hud-head__title">检索</span>
                <span class="hud-head__line"></span>
                <span class="hud-head__dot"></span>
              </div>

              <div class="side__body">
                <label class="field">
                  <span class="field__label">关键词</span>
                  <input
                    v-model="searchQuery"
                    type="text"
                    class="field__input"
                    placeholder="标题 / 摘要"
                    @keyup.enter="searchArticle"
                  >
                </label>

                <label class="field">
                  <span class="field__label">分类</span>
                  <select v-model="selectedCategory" class="field__input">
                    <option value="">全部分类</option>
                    <option
                      v-for="category in categories"
                      :key="category.id"
                      :value="category.id"
                    >{{ category.name }}</option>
                  </select>
                </label>

                <div class="side__actions">
                  <button class="hud-btn" type="button" @click="searchArticle">搜索</button>
                  <button class="hud-btn hud-btn--plain" type="button" @click="resetFilter">重置</button>
                </div>

                <ul class="side__stats">
                  <li><span>文章总数</span><b>{{ articles.length }}</b></li>
                  <li><span>分类数量</span><b>{{ categories.length }}</b></li>
                </ul>
              </div>
            </div>

            <div class="side svg-panel">
              <MySvgIcon></MySvgIcon>
            </div>
          </aside>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import backTop from '../../components/nav/ToTap.vue'
import { getart, getCategoriesList, searchArticles } from '@/api/ArticleList.api'
import MySvgIcon from '@/components/Svg/MySvgIcon.vue'
import MobileArticleList from '@/views/Article/MobileArticleList.vue'
import fallbackCoast from '@/assets/scifi/coast.jpg'
import fallbackMount from '@/assets/scifi/mount.jpg'
import fallbackCity from '@/assets/scifi/city.jpg'

const FALLBACK_COVERS = [fallbackCoast, fallbackMount, fallbackCity]

export default {
  components: { MySvgIcon, backTop, MobileArticleList },
  data() {
    return {
      isMobile: false,
      articles: [],
      searchQuery: '',
      selectedCategory: '',
      categories: [],
      loading: true,
      ImageUrl: this.$store.state.ImageUrl,
      topColor: '#22d3ee',
      fallbackCovers: FALLBACK_COVERS,
      fallbackCover: fallbackCoast
    };
  },
  created() {
    this.fetchCategoryList();
    this.checkIsMobile();
    window.addEventListener("resize", this.checkIsMobile);
  },
  destroyed() {
    window.removeEventListener("resize", this.checkIsMobile);
  },
  computed: {
    categoryNames() {
      const categoryMap = {};
      this.categories.forEach(category => { categoryMap[category.id] = category.name; });
      return categoryMap;
    }
  },
  methods: {
    checkIsMobile() {
      this.isMobile = window.innerWidth < 768;
    },
    coverOf(article) {
      const stub = FALLBACK_COVERS[(article.id || 0) % FALLBACK_COVERS.length];
      if (!article.image_path) return stub;
      if (/^https?:\/\//.test(article.image_path)) return article.image_path;
      return this.ImageUrl + article.image_path;
    },
    // 老数据里的封面文件已随服务器丢失，加载失败时退回本地素材
    onImgError(e) {
      if (e.target.dataset.fallback) return;
      e.target.dataset.fallback = '1';
      const idx = (e.target.alt || '').length % FALLBACK_COVERS.length;
      e.target.src = FALLBACK_COVERS[idx];
    },
    fetchCategoryList() {
      getCategoriesList()
        .then(res => {
          if (res.status === 200) {
            this.categories = res.data.categories;
            this.filterByCategory();
          }
        })
        .catch(err => console.log(err, 'axios报错'));
    },
    normalize(list) {
      return list.map(item => ({
        id: item.id,
        category: this.categoryNames[item.category],
        image_path: item.image_path,
        publish_date: item.formatted_publish_date,
        title: item.title,
        Introduction: item.Introduction
      }));
    },
    navigateToArticle(articleId) {
      this.$router.push({ name: 'ArticleShow', params: { id: articleId } });
    },
    searchArticle() {
      this.loading = true;
      searchArticles({ searchQuery: this.searchQuery })
        .then(res => {
          if (res.status === 200) this.articles = this.normalize(res.data.articles);
        })
        .catch(error => console.error('获取文章列表失败', error))
        .finally(() => { this.loading = false; });
    },
    filterByCategory() {
      this.loading = true;
      getart({ category: parseInt(this.selectedCategory) })
        .then(res => {
          if (res.status === 200) this.articles = this.normalize(res.data.articles);
        })
        .catch(error => console.error('获取文章列表失败', error))
        .finally(() => { this.loading = false; });
    },
    resetFilter() {
      this.searchQuery = '';
      this.selectedCategory = '';
      this.filterByCategory();
    },
    truncateContent(Introduction) {
      const text = Introduction || '';
      const maxLength = 60;
      return text.length <= maxLength ? text : text.slice(0, maxLength) + '...';
    }
  }
}
</script>

<style lang="less" scoped>
.page {
  padding-top: calc(var(--header-h) + 40px);
  padding-bottom: 40px;
  min-height: 100vh;
}

.mobile-body {
  width: 100%;
  padding-top: var(--header-h);
}

.page-head {
  margin-bottom: 28px;
}

.page-title {
  margin: 10px 0 6px;
  font-size: clamp(26px, 3.4vw, 40px);
  letter-spacing: 0.14em;
  color: #eefbff;
  text-shadow: 0 0 24px rgba(34, 211, 238, 0.3);
}

.page-desc {
  margin: 0;
  font-size: 13px;
  color: var(--text-mute);
}

.archive {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 26px;
  align-items: start;
}

/* 列表 */
.list-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.state {
  padding: 40px 20px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  color: var(--text-mute);
  border: 1px dashed rgba(34, 211, 238, 0.22);
}

.card {
  position: relative;
  display: flex;
  gap: 18px;
  padding: 16px 44px 16px 16px;
  cursor: pointer;
  overflow: hidden;

  &__index {
    position: absolute;
    top: 10px;
    right: 12px;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.12em;
    color: rgba(34, 211, 238, 0.45);
  }

  &__cover {
    position: relative;
    flex: none;
    width: 190px;
    height: 124px;
    overflow: hidden;
    border: 1px solid rgba(34, 211, 238, 0.16);
    background: #0a1220;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      filter: saturate(0.85) contrast(1.05) brightness(0.9);
      transition: transform 0.55s ease, filter 0.4s ease;
    }
  }

  &:hover &__cover img {
    transform: scale(1.06);
    filter: saturate(1.05) brightness(1);
  }

  &__body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 8px;
  }

  &__title {
    margin: 0;
    font-size: 17px;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: #e8f6ff;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color 0.2s ease, text-shadow 0.2s ease;
  }

  &:hover &__title {
    color: #9beeff;
    text-shadow: 0 0 16px rgba(34, 211, 238, 0.45);
  }

  &__intro {
    margin: 0;
    font-size: 13px;
    color: var(--text-mute);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 12px;
    font-family: var(--font-mono);
    font-size: 11px;

    .chip {
      padding: 2px 8px;
      color: #8fe6f7;
      background: rgba(34, 211, 238, 0.1);
      border: 1px solid rgba(34, 211, 238, 0.28);
    }

    .date {
      letter-spacing: 0.1em;
      color: var(--text-mute);
    }
  }

  &__arrow {
    position: absolute;
    right: 16px;
    bottom: 14px;
    font-size: 13px;
    color: rgba(34, 211, 238, 0.5);
    transition: transform 0.25s ease, color 0.25s ease;
  }

  &:hover &__arrow {
    color: var(--cyan);
    transform: translateX(4px);
  }
}

/* 侧栏 */
.side-col {
  position: sticky;
  top: calc(var(--header-h) + 20px);
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.side__body {
  padding: 16px;
}

.field {
  display: block;
  margin-bottom: 14px;

  &__label {
    display: block;
    margin-bottom: 6px;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.18em;
    color: var(--text-mute);
  }

  &__input {
    width: 100%;
    padding: 9px 11px;
    font-family: var(--font-display);
    font-size: 13px;
    color: var(--text);
    background: rgba(4, 10, 18, 0.85);
    border: 1px solid var(--line);
    outline: none;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &:focus {
      border-color: var(--cyan);
      box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.3), 0 0 18px -6px rgba(34, 211, 238, 0.7);
    }

    &::placeholder {
      color: var(--text-mute);
    }

    option {
      background: #0a1220;
      color: var(--text);
    }
  }
}

.side__actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;

  .hud-btn {
    flex: 1;
    justify-content: center;
    padding: 9px 0;
  }
}

.hud-btn--plain {
  color: var(--text-dim);
  border-color: rgba(143, 161, 184, 0.3);
  background: transparent;

  &:hover {
    color: #04080f;
    background: var(--text-dim);
    box-shadow: none;
  }
}

.side__stats {
  list-style: none;
  margin: 18px 0 0;
  padding: 14px 0 0;
  border-top: 1px solid rgba(34, 211, 238, 0.12);

  li {
    display: flex;
    justify-content: space-between;
    padding: 5px 0;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.08em;
    color: var(--text-mute);

    b {
      color: var(--cyan);
      font-weight: 500;
    }
  }
}

.svg-panel {
  padding: 10px;
  overflow: hidden;
}

/* 响应式 */
@media (max-width: 1080px) {
  .archive {
    grid-template-columns: minmax(0, 1fr);
  }

  .side-col {
    position: static;
    order: -1;
    flex-direction: row;
    align-items: stretch;

    .side {
      flex: 1;
    }

    .svg-panel {
      display: none;
    }
  }
}

@media (max-width: 640px) {
  .card {
    flex-direction: column;
    padding: 14px;

    &__cover {
      width: 100%;
      height: 150px;
    }

    &__arrow {
      display: none;
    }
  }

  .side-col {
    flex-direction: column;
  }

  .page {
    padding-top: calc(var(--header-h) + 24px);
  }
}
</style>