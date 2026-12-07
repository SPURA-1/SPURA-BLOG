<template>
  <div>
    <!-- 下划线 -->
    <div class="separator"></div>
    <!-- 文字描述 -->
    <el-card class="card">
      <div class="description">
        <p>
          &emsp;欢迎来到我的个人博客！这里是我分享思考、学习和经验的地方。我将在这里发布关于技术、生活、学术等方面的文章。希望我的分享能够为你提供一些有价值的信息，并激发更多的思考。
        </p>
      </div>
    </el-card>
    <!-- 最近文章 -->
    <el-card class="card">
      <div class="articles">
        <div v-for="article in articles" :key="article.id" class="article" @click="navigateToArticle(article.id)">
          <div class="image-container">
            <img
              class="image_cover"
              :src="coverSrc(article) || FALLBACK_COVERS[article.id % 3]"
              alt="文章图片"
              @error="onCoverError($event, article)"
            />
          </div>
          <div class="article-details">
            <h2>{{ article.title }}</h2>
            <p class="article-content">{{ truncateContent(article.Introduction) }}</p>
            <div class="article-meta">
              <p class="cat" v-if="article.category">{{ article.category }}</p>
              <p class="date">{{ article.publish_date }}</p>
            </div>
          </div>
        </div>
      </div>
    </el-card>
    <el-card class="card">
      <div class="description">
        <p>
          &emsp;如果你有任何问题、建议或想法，欢迎留言。谢谢你的光临，希望你在这里找到有趣和有益的内容！
        </p>
      </div>
    </el-card>
  </div>
</template>

<script>
import { getart, getCategoriesList, searchArticles } from '@/api/ArticleList.api'
import coverCity from '@/assets/scifi/city.jpg'
import coverCoast from '@/assets/scifi/coast.jpg'
import coverMount from '@/assets/scifi/mount.jpg'
const FALLBACK_COVERS = [coverCoast, coverMount, coverCity]
export default {
  components: {

  },
  data() {
    return {
      FALLBACK_COVERS,
      ImageUrl: this.$store.state.ImageUrl,
      // 图片走马灯的图片数组
      carouselImages: [],
      recentPosts: [],
      articles: [],
      categories: [], // 从后端获取文章分类列表
      selectedCategory: '',
    };
  },
  created() {
    // 获取文章
    this.filterByCategory();
  },
  computed: {
    categoryNames() {
      const categoryMap = {}; // 使用一个对象来存储分类 id 到名称的映射
      this.categories.forEach(category => {
        categoryMap[category.id] = category.name;
      });
      return categoryMap;
    }
  },
  methods: {
    coverSrc(article) {
      return article && article.image_path ? this.ImageUrl + article.image_path : ''
    },
    onCoverError(e, article) {
      const el = e.target
      if (el.dataset.fallback === '2') return
      if (el.dataset.fallback === '1') {
        el.dataset.fallback = '2'
        el.style.display = 'none'
        return
      }
      el.dataset.fallback = '1'
      el.src = FALLBACK_COVERS[(Number(article && article.id) || 0) % FALLBACK_COVERS.length]
    },
    // 获取分类列表
    fetchCategoryList() {
      getCategoriesList()
        .then(res => {
          if (res.status === 200) {
            this.categories = res.data.categories;
            this.filterByCategory();
          } else {
            console.log('报错');
          }
        })
        .catch(err => {
          console.log(err, 'axios报错');
        })
    },
    // 根据分类筛选文章
    filterByCategory() {
      const searchCategory = { category: parseInt(this.selectedCategory) }
      getart(searchCategory)
        .then(res => {
          if (res.status === 200) {
            const articles = res.data.articles;
            console.log(articles, 'ss');
            this.articles = articles.map(item => ({
              id: item.id,
              category: this.categoryNames[item.category],
              // content: item.content,
              image_path: item.image_path,
              publish_date: item.formatted_publish_date,
              title: item.title,
              Introduction: item.Introduction
            }));
          } else {
            console.log('报错');
          }
        })
        .catch(error => {
          console.error('获取文章列表失败', error);
        });
    },
    // 页面跳转
    navigateToArticle(articleId) {
      // 在这里添加页面跳转逻辑，使用 router.push() 或类似方法进行导航
      // 例如：this.$router.push(`/article/${articleId}`);
      this.$router.push({ name: 'ArticleShow', params: { id: articleId } });
    },
    truncateContent(Introduction) {
      const maxLength = 40; // 限制内容显示的最大长度
      if (Introduction.length <= maxLength) {
        return Introduction;
      } else {
        return Introduction.slice(0, maxLength) + '...';
      }
    }
  }
};
</script>


<style lang="less" scoped>
.separator {
  margin: 16px auto;
  height: 1px;
  width: 88%;
  background: linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.45), transparent);
}

.card {
  width: 92%;
  margin: 0 auto 12px;
  background: rgba(9, 16, 28, 0.78) !important;
  border: 1px solid rgba(34, 211, 238, 0.16) !important;
  border-radius: 0 !important;
  box-shadow: none !important;

  ::v-deep .el-card__body {
    padding: 16px 14px;
  }
}

.description {
  padding: 0;
  font-size: 13.5px;
  line-height: 1.85;
  color: var(--text-dim);

  p {
    margin: 0 0 0.8em;
    text-indent: 1em;

    &:last-child {
      margin-bottom: 0;
    }
  }
}

.articles {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.article {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgba(6, 12, 22, 0.8);
  border: 1px solid rgba(34, 211, 238, 0.14);
  cursor: pointer;
  transition: border-color 0.25s ease, background 0.25s ease, transform 0.25s ease;

  &:hover {
    background: rgba(34, 211, 238, 0.07);
    border-color: rgba(34, 211, 238, 0.38);
    transform: translateY(-2px);
  }
}

.image-container {
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #0a1220;
}

.image_cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.9) brightness(0.9);
}

.article-details {
  padding: 12px 14px 14px;

  h2 {
    margin: 0 0 6px;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.45;
    color: #e6f7ff;
  }
}

.article-content {
  margin: 0 0 8px;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--text-mute);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 18px;

  p {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 10.5px;
    letter-spacing: 0.06em;
    color: var(--text-mute);
  }

  .cat {
    padding: 2px 8px;
    font-size: 10px;
    color: #8fe6f7;
    background: rgba(34, 211, 238, 0.1);
    border: 1px solid rgba(34, 211, 238, 0.26);
  }

  .date {
    margin-left: auto;
  }
}
</style>