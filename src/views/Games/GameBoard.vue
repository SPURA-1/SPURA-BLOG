<template>
  <div class="page">
    <div class="sc-container">
      <header class="page-head">
        <p class="hud-label">ARCADE · {{ String(games.length).padStart(2, '0') }} MODULES</p>
        <h1 class="page-title">游戏厅</h1>
        <p class="page-desc">悬停查看模块说明，点击封面直接载入游戏。</p>
      </header>

      <div class="game_page">
        <div class="game_area">
          <div
            class="game_container hud-panel hud-panel--hover"
            v-for="(game, index) in games"
            :key="game.id"
            @mouseover="showDescription(game)"
            @touchstart="handleTouchStart(game)"
            @touchend="handleTouchEnd()"
            @click="showGame(game)"
          >
            <div class="game_cover">
              <img :src="ImageUrl + game.cover" alt="Game Cover" @error="onImgError($event, index)">
              <span class="game_cover__play">PLAY</span>
            </div>
            <div class="game_name">{{ game.name }}</div>
          </div>

          <div v-if="!games.length" class="empty">正在同步游戏模块...</div>
        </div>

        <div class="description_area hud-panel" v-if="selectedGame && !isMobile">
          <div class="hud-head">
            <span class="hud-head__idx">BRIEF</span>
            <span class="hud-head__title">{{ selectedGame.name }}</span>
            <span class="hud-head__line"></span>
            <span class="hud-head__dot"></span>
          </div>
          <div class="description_container">
            <div class="game_description" v-html="selectedGame.description"></div>
            <p class="hint">// 点击封面载入全屏运行</p>
          </div>
        </div>

        <div class="description_area hud-panel" v-else-if="!isMobile">
          <div class="hud-head">
            <span class="hud-head__idx">BRIEF</span>
            <span class="hud-head__title">操作说明</span>
            <span class="hud-head__line"></span>
            <span class="hud-head__dot"></span>
          </div>
          <div class="description_container">
            <p class="hint">将光标移到左侧任意封面，即可在此查看游戏简介与技术说明。</p>
            <p class="hint">// 支持键盘方向键 / 触屏操作</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 游戏弹出界面 -->
    <transition name="game-popup">
      <div v-if="showGamePopup" class="game-popup">
        <div class="game-popup__bar">
          <span class="game-popup__title">{{ selectedGame.name }}</span>
          <button @click="closeGamePopup" class="close-button" type="button">✕</button>
        </div>
        <div class="gamebody">
          <component :is="selectedGame.componentName" />
        </div>
      </div>
    </transition>
    <div v-if="showGamePopup" class="overlay" @click="closeGamePopup"></div>
  </div>
</template>

<script>
import { getGamesList, FileUpdate, getTetrisGame } from '@/api/GameList.api'
import MarioGame from "@/views/Games/MarioGame.vue";
import TetrisGame from "@/views/Games/TetrisGame.vue";
import MarblesGame from "@/views/Games/MarblesGame.vue";
import fallbackPoster from '@/assets/scifi/poster-3.jpg'
import fallbackCity from '@/assets/scifi/city.jpg'
import fallbackMount from '@/assets/scifi/mount.jpg'

const FALLBACK_COVERS = [fallbackPoster, fallbackCity, fallbackMount]

export default {
  components: {
    MarioGame,
    TetrisGame,
    MarblesGame
  },
  data() {
    return {
      ImageUrl: this.$store.state.ImageUrl,
      games: [],
      selectedGame: null,
      touchStartTime: 0,
      isMobile: false,
      showGamePopup: false,
    };
  },
  created() {
    window.scrollTo(0, 0);
    this.getGamesALLList();
  },
  mounted() {
    this.isMobile = this.isMobileDevice();
  },
  methods: {
    getGamesALLList() {
      getGamesList()
        .then(res => {
          if (res.status === 200) {
            this.games = res.data.games
          }
        })
        .catch(err => {
          console.log(err, 'AXIOS');
        })
    },
    onImgError(e, index = 0) {
      if (e.target.dataset.fallback) return;
      e.target.dataset.fallback = '1';
      e.target.src = FALLBACK_COVERS[index % FALLBACK_COVERS.length];
    },
    showDescription(game) {
      if (!this.isMobile) {
        this.selectedGame = game;
      }
    },
    hideDescription() {
      this.selectedGame = null;
    },
    handleTouchStart(game) {
      if (this.isMobile) {
        this.touchStartTime = new Date().getTime();
        this.showDescription(game);
      }
    },
    handleTouchEnd() {
      if (this.isMobile) {
        const touchEndTime = new Date().getTime();
        setTimeout(() => {
          if (touchEndTime - this.touchStartTime > 100) {
            this.hideDescription();
          }
        }, 100);
      }
    },
    isMobileDevice() {
      return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );
    },
    showGame(game) {
      this.selectedGame = game;
      this.showGamePopup = true;
      this.stopScroll();
    },
    closeGamePopup() {
      this.showGamePopup = false;
      this.canScroll();
    },
    stopScroll() {
      var mo = function (e) { e.preventDefault(); };
      document.body.style.overflow = 'hidden';
      document.addEventListener("touchmove", mo, false);
    },
    canScroll() {
      var mo = function (e) { e.preventDefault(); };
      document.body.style.overflow = '';
      document.removeEventListener("touchmove", mo, false);
    },
  },
};
</script>

