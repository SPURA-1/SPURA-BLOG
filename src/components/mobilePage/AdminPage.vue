<template>
  <div class="m-home">
    <!-- 头部图片走马灯 -->
    <div class="hero">
      <el-carousel
        :interval="4200"
        arrow="hover"
        indicator-position="none"
        height="198px"
      >
        <el-carousel-item
          v-for="(image, index) in carouselImages"
          :key="index"
        >
          <div class="hero-slide">
            <img
              :src="ImageUrl + image"
              alt=""
              @error="onHeroError($event, index)"
            >
          </div>
        </el-carousel-item>
      </el-carousel>
      <div class="hero-mask">
        <span class="hero-tag">SYS // 01 HOME</span>
        <h1 class="hero-title">SPURA<span>//BLOG</span></h1>
        <p class="hero-sub">技术手记 · 前端 / 后端 / 折腾记录</p>
      </div>
    </div>

    <!-- 文字描述 -->
    <div class="panel">
      <span class="panel-label">// INTRO</span>
      <p class="intro">
        欢迎来到我的个人博客！这里是我分享思考、学习和经验的地方。我将在这里发布关于技术、生活、学术等方面的文章。希望我的分享能够为你提供一些有价值的信息，并激发更多的思考。
      </p>
    </div>

    <!-- 最近文章 -->
    <div class="panel">
      <span class="panel-label">// RECENT POSTS</span>
      <div class="post-list">
        <div
          class="post-row"
          v-for="(post, index) in recentPosts"
          :key="index"
          @click="navigateToArticle(post.id)"
        >
          <span class="post-idx">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="post-title">{{ post.title }}</span>
          <span class="post-date">{{ post.date }}</span>
        </div>
        <div v-if="!recentPosts.length" class="post-empty">// 暂无文章数据</div>
      </div>
    </div>

    <!-- 能力雷达 -->
    <div class="panel">
      <span class="panel-label">// CAPABILITY</span>
      <BasicRadarChart :chartData="chartData" chartHeight="15rem" />
    </div>

    <div class="panel">
      <span class="panel-label">// CONTACT</span>
      <p class="intro">
        如果你有任何问题、建议或想法，欢迎留言。谢谢你的光临，希望你在这里找到有趣和有益的内容！
      </p>
    </div>
  </div>
</template>

<script>
import { getNewArticlesTwo } from '@/api/ArticleList.api';
import { getlandscapeImages } from '@/api/homePage.api';
import BasicRadarChart from '@/components/ECharts/BasicRadarChart.vue';
import fallbackCoast from '@/assets/scifi/coast.jpg';
import fallbackCity from '@/assets/scifi/city.jpg';
import fallbackMount from '@/assets/scifi/mount.jpg';
const HERO_FALLBACKS = [fallbackCoast, fallbackCity, fallbackMount];
export default {
  components: {
    BasicRadarChart
  },
  data() {
    return {
      ImageUrl: this.$store.state.ImageUrl,
      // 图片走马灯的图片数组
      carouselImages: [],
      recentPosts: [],
      chartData: {
        legendData: ['Allocated Budget', 'Actual Spending'],
        indicator: [
          { name: '分析能力', max: 500 },
          { name: '沟通能力', max: 500 },
          { name: '团队合作', max: 500 },
          { name: '解决问题能力', max: 500 },
          { name: '创新思维', max: 500 },
          { name: '学习能力', max: 500 }
        ],
        seriesName: 'Budget vs spending',
        seriesData: [
          {
            value: [250, 250, 250, 250, 250, 250],
            name: '平均'
          },
          {
            value: [500, 500, 500, 500, 500, 500],
            name: '期望'
          }
        ]
      }
    };
  },
  created() {
    // 获取用户列表页面
    this.getImagesList();
    // 获取最近发布的三篇文章
    this.getReportListData();
  },
  methods: {
    onHeroError(e, index = 0) {
      const el = e.target;
      if (el.dataset.fallback) return;
      el.dataset.fallback = '1';
      el.src = HERO_FALLBACKS[index % HERO_FALLBACKS.length];
    },
    // 获取跑马灯照片
    getImagesList() {
      getlandscapeImages()
        .then(res => {
          if (res.status === 200) {
            console.log(res.data.images, 'ssssssss');
            this.carouselImages = res.data.images.map(image => image.image_path);
          } else {
            console.log('报错');
          }
        })
        .catch((error) => {
          console.log(error);
        });
    },
    // 获取最近发布的三篇文章
    getReportListData() {
      getNewArticlesTwo()
        .then(res => {
          if (res.status === 200) {
            const ArtList = res.data.articles;
            this.recentPosts = ArtList.map(item => ({
              id: item.id,
              title: item.title,
              date: item.formatted_publish_date,
            }));
          } else {
            console.log('报错');
          }
        })
        .catch(err => {
          console.log(err, 'AXIOS报错');
        })
    },
    // 页面跳转
    navigateToArticle(articleId) {
      // 在这里添加页面跳转逻辑，使用 router.push() 或类似方法进行导航
      // 例如：this.$router.push(`/article/${articleId}`);
      this.$router.push({ name: 'ArticleShow', params: { id: articleId } });
    },
  }
};
</script>

