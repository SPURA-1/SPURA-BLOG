<template>
  <div class="block">
    <el-timeline v-if="activities.length">
      <el-timeline-item
        v-for="(activity, index) in activities"
        :key="index"
        :timestamp="activity.timestamp"
        placement="top"
      >
        <router-link
          v-if="activity.id"
          class="block__link"
          :to="{ name: 'ArticleShow', params: { id: activity.id } }"
        >{{ activity.title }}</router-link>
        <span v-else class="block__link">{{ activity.title }}</span>
      </el-timeline-item>
    </el-timeline>
    <p v-else class="block__empty">正在同步文章索引...</p>
  </div>
</template>

<script>
import { getNewArticlesTwo } from '@/api/ArticleList.api';
export default {
  data() {
    return {
      activities: []
    };
  },
  created() {
    this.getReportListData();
  },
  methods: {
    getReportListData() {
      getNewArticlesTwo()
        .then(res => {
          if (res.status === 200) {
            const ArtList = res.data.articles;
            this.activities = ArtList.map(item => ({
              id: item.id,
              title: item.title,
              timestamp: item.formatted_publish_date
            }));
          }
        })
        .catch(err => {
          console.log(err, 'AXIOS报错');
        })
    }
  }
};
</script>

<style scoped>
.block__link {
  display: inline-block;
  font-size: 14px;
  color: #cfe3f5;
  text-decoration: none;
  transition: color 0.2s ease, text-shadow 0.2s ease;
}

.block__link:hover {
  color: #9beeff;
  text-shadow: 0 0 14px rgba(34, 211, 238, 0.55);
}

.block__empty {
  margin: 6px 0;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--text-mute);
}
</style>