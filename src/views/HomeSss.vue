<template>
  <div :class="{ drag: dragging }" class="home">
    <div class="sc-container">
      <div class="home__intro">
        <p class="hud-label">DASHBOARD · DRAGGABLE</p>
        <h2 class="home__title">工作台</h2>
        <p class="home__hint">拖动标题栏即可调整模块顺序，布局会记在这台设备上。</p>
      </div>

      <div class="layout-container">
        <div v-for="(item, key) in mainData" :key="key" :class="['col', key]">
          <draggable v-bind="dragOptions" class="list-group" :list="item" @end="onEnd" @start="onStart">
            <transition-group name="list">
              <div
                v-for="(element, index) in item"
                :key="element.id"
                class="list-group-item hud-panel hud-panel--hover"
              >
                <div class="drag-handle">
                  <span class="drag-handle__idx">{{ String(index + 1).padStart(2, '0') }}</span>
                  <span class="drag-handle__title">{{ element.title }}</span>
                  <span class="drag-handle__line"></span>
                  <span class="drag-handle__grip" aria-hidden="true">
                    <i></i><i></i><i></i><i></i><i></i><i></i>
                  </span>
                </div>
                <div class="component-box">
                  <component :is="element.name" />
                </div>
              </div>
            </transition-group>
          </draggable>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import draggable from "vuedraggable";
import { timeline, calendar, carousel, imgs, KonList } from "../components/DragComponents";

export default {
  components: { draggable, timeline, calendar, carousel, imgs, KonList },
  data() {
    return {
      dragging: false,
      componentList: [
        { name: "KonList", title: "追番地址", id: "5" },
        { name: "imgs", title: "最强剧作", id: "4" },
        { name: "timeline", title: "时间线", id: "2" },
        { name: "carousel", title: "风景", id: "1" },
        { name: "calendar", title: "日历", id: "3" }
      ],
      layout: {
        left: ["5", "4"],
        right: ["2", "1", "3"]
      },
      mainData: {}
    };
  },
  created() {
    window.scrollTo(0, 0);
  },
  computed: {
    dragOptions() {
      return {
        animation: 200,
        handle: ".drag-handle",
        group: "description",
        ghostClass: "ghost",
        chosenClass: "sortable",
        forceFallback: true
      };
    }
  },
  mounted() {
    this.getLayout();
  },
  methods: {
    onStart() {
      this.dragging = true;
    },
    onEnd() {
      this.dragging = false;
      this.setLayout();
    },
    getLayout() {
      let myLayout = JSON.parse(window.localStorage.getItem("kon"));
      if (!myLayout || Object.keys(myLayout).length === 0) myLayout = this.layout;
      const newLayout = {};
      for (const side in myLayout) {
        newLayout[side] = myLayout[side]
          .map(i => this.componentList.find(c => c.id === i))
          .filter(Boolean);
      }
      this.mainData = newLayout;
    },
    setLayout() {
      const res = {};
      for (const side in this.mainData) {
        res[side] = this.mainData[side].map(i => i.id);
      }
      window.localStorage.setItem("kon", JSON.stringify(res));
    }
  }
};
</script>

<style lang="scss" scoped>
.home__intro {
  margin-bottom: 26px;
}

.home__title {
  margin: 10px 0 6px;
  font-size: clamp(24px, 3vw, 34px);
  letter-spacing: 0.14em;
  color: #eefbff;
  text-shadow: 0 0 22px rgba(34, 211, 238, 0.3);
}

.home__hint {
  margin: 0;
  font-size: 13px;
  color: var(--text-mute);
}

.layout-container {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 420px;
  gap: 24px;
  align-items: start;
}

.col {
  min-width: 0;
}

.list-group-item {
  margin-bottom: 22px;
  overflow: hidden;
}

.component-box {
  padding: 18px;
}

/* 拖动条 = 面板头 */
.drag-handle {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 44px;
  padding: 0 16px;
  cursor: grab;
  border-bottom: 1px solid rgba(34, 211, 238, 0.14);
  background: linear-gradient(90deg, rgba(34, 211, 238, 0.1), transparent 72%);
  user-select: none;

  &:active {
    cursor: grabbing;
  }

  &__idx {
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.16em;
    color: var(--cyan);
    opacity: 0.85;
  }

  &__title {
    font-size: 14px;
    letter-spacing: 0.12em;
    color: #cfe9f7;
  }

  &__line {
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, rgba(34, 211, 238, 0.42), transparent);
  }

  &__grip {
    display: grid;
    grid-template-columns: repeat(3, 2px);
    grid-auto-rows: 2px;
    gap: 2px;
    opacity: 0.5;

    i {
      width: 2px;
      height: 2px;
      background: var(--cyan);
    }
  }
}

.drag .component-box {
  display: none;
}

.list-enter-active {
  transition: all 0.3s ease;
}

.list-enter,
.list-leave-to {
  opacity: 0.4;
}

.sortable {
  border-color: rgba(34, 211, 238, 0.55) !important;

  .component-box {
    display: none;
    height: 0;
  }
}

.ghost {
  opacity: 0.45;

  .drag-handle {
    background: rgba(34, 211, 238, 0.2);
  }
}

.list-group > span {
  display: block;
  min-height: 16px;
}

@media (max-width: 1100px) {
  .layout-container {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .col.right {
    max-width: none;
  }
}

@media (max-width: 640px) {
  .component-box {
    padding: 14px;
  }

  .list-group-item {
    margin-bottom: 16px;
  }
}
</style>