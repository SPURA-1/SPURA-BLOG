<template>
  <div class="admin-mobile">
    <header
      class="mobile-header"
    >
      <span class="logo">SPURA<span class="logo-dim"> // ADMIN</span></span>
      <button
        class="menu-btn"
        @click="showMenu = !showMenu"
      >
        <span v-if="!showMenu">&#9776;</span>
        <span v-else>&#10005;</span>
      </button>
    </header>
    <nav
      v-if="showMenu"
      class="mobile-nav"
    >
      <ul>
        <li
          v-for="item in menuList"
          :key="item.name"
          @click="goPage(item.path, item)"
        >
          <span>{{ item.title }}</span>
        </li>
      </ul>
    </nav>
    <main class="mobile-main">
      <h2 class="page-title">欢迎来到SPURA小站</h2>
      <!-- 资源总览 -->
      <div class="overview-section">
        <div
          class="overview-card"
          v-for="item in overviewList"
          :key="item.title"
          :style="{background: item.bg}"
          @click="goOverview(item)"
        >
          <div
            class="icon"
            :style="{color: item.color}"
          ><i :class="item.icon"></i></div>
          <div class="info">
            <div class="num">{{ item.value }}</div>
            <div class="label">{{ item.title }}</div>
          </div>
        </div>
      </div>

      <!-- 最近发布 -->
      <div class="recent-section">
        <div class="section-title">最近发布</div>
        <div
          v-for="art in ArtList"
          :key="art.id"
          class="recent-item"
        >
          <div
            class="recent-title"
            @click="goArticle(art.id)"
          >{{ art.title }}</div>
          <div class="recent-meta">
            <span class="category">{{ art.category }}</span>
            <span class="date">{{ art.publish_date }}</span>
          </div>
          <div class="recent-intro">{{ truncateContent(art.Introduction) }}</div>
        </div>
      </div>
    </main>
    <div
      v-if="showConfirm"
      class="mobile-confirm-mask"
    >
      <div class="mobile-confirm-box">
        <div class="mobile-confirm-msg">确定退出吗？</div>
        <div class="mobile-confirm-btns">
          <button
            @click="doLogout"
            class="confirm"
          >确定</button>
          <button
            @click="showConfirm = false"
            class="cancel"
          >取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getAdminData } from '@/api/AdminHome.api'
import { getNewArticles, getCategoriesList } from '@/api/ArticleList.api'

export default {
  name: "AdminMobile",
  props: {
    SettingColor: {
      type: String,
      default: "#66b1ff"
    }
  },
  data() {
    return {
      showMenu: false,
      showConfirm: false,
      menuList: [
        { name: "dashboard", title: "仪表盘", path: "/admin/dashboard" },
        { name: "user", title: "用户管理", path: "/admin/user" },
        { name: "article", title: "文章管理", path: "/admin/article" },
        { name: "logout", title: "退出登录", path: "/logout", isLogout: true }
      ],
      overviewList: [],
      ArtList: [],
      categories: [],
      categoryNames: {}
    }
  },
  created() {
    this.getPageListData();
    this.getCategoryList();
    this.getReportListData();
  },
  methods: {
    goPage(path, item) {
      this.showMenu = false;
      if (item.isLogout) {
        this.showConfirm = true;
      } else {
        this.$router.push(path);
      }
    },
    doLogout() {
      this.showConfirm = false;
      this.$message({
        type: "success",
        message: "退出成功!",
      });
      window.sessionStorage.clear();
      this.$router.push("/");
    },
    goArticle(id) {
      this.$router.push({ name: 'ArticleShow', params: { id } });
    },
    goOverview(item) {
      // 根据卡片标题跳转到对应页面
      if (item.title === '文章总数') {
        this.$router.push('/pages/ArticleList');
      } else if (item.title === '游戏总数') {
        this.$router.push('/admin/game');
      } else if (item.title === '留言总数') {
        this.$router.push('/admin/message');
      } else if (item.title === '用户总数') {
        this.$router.push('/user/UserListPhone');
      }
    },
    // 获取资源总览
    getPageListData() {
      getAdminData()
        .then(res => {
          if (res.status === 200) {
            const d = res.data;
            this.overviewList = [
              {
                title: '文章总数',
                value: d.artLength,
                icon: 'el-icon-document',
                color: '#409EFF',
                bg: 'linear-gradient(90deg,#e0e7ff 0%,#f5f6fa 100%)'
              },
              {
                title: '游戏总数',
                value: d.gameLength,
                icon: 'el-icon-s-flag',
                color: '#67C23A',
                bg: 'linear-gradient(90deg,#e0ffe7 0%,#f6faf5 100%)'
              },
              {
                title: '留言总数',
                value: d.commentLength,
                icon: 'el-icon-chat-dot-round',
                color: '#909399',
                bg: 'linear-gradient(90deg,#f7f7fa 0%,#f5f6fa 100%)'
              },
              {
                title: '用户总数',
                value: d.userLength,
                icon: 'el-icon-user',
                color: '#409EFF',
                bg: 'linear-gradient(90deg,#e0e7ff 0%,#f5f6fa 100%)'
              }
            ];
          }
        })
        .catch(() => { });
    },
    // 获取分类
    getCategoryList() {
      getCategoriesList().then(res => {
        if (res.status === 200) {
          this.categories = res.data.categories;
          // 分类id到名称的映射
          this.categoryNames = {};
          this.categories.forEach(c => {
            this.categoryNames[c.id] = c.name;
          });
        }
      });
    },
    // 获取最近发布
    getReportListData() {
      getNewArticles().then(res => {
        if (res.status === 200) {
          const ArtList = res.data.articles;
          this.ArtList = ArtList.map(item => ({
            id: item.id,
            category: this.categoryNames[item.category] || '未分类',
            publish_date: item.formatted_publish_date,
            title: item.title,
            Introduction: item.Introduction
          }));
        }
      });
    },
    // 简介截断
    truncateContent(str) {
      const maxLength = 40;
      if (!str) return '';
      return str.length > maxLength ? str.slice(0, maxLength) + '...' : str;
    }
  }
}
</script>


