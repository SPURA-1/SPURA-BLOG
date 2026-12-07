<template>
  <div class="scenery">
    <el-carousel class="scenery__carousel" arrow="never" :interval="5200" height="100%">
      <el-carousel-item v-for="(item, index) in imgs" :key="index">
        <div class="scenery__slide">
          <img :src="item.src" :alt="item.title">
          <div class="scenery__meta">
            <span class="hud-label">{{ item.code }}</span>
            <p>{{ item.title }}</p>
          </div>
          <span class="scenery__idx">{{ String(index + 1).padStart(2, '0') }} / {{ String(imgs.length).padStart(2, '0') }}</span>
        </div>
      </el-carousel-item>
    </el-carousel>
  </div>
</template>

<script>
// 使用本地素材，避免外链图片失效导致大片留白
import city from '@/assets/scifi/city.jpg'
import coast from '@/assets/scifi/coast.jpg'
import mount from '@/assets/scifi/mount.jpg'

export default {
  data() {
    return {
      imgs: [
        { src: city, title: '霓虹街区 · 夜行', code: 'SCENE 01' },
        { src: coast, title: '数字海岸 · 日落', code: 'SCENE 02' },
        { src: mount, title: '全息山脉 · 远望', code: 'SCENE 03' }
      ]
    };
  }
};
</script>

<style scoped>
.scenery {
  position: relative;
  height: 260px;
  overflow: hidden;
  border: 1px solid rgba(34, 211, 238, 0.18);
}

.scenery__carousel {
  height: 100%;
}

.scenery__slide {
  position: relative;
  width: 100%;
  height: 100%;
}

.scenery__slide img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.9) contrast(1.06) brightness(0.92);
}

.scenery__slide::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(34, 211, 238, 0.12), transparent 32%),
    linear-gradient(0deg, rgba(4, 7, 13, 0.78), transparent 52%);
  pointer-events: none;
}

.scenery__meta {
  position: absolute;
  left: 16px;
  bottom: 14px;
  z-index: 2;

  p {
    margin: 6px 0 0;
    font-size: 14px;
    letter-spacing: 0.08em;
    color: #eafcff;
    text-shadow: 0 0 16px rgba(0, 0, 0, 0.8);
  }
}

.scenery__idx {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 2;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.18em;
  color: rgba(234, 252, 255, 0.85);
}

@media (max-width: 640px) {
  .scenery {
    height: 190px;
  }
}
</style>