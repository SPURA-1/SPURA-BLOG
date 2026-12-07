<template>
  <div>
    <el-row :gutter="16">
      <el-col :xs="24" :sm="12" :md="8" v-for="(o, index) in dataList" :key="index">
        <a :href="o.url" target="_blank" rel="noopener" class="bangumi">
          <div class="bangumi__cover">
            <img :src="o.cover" :alt="o.title">
            <span class="bangumi__scan"></span>
            <span class="bangumi__tag">{{ String(index + 1).padStart(2, '0') }}</span>
          </div>
          <div class="bangumi__title">{{ o.title }}</div>
        </a>
      </el-col>
    </el-row>
  </div>
</template>

<script>
// 封面统一用本地素材，外链图在国内网络下经常挂掉
import p1 from '@/assets/scifi/poster-1.jpg'
import p2 from '@/assets/scifi/poster-2.jpg'
import p3 from '@/assets/scifi/poster-3.jpg'

export default {
  name: "KonList",
  data() {
    return {
      dataList: [
        {
          url: "https://search.bilibili.com/all?keyword=%E7%A5%9E%E7%A7%98%E5%8D%9A%E5%A3%AB&from_source=webtop_search&spm_id_from=666.19&search_source=2",
          title: "神秘博士",
          cover: p1
        },
        {
          url: "https://www.bilibili.com/bangumi/play/ss5448?spm_id_from=333.337.0.0",
          title: "洛基",
          cover: p2
        },
        {
          url: "https://search.bilibili.com/all?keyword=%E7%A5%9E%E7%A7%98%E5%8D%9A%E5%A3%AB&from_source=webtop_search&spm_id_from=666.19&search_source=2",
          title: "博士之日",
          cover: p3
        }
      ]
    };
  }
};
</script>

<style scoped>
.bangumi {
  display: block;
  margin-bottom: 16px;
  text-decoration: none;
}

.bangumi__cover {
  position: relative;
  width: 100%;
  height: auto;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: #0a1220;
  border: 1px solid rgba(34, 211, 238, 0.18);
}

.bangumi__cover img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.85) contrast(1.05) brightness(0.9);
  transition: transform 0.5s ease, filter 0.4s ease;
}

.bangumi:hover .bangumi__cover img {
  transform: scale(1.06);
  filter: saturate(1.1) brightness(1);
}

.bangumi__scan {
  position: absolute;
  left: -40%;
  top: 0;
  width: 40%;
  height: 100%;
  background: linear-gradient(100deg, transparent, rgba(34, 211, 238, 0.35), transparent);
  transform: skewX(-18deg);
  opacity: 0;
  pointer-events: none;
}

.bangumi:hover .bangumi__scan {
  opacity: 1;
  animation: sweep 0.9s ease;
}

@keyframes sweep {
  from { left: -40%; }
  to { left: 110%; }
}

.bangumi__tag {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 6px;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--cyan);
  background: rgba(4, 8, 15, 0.75);
  border: 1px solid rgba(34, 211, 238, 0.35);
}

.bangumi__title {
  padding: 9px 2px 0;
  font-size: 14px;
  letter-spacing: 0.06em;
  color: #cfe3f5;
  text-align: center;
  transition: color 0.2s ease, text-shadow 0.2s ease;
}

.bangumi:hover .bangumi__title {
  color: #9beeff;
  text-shadow: 0 0 14px rgba(34, 211, 238, 0.5);
}

.lazy-load {
  background: url("data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=") no-repeat center center;
  background-color: #0a1220;
}
</style>