<style>
.page {
  padding-top: calc(var(--header-h) + 32px);
  padding-bottom: 40px;
  min-height: 100vh;
}

.page-head {
  margin-bottom: 24px;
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

.game_page {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 24px;
  align-items: start;
}

.game_area {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 16px;
  align-content: start;
}

.game_container {
  padding: 10px;
  cursor: pointer;
  transition: transform 0.3s ease, border-color 0.3s ease;
  transform-style: preserve-3d;
}

.game_container:hover {
  transform: translateY(-4px);
}

.game_cover {
  position: relative;
  overflow: hidden;
  aspect-ratio: 1 / 1;
  background: #0a1220;
  border: 1px solid rgba(34, 211, 238, 0.16);
}

.game_cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.9) brightness(0.85);
  transition: transform 0.5s ease, filter 0.4s ease;
}

.game_container:hover .game_cover img {
  transform: scale(1.06);
  filter: saturate(1.05) brightness(1);
}

.game_cover__play {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 13px;
  letter-spacing: 0.3em;
  color: #a5f3ff;
  background: rgba(4, 8, 16, 0.62);
  opacity: 0;
  transition: opacity 0.25s ease;
}

.game_container:hover .game_cover__play {
  opacity: 1;
}

.game_name {
  margin-top: 8px;
  font-size: 13px;
  letter-spacing: 0.04em;
  color: var(--text-dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty {
  grid-column: 1 / -1;
  padding: 50px 20px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  color: var(--text-mute);
  border: 1px dashed rgba(34, 211, 238, 0.2);
}

/* 说明栏 */
.description_area {
  position: sticky;
  top: calc(var(--header-h) + 20px);
  padding: 0 0 18px;
  overflow: hidden;
}

.description_container {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
}

.game_description {
  font-size: 13.5px;
  line-height: 1.85;
  color: var(--text);
  word-break: break-word;
}

.game_description h3 {
  margin: 0 0 10px;
  font-size: 17px;
  color: #d8f4ff;
}

.game_description a {
  color: var(--cyan);
}

.game_description img {
  max-width: 100%;
}

.hint {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 11.5px;
  line-height: 1.9;
  letter-spacing: 0.04em;
  color: var(--text-mute);
}

/* 弹出层 */
.overlay {
  position: fixed;
  inset: 0;
  z-index: 9998;
  background: rgba(2, 5, 10, 0.82);
  backdrop-filter: blur(3px);
}

.game-popup {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  width: min(1080px, 92vw);
  height: min(760px, 88vh);
  transform: translate(-50%, -50%);
  background: #060c16;
  border: 1px solid rgba(34, 211, 238, 0.35);
  box-shadow: 0 0 80px -20px rgba(34, 211, 238, 0.5), 0 30px 80px -30px #000;
}

.game-popup__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  border-bottom: 1px solid rgba(34, 211, 238, 0.2);
}

.game-popup__title {
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.16em;
  color: #9fe9f7;
}

.close-button {
  width: 26px;
  height: 26px;
  font-size: 13px;
  line-height: 1;
  color: var(--text-dim);
  cursor: pointer;
  background: transparent;
  border: 1px solid rgba(34, 211, 238, 0.3);
  transition: all 0.2s ease;
}

.close-button:hover {
  color: #04080f;
  background: var(--cyan);
}

.gamebody {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 12px;
}

.game-popup-enter-active,
.game-popup-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.game-popup-enter,
.game-popup-leave-to {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.94);
}

@media (max-width: 1080px) {
  .game_page {
    grid-template-columns: minmax(0, 1fr);
  }

  .description_area {
    position: static;
  }
}

@media (max-width: 640px) {
  .page {
    padding-top: calc(var(--header-h) + 20px);
  }

  .game_area {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .game-popup {
    width: 94vw;
    height: 86vh;
  }
}
</style>