<style lang="less" scoped>
.m-home {
  padding: calc(var(--header-h) + 12px) 12px 28px;
  max-width: 720px;
  margin: 0 auto;
}

.hero {
  position: relative;
  height: 198px;
  margin-bottom: 14px;
  overflow: hidden;
  border: 1px solid rgba(34, 211, 238, 0.2);

  ::v-deep .el-carousel,
  ::v-deep .el-carousel__container {
    height: 198px;
  }

  ::v-deep .el-carousel__arrow {
    width: 26px;
    height: 26px;
    background: rgba(4, 8, 16, 0.6);
    border: 1px solid rgba(34, 211, 238, 0.3);
    font-size: 12px;
  }
}

.hero-slide {
  width: 100%;
  height: 100%;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: saturate(0.85) brightness(0.7);
  }
}

.hero-mask {
  position: absolute;
  inset: auto 0 0 0;
  z-index: 3;
  padding: 12px 14px;
  background: linear-gradient(180deg, transparent, rgba(4, 6, 12, 0.94));
  pointer-events: none;
}

.hero-tag {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.18em;
  color: var(--cyan);
}

.hero-title {
  margin: 4px 0 2px;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #eaf9ff;

  span {
    color: var(--cyan);
    font-weight: 400;
  }
}

.hero-sub {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.1em;
  color: var(--text-mute);
}

.panel {
  position: relative;
  margin-bottom: 12px;
  padding: 16px 14px 16px;
  background: rgba(9, 16, 28, 0.76);
  border: 1px solid rgba(34, 211, 238, 0.14);
  border-top: 2px solid rgba(34, 211, 238, 0.42);
  clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px);
}

.panel-label {
  display: block;
  margin-bottom: 10px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.16em;
  color: rgba(34, 211, 238, 0.75);
}

.intro {
  margin: 0;
  text-indent: 1em;
  font-size: 13.5px;
  line-height: 1.9;
  color: var(--text-dim);
}

.post-list {
  display: flex;
  flex-direction: column;
}

.post-row {
  display: grid;
  grid-template-columns: 26px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 11px 2px;
  border-bottom: 1px dashed rgba(120, 165, 210, 0.16);
  cursor: pointer;
  transition: background 0.2s ease, padding-left 0.2s ease;

  &:last-child {
    border-bottom: none;
  }

  &:active,
  &:hover {
    background: rgba(34, 211, 238, 0.07);
    padding-left: 6px;
  }
}

.post-idx {
  font-family: var(--font-mono);
  font-size: 11px;
  color: rgba(34, 211, 238, 0.7);
}

.post-title {
  font-size: 13.5px;
  line-height: 1.5;
  color: #e2f2ff;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.post-date {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--text-mute);
  white-space: nowrap;
}

.post-empty {
  padding: 10px 0;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-mute);
}
</style>