<style scoped>
.admin-mobile {
  min-height: 100vh;
  background: transparent;
  display: flex;
  flex-direction: column;
}

.mobile-header {
  position: sticky;
  top: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  padding: 0 16px;
  background: rgba(6, 11, 20, 0.94);
  border-bottom: 1px solid rgba(34, 211, 238, 0.28);
  backdrop-filter: blur(8px);
  color: #eaf9ff;
}

.logo {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: #eaf9ff;
}

.logo-dim {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--cyan);
}

.menu-btn {
  background: none;
  border: 1px solid rgba(34, 211, 238, 0.3);
  color: var(--cyan);
  font-size: 18px;
  line-height: 1;
  padding: 4px 9px;
  width: auto;
  min-width: 0;
  cursor: pointer;
}

.mobile-nav {
  position: absolute;
  top: 52px;
  left: 0;
  right: 0;
  z-index: 150;
  background: rgba(6, 12, 22, 0.98);
  border-bottom: 1px solid rgba(34, 211, 238, 0.2);
}

.mobile-nav ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.mobile-nav li {
  padding: 14px 20px;
  border-bottom: 1px solid rgba(120, 165, 210, 0.12);
  font-size: 14px;
  color: var(--text-dim);
  cursor: pointer;
}

.mobile-nav li:hover {
  background: rgba(34, 211, 238, 0.08);
  color: var(--cyan);
}

.mobile-main {
  flex: 1;
  padding: 18px 14px 28px;
}

.page-title {
  margin: 4px 0 4px;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: #eaf9ff;
}

.overview-section {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 16px 0;
  justify-content: space-between;
}

.overview-card {
  flex: 1 1 45%;
  min-width: 140px;
  display: flex;
  align-items: center;
  padding: 14px 12px;
  background: rgba(9, 16, 28, 0.78) !important;
  border: 1px solid rgba(34, 211, 238, 0.16);
  border-top: 2px solid rgba(34, 211, 238, 0.45);
  border-radius: 0;
  box-shadow: none;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.overview-card:active {
  background: rgba(34, 211, 238, 0.08) !important;
  border-color: rgba(34, 211, 238, 0.4);
}

.overview-card .icon {
  font-size: 24px;
  margin-right: 12px;
  color: var(--cyan) !important;
}

.overview-card .info .num {
  font-family: var(--font-mono);
  font-size: 21px;
  font-weight: 700;
  color: #7ff0ff;
}

.overview-card .info .label {
  margin-top: 2px;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--text-mute);
}

.section-title {
  margin-bottom: 12px;
  padding-left: 9px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0.16em;
  color: rgba(34, 211, 238, 0.85);
  border-left: 3px solid var(--cyan);
}

.recent-section {
  padding: 16px 14px;
  background: rgba(9, 16, 28, 0.76);
  border: 1px solid rgba(34, 211, 238, 0.14);
  border-radius: 0;
  clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px);
}

.recent-item {
  padding: 12px 0;
  border-bottom: 1px dashed rgba(120, 165, 210, 0.16);
}

.recent-item:last-child {
  border-bottom: none;
}

.recent-title {
  margin-bottom: 5px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  color: #e2f2ff;
  cursor: pointer;
  transition: color 0.2s;
}

.recent-title:hover {
  color: var(--cyan);
}

.recent-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
  font-size: 11px;
}

.category {
  padding: 1px 8px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: #8fe6f7;
  background: rgba(34, 211, 238, 0.1);
  border: 1px solid rgba(34, 211, 238, 0.26);
  border-radius: 0;
}

.date {
  font-family: var(--font-mono);
  color: var(--text-mute);
}

.recent-intro {
  margin-top: 2px;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--text-mute);
}

.mobile-confirm-mask {
  position: fixed;
  inset: 0;
  z-index: 400;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(2, 5, 10, 0.8);
  backdrop-filter: blur(2px);
}

.mobile-confirm-box {
  width: 76vw;
  margin: 0;
  padding: 22px 20px;
  text-align: center;
  background: rgba(8, 15, 26, 0.98);
  border: 1px solid rgba(34, 211, 238, 0.32);
  border-radius: 0;
  box-shadow: 0 0 40px -12px rgba(34, 211, 238, 0.6);
}

.mobile-confirm-msg {
  margin-bottom: 18px;
  font-size: 14px;
  letter-spacing: 0.06em;
  color: var(--text);
}

.mobile-confirm-btns {
  display: flex;
  justify-content: center;
  gap: 14px;
}

.confirm,
.cancel {
  padding: 9px 22px;
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  border-radius: 0;
  cursor: pointer;
  transition: all 0.2s ease;
}

.confirm {
  background: var(--cyan);
  color: #04121a;
  border: 1px solid var(--cyan);
}

.confirm:hover {
  box-shadow: 0 0 20px rgba(34, 211, 238, 0.5);
}

.cancel {
  background: transparent;
  color: var(--text-dim);
  border: 1px solid rgba(120, 165, 210, 0.3);
}

.cancel:hover {
  color: #eaf9ff;
  border-color: rgba(34, 211, 238, 0.4);
}
</style>