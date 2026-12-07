<template>
  <div class="feature">
    <div class="feature__frame">
      <img :src="img" alt="featured" class="feature__img">
      <span class="feature__corner feature__corner--tl"></span>
      <span class="feature__corner feature__corner--br"></span>
      <div class="feature__caption">
        <span class="hud-label">FEATURED WORK</span>
        <p>个人偏爱的一帧画面，留作页面的呼吸感。</p>
      </div>
    </div>
  </div>
</template>

<script>
import cover from '@/assets/scifi/mount.jpg'

export default {
  data() {
    return {
      img: cover
    };
  }
};
</script>

<style scoped>
.feature__frame {
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(34, 211, 238, 0.18);
  aspect-ratio: 16 / 10;
  background: #0a1220;
}

@supports not (aspect-ratio: 1) {
  .feature__frame {
    height: 0;
    padding-bottom: 62.5%;
  }
}

.feature__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  filter: saturate(0.9) contrast(1.05);
  transition: transform 0.7s ease;
}

.feature__frame:hover .feature__img {
  transform: scale(1.03);
}

.feature__corner {
  position: absolute;
  width: 22px;
  height: 22px;
  border: 1px solid var(--cyan);
  opacity: 0.75;

  &--tl {
    left: 8px;
    top: 8px;
    border-right: 0;
    border-bottom: 0;
  }

  &--br {
    right: 8px;
    bottom: 8px;
    border-left: 0;
    border-top: 0;
  }
}

.feature__caption {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 26px 18px 16px;
  background: linear-gradient(180deg, transparent, rgba(4, 7, 13, 0.92));

  p {
    margin: 8px 0 0;
    font-size: 13px;
    color: #b9cbdd;
  }
}

.lazy-load {
  background: url("data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=") no-repeat center center;
  background-color: #0a1220;
}
</style>