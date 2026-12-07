<template>
  <div class="body">
    <div class="scene">
      <div class="text-container">
        <span id="luke"></span>
      </div>
    </div>
    <div class="message_board">
      <span class="board-label">LIVE FEED · 实时留言</span>
      <div
        v-for="(message, index) in visibleMessages"
        :key="index"
        :class="['message', { 'new-message': message.isNew }]"
        :style="{ top: `${message.top}px`, animationDelay: `-${index * 4}s` }"
      >{{ message.text }}
      </div>
    </div>
    <div class="content">
      <div class="left-column">
        <!-- 发送评论 -->
        <div class="comment-module">
          <div class="comment-title">发表评论</div>
          <textarea
            class="comment-input"
            placeholder="请输入评论内容"
            v-model="commentContent"
          ></textarea>
          <!-- 表情 -->
          <div class="emoji-selector">
            <button
              class="emoji-button"
              @click="toggleEmojiPicker"
            >OwO表情</button>
            <div
              class="emoji-panel"
              v-show="showEmojiPicker"
            >
              <picker @select="handleEmojiClick"></picker>
            </div>
          </div>
          <!-- 名称 -->
          <div class="name-option">
            <label class="name-option-label">
              <input
                type="radio"
                value="auto"
                v-model="nameOption"
              >
              自动设置名称
            </label>
            <label class="name-option-label">
              <input
                type="radio"
                value="custom"
                v-model="nameOption"
              >
              留下你的名称
            </label>
            <div
              v-if="nameOption === 'custom'"
              class="name-input"
            >
              <input
                type="text"
                placeholder="请输入你的名称"
                v-model="customName"
              >
            </div>
          </div>
          <!-- <button class="submit-button" @click="submitComment">提交评论</button> -->
          <CustomButton
            buttonText="提交评论"
            @button-click="handleThrottledStatusChange"
          />
        </div>
        <!-- 评论列表 -->
        <div class="comment-module">
          <div class="comment-title">评论列表 || 活捉 {{ commentDatas.length }} 条</div>
          <h2 class="comment-title"></h2>
          <div class="comment-list">
            <div
              v-for="comment in visibleComments"
              :key="comment.id"
              class="comment-item"
            >
              <div class="comment-user">{{ comment.username }}</div>
              <div class="comment-content">{{ comment.content }}</div>
              <div class="comment-time">{{ formatTime(comment.created_time) }}</div>
              <div class="comment-time">
                <div style="margin-left: 10px;">{{ comment.city }}</div>
              </div>
            </div>
          </div>
          <button
            class="load-more-button"
            @click="loadMoreComments"
            v-if="commentCount < commentDatas.length"
          >查看更多</button>
          <p
            v-if="noMoreComments"
            class="no-more-comments"
          >没有更多评论了</p>
        </div>

      </div>
      <div class="right-column">
        <div class="profile-box">
          <div class="comment-title">个人信息展示框</div>
          <div class="userMsg">个人信息展示框内容</div>
        </div>
        <div class="likebox">
          <div class="comment-title">点赞框</div>
          <div class="like-info">
            <div
              class="heart"
              @click="handleLikeClick"
            ></div>
            <div class="likecounts">{{ likecounts }}</div>
          </div>
        </div>
        <div class="popular-locations-box">
          <div class="comment-title">热门地区</div>
          <canvas
            id="ip-chart"
            class="IpChart"
          ></canvas>
        </div>
      </div>
    </div>
    <backTop
      :defaultProps="55"
      :date="1000"
      :color="topColor"
      style="z-index:999;"
    ></backTop>
  </div>
</template>

<script>
// 留言板图表
import chart from '../../assets/JS/chart';
import { Typeit } from '../../utils/plugMsg.js';
import backTop from '../../components/nav/ToTap.vue';
import { sendComment, getComment, getMoreComments, saveLikes, getLikes } from '@/api/MessageBoard.api'
// 引入表情
import { Picker } from 'emoji-mart-vue';
import CustomButton from '@/components/button/ShinButton.vue';

export default {
  components: { backTop, Picker, CustomButton },
  data() {
    return {
      // 评论区
      commentContent: '',
      nameOption: 'auto',
      customName: '',
      sendname: '',   // 保存的名称
      likecounts: null,
      commentDatas: [],  // 评论数据
      barrageData: [],  // 弹幕数据
      visibleMessages: [], // 用于显示的消息数组
      currentIndex: 0, // 当前显示的消息索引
      interval: null, // 定时器
      commentCount: 5,  // 当前显示的评论数量
      visibleComment: [],
      noMoreComments: false,  // 是否没有更多评论了
      // 回到顶部组件颜色
      topColor: '#66ccff',
      // 表情包
      showEmojiPicker: false,
      // 饼图
      ipChart: null,
      cityMapping: {
        Beijing: '北京',
        Shanghai: '上海',
        Guangzhou: '广州',
        Chengdu: '成都',
        Shenzhen: '深圳',
        Hangzhou: '杭州',
        Xian: '西安',
        Wuhan: '武汉',
        Chongqing: '重庆',
        Nanjing: '南京',
        Tianjin: '天津',
        Suzhou: '苏州',
        Dalian: '大连',
        Qingdao: '青岛',
        Xiamen: '厦门',
        Kunming: '昆明',
        Zhengzhou: '郑州',
        Changsha: '长沙',
        Shenyang: '沈阳',
        Ningbo: '宁波',
        Fuzhou: '福州',
        Hefei: '合肥',
        Jinan: '济南',
        Nanning: '南宁',
        Changchun: '长春',
        Harbin: '哈尔滨',
        Urumqi: '乌鲁木齐',
        Lanzhou: '兰州',
        Guiyang: '贵阳',
        Haikou: '海口',
        Taiyuan: '太原',
        Xining: '西宁',
        Hohhot: '呼和浩特',
        Nanchang: '南昌',
        Yinchuan: '银川',
        Shijiazhuang: '石家庄',
        Wenzhou: '温州',
        Tangshan: '唐山',
        Luoyang: '洛阳',
        Jilin: '吉林',
        Foshan: '佛山',
        Wuxi: '无锡',
        Nantong: '南通',
        Xuzhou: '徐州',
        Weifang: '潍坊',
        Taizhou: '泰州',
        Yantai: '烟台',
        Huizhou: '惠州',
        Bengbu: '蚌埠',
        Huaian: '淮安',
        Datong: '大同',
        Yichang: '宜昌',
        Zibo: '淄博',
        Anshan: '鞍山',
        Fushun: '抚顺',
        Zhenjiang: '镇江',
        Zhuhai: '珠海',
        Liuzhou: '柳州',
        Jinhua: '金华',
        Shaoxing: '绍兴',
        Linyi: '临沂',
        Yangzhou: '扬州',
        Huainan: '淮南',
        Quanzhou: '泉州',
        Xiangtan: '湘潭',
        Nanyang: '南阳',
        Wuhu: '芜湖',
        Handan: '邯郸',
        Luan: '六安',
        Leshan: '乐山',
        Yiwu: '义乌',
        Changzhou: '常州',
        Zhanjiang: '湛江',
        Qujing: '曲靖',
        Suqian: '宿迁',
        Benxi: '本溪',
        Huaihua: '怀化',
        Jiaxing: '嘉兴',
        Zunyi: '遵义',
        Xiangyang: '襄阳',
        Zhuzhou: '株洲',
        Taizhou: '台州',
        Xuchang: '许昌',
        Loudi: '娄底',
        Fuyang: '阜阳',
        Panjin: '盘锦',
        Zigong: '自贡',
        Yueyang: '岳阳',
        Jiujiang: '九江',
        Yibin: '宜宾',
        Maanshan: '马鞍山',
        Zhangzhou: '漳州',
        Anyang: '安阳',
        Linfen: '临汾',
        Huaibei: '淮北',
        Nanchong: '南充',
        Pingdingshan: '平顶山',
        Neijiang: '内江',
        Fuling: '涪陵',
        Xinyang: '信阳',
        Xianyang: '咸阳',
        Yancheng: '盐城',
        Jingzhou: '荆州',
        Pingxiang: '萍乡',
        Jinzhou: '锦州',
        Zhaotong: '昭通',
        Wuhai: '乌海',
        Tongliao: '通辽',
        Qinhuangdao: '秦皇岛',
        Jiangmen: '江门',
        Dandong: '丹东',
        Putian: '莆田',
        Hengyang: '衡阳',
        Zhangjiakou: '张家口',
        Qiqihar: '齐齐哈尔',
        Jingdezhen: '景德镇',
        Jining: '济宁',
        Yangjiang: '阳江',
        Xinxiang: '新乡',
        Dongying: '东营',
        Liaocheng: '聊城',
        Quzhou: '衢州',
        Shangqiu: '商丘',
        Anqing: '安庆',
        Xingtai: '邢台',
        Bazhong: '巴中',
        Jiaozuo: '焦作',
        Xuancheng: '宣城',
        Zhongshan: '中山',
        Yingkou: '营口',
        Chifeng: '赤峰',
        Luzhou: '泸州',
        Jiamusi: '佳木斯',
        Shantou: '汕头',
        Jinjiang: '晋江',
        Dongguan: '东莞',
        Zhuhai: '珠海',
        Shenzhen: '深圳',
        Guangzhou: '广州',
        Foshan: '佛山',
        Huainan: '淮南',
        Hefei: '合肥',
        Maoming: '茂名',
      },
      // 节流
      lastUpdateTimestamp: 0, //上次点击时间
      throttleInterval: 2000, // 节流时间间隔，单位：毫秒
    };
  },
  created() {
    // 在页面创建时重置滚动条位置
    window.scrollTo(0, 0);
  },
  computed: {
    visibleComments() {
      return this.commentDatas.slice(0, this.commentCount);
    }
  },
  mounted() {
    // 监听滚动事件
    window.addEventListener('scroll', this.watchScroll);
    // 监听表情包点击事件
    document.addEventListener('click', this.handleOutsideClick);
    // 初始化 Typeit 函数
    this.initializeTypeit();
    // 获取评论列表
    this.getComments();
    // 获取点赞数量
    this.getLikeCounts();
    // 设置定时器，每隔4秒显示下一条消息（根据需要调整间隔时间）
    this.interval = setInterval(this.showNextMessage, 4000);
    // 先播一条，避免首屏几秒空窗
    this.showNextMessage();
  },
  methods: {
    // 时间格式
    formatTime(time) {
      const formattedTime = new Date(time).toLocaleString();
      return formattedTime;
    },
    initializeTypeit() {
      const that = this;
      // 延迟执行 Typeit 函数，以防止找不到 Vue 实例
      setTimeout(function () {
        Typeit(that.test, "#luke"); // 打字机效果
      }, 500);
    },
    watchScroll() {
      // 滚动事件逻辑
    },
    // 表情包 
    toggleEmojiPicker() {
      this.showEmojiPicker = !this.showEmojiPicker; // 切换 showEmojiPicker 的值
    },
    handleEmojiClick(emoji) {
      // 处理选中的表情
      this.commentContent += emoji.native; // 将选中的表情添加到输入框中
      this.showEmojiPicker = false

    },
    handleOutsideClick(event) {
      const emojiButton = document.querySelector('.emoji-button');
      const emojiPanel = document.querySelector('.emoji-panel');

      // 检查点击的位置是否在表情包栏以外
      if (emojiButton && emojiPanel && !emojiButton.contains(event.target) && !emojiPanel.contains(event.target)) {
        this.showEmojiPicker = false; // 关闭表情包
      }
    },
    // 节流
    handleThrottledStatusChange() {
      const currentTime = Date.now(); // 获取当前时间戳
      // 检查当前时间与上次更新时间的间隔是否超过节流时间间隔
      if (currentTime - this.lastUpdateTimestamp >= this.throttleInterval) {
        this.submitComment(); // 执行实际的状态更新逻辑
        this.lastUpdateTimestamp = currentTime; // 更新上次更新时间戳
      }
    },
    // 评论区
    submitComment() {
      // 检查评论内容是否为空
      if (!this.commentContent) {
        this.$message.error('评论内容不能为空');
        return;
      }
      // 定义卡通名称数组
      const cartoonNames = ['Tom', 'Jerry', 'Mickey', 'Donald', 'Goofy'];
      // 从卡通名称数组中随机选择一个名称
      const randomIndex = Math.floor(Math.random() * cartoonNames.length);
      const randomCartoonName = cartoonNames[randomIndex];
      // 将随机卡通名称赋给 this.commentUsername
      const commentUsername = randomCartoonName;
      if (this.nameOption === 'custom') {
        this.sendname = this.customName
      } else {
        this.sendname = commentUsername
      }
      const listData = {
        'content': this.commentContent,
        'username': this.sendname
      }

      sendComment(listData)
        .then(res => {
          if (res.status === 200) {
            this.$message.success('评论成功');
            // 添加评论到弹幕消息数组，并设置isNew为true
            this.visibleMessages.unshift({
              text: this.commentContent.trim(),
              isNew: true,
              top: Math.floor(Math.random() * 170)
            });
            // 清空评论输入框
            this.commentContent = '';
            // 更新评论列表
            this.getComments();
            //   // 清除之前的定时器
            //   clearInterval(this.interval);

            //   // 设置新的定时器，以确保新的弹幕消息会立即显示
            //   this.currentIndex = 0;
            //   this.interval = setInterval(this.showNextMessage, 5000);
          } else {
            this.$message.error(res.data.message);
            console.log('错误！')
          }
        })
        .catch((error) => {
          this.$message.error('评论失败，请稍后再试', error);
          console.log(error, 'AXIOS报错');
        });
    },
    // 获取弹幕评论列表
    getComments() {
      getComment()
        .then(response => {
          const comments = response.data.comments;
          // 将评论转换为弹幕数据格式
          this.barrageData = comments.map(comment => ({
            text: comment.content.trim(),
            isNew: false,
            top: Math.floor(Math.random() * 180) + 10
          }));
          // 遍历评论数据，将城市名称转换为中文
          const transformedComments = comments.map((comment) => {
            const chineseCity = this.cityMapping[comment.city];
            return {
              ...comment,
              city: chineseCity || comment.city, // 使用中文城市名称，如果映射关系不存在，则保持原始值
            };
          });

          this.commentDatas = transformedComments;
          // 数据到位后先铺 6 条弹幕，营造"活跃"的首屏
          const warmup = Math.min(6, this.barrageData.length);
          for (let i = 0; i < warmup; i++) {
            this.showNextMessage();
          }
          // 绘制IP地址的饼状图
          this.drawIPChart();
        })
        .catch(error => {
          console.error(error);
        });
    },
    // 第一种做法：在前端获取所有评论在进行分页
    // loadMoreComments() {
    //   this.commentCount += 5;  // 每次点击"查看更多"按钮，增加5条评论的显示数量
    //   if (this.commentCount >= this.commentDatas.length) {
    //     this.noMoreComments = true;  // 如果评论全部显示完毕，则显示"没有更多评论了"的提示
    //   }
    // },
    // 第二种做法：在后端分页请求指定的评论数量
    loadMoreComments() {
      const params = { offset: this.commentCount }
      getMoreComments(params)
        .then(response => {
          const newComments = response.data.comments;
          this.visibleComment = newComments
          // 增加评论数量
          this.commentCount += newComments.length;
          // 检查是否没有更多评论了
          if (newComments.length < 5) {
            this.noMoreComments = true;  // 如果评论不足五条或没有更多评论，则显示提示
          }
        })
        .catch(error => {
          console.error("Error fetching comments:", error);
        });
    },

    // 点赞区
    handleLikeClick() {
      this.saveLikeCounts();
    },
    saveLikeCounts() {
      // 将counts发送到后台保存
      saveLikes()
        .then(response => {
          // 请求成功处理
          this.getLikeCounts();
        })
        .catch(error => {
          // 请求失败处理
          console.error('点赞数保存失败', error);
        });
    },
    getLikeCounts() {
      getLikes()
        .then((response) => {
          this.likecounts = response.data.counts;
        })
        .catch((error) => {
          console.error(error);
        });
    },
    // 绘制IP地址的饼状图
    drawIPChart() {
      // 销毁之前的图表实例
      if (this.ipChart) {
        this.ipChart.destroy();
      }
      // 获取所有 IP 地址
      const ipAddresses = this.commentDatas.map(comment => comment.city);
      // 计算每个 IP 地址的数量
      const ipAddressCounts = ipAddresses.reduce((counts, ipAddress) => {
        counts[ipAddress] = (counts[ipAddress] || 0) + 1;
        return counts;
      }, {});

      // 提取 IP 地址和对应的数量
      const labels = Object.keys(ipAddressCounts);
      const data = Object.values(ipAddressCounts);

      // 创建饼状图
      this.ipChart = new Chart('ip-chart', {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data,
            borderColor: 'rgba(6, 12, 22, 0.9)',
            borderWidth: 2,
            backgroundColor: [
              '#22d3ee',
              '#a855f7',
              '#f472b6',
              '#38bdf8',
              '#818cf8',
              '#2dd4bf',
              '#c084fc',
              '#facc15',
              '#fb7185',
              '#34d399',
              '#60a5fa',
            ],
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '46%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#8fa1b8',
                boxWidth: 10,
                boxHeight: 10,
                padding: 12,
                font: { size: 11 }
              }
            }
          }
        }
      });
    },
    // 弹幕区
    showNextMessage() {
      if (this.currentIndex < this.barrageData.length) {
        this.visibleMessages.push(this.barrageData[this.currentIndex]);
        this.currentIndex++;
      } else {
        clearInterval(this.interval); // 当所有消息显示完毕后，清除定时器
      }
    },
  },
};
</script>


<style scoped>
.body {
  padding-top: calc(var(--header-h) + 32px);
  padding-bottom: 40px;
  max-width: 1240px;
  margin: 0 auto;
  padding-left: 24px;
  padding-right: 24px;
  min-height: 100vh;
}

/* 顶部标题 */
.scene {
  position: relative;
  text-align: center;
  height: 96px;
  margin-bottom: 16px;
  border: 1px solid rgba(34, 211, 238, 0.18);
  background:
    radial-gradient(circle at 50% 120%, rgba(34, 211, 238, 0.16), transparent 62%),
    rgba(7, 13, 24, 0.6);
  overflow: hidden;
}

.scene::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.6), transparent);
}

.text-container {
  display: inline-block;
  font-size: clamp(34px, 5vw, 60px);
  line-height: 96px;
  letter-spacing: 0.14em;
  background: linear-gradient(to bottom right, #7de8f8, #c4a4ff);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 0 22px rgba(34, 211, 238, 0.35));
}

/* 弹幕区 */
.message_board {
  position: relative;
  height: 190px;
  margin-bottom: 18px;
  overflow: hidden;
  border: 1px solid rgba(34, 211, 238, 0.2);
  background:
    linear-gradient(180deg, rgba(34, 211, 238, 0.05), transparent 40%),
    rgba(5, 10, 18, 0.72);
  animation: animated-border 3s infinite;
}

@keyframes animated-border {
  0% { box-shadow: 0 0 0 0 rgba(34, 211, 238, 0.28); }
  100% { box-shadow: 0 0 40px 0 rgba(34, 211, 238, 0); }
}

.board-label {
  position: absolute;
  top: 10px;
  left: 12px;
  z-index: 2;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.18em;
  color: rgba(34, 211, 238, 0.55);
}

.message {
  position: absolute;
  left: 100%;
  max-width: 96%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 4px 10px;
  font-family: var(--font-mono);
  font-size: 13px;
  letter-spacing: 0.04em;
  color: #9fe9f7;
  animation: marquee 20s linear infinite;
}

@keyframes marquee {
  from { left: 100%; }
  to { left: -100%; }
}

.new-message {
  border: 1px solid rgba(244, 114, 182, 0.6);
  color: #ffd7ec;
}

/* 主体两栏 */
.content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 20px;
  align-items: start;
}

.left-column {
  min-width: 0;
}

.right-column {
  min-width: 0;
}

/* 面板统一 */
.comment-module,
.profile-box,
.likebox,
.popular-locations-box {
  position: relative;
  margin-bottom: 18px;
  padding: 20px;
  background: rgba(9, 16, 28, 0.74);
  border: 1px solid rgba(34, 211, 238, 0.16);
  clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px);
}

.comment-title {
  margin-bottom: 14px;
  padding-left: 10px;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: #d8f4ff;
  border-left: 2px solid var(--cyan);
}

.comment-input {
  width: 100%;
  height: 100px;
  padding: 12px;
  margin-bottom: 12px;
  font-family: var(--font-display);
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--text);
  background: rgba(4, 10, 18, 0.85);
  border: 1px solid var(--line);
  outline: none;
  resize: vertical;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.comment-input:focus {
  border-color: var(--cyan);
  box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.3), 0 0 20px -8px rgba(34, 211, 238, 0.8);
}

.comment-input::placeholder {
  color: var(--text-mute);
}

/* 表情 */
.emoji-selector {
  position: relative;
  margin-bottom: 12px;
}

.emoji-button {
  padding: 6px 14px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.1em;
  color: var(--cyan);
  background: rgba(34, 211, 238, 0.08);
  border: 1px solid rgba(34, 211, 238, 0.32);
  cursor: pointer;
  transition: all 0.2s ease;
}

.emoji-button:hover {
  color: #04080f;
  background: var(--cyan);
}

.emoji-panel {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 30;
  margin-top: 8px;
  background: #0a1220;
  border: 1px solid rgba(34, 211, 238, 0.25);
  box-shadow: 0 18px 40px -18px rgba(0, 0, 0, 0.9);
}

/* 名称选择 */
.name-option {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin: 6px 0 14px;
  font-size: 13px;
  color: var(--text-dim);
}

.name-option-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.name-option-label input[type="radio"] {
  accent-color: #22d3ee;
}

.name-input input {
  width: 200px;
  padding: 7px 10px;
  font-size: 13px;
  color: var(--text);
  background: rgba(4, 10, 18, 0.85);
  border: 1px solid var(--line);
  outline: none;
}

.name-input input:focus {
  border-color: var(--cyan);
}

/* 评论条目 */
.comment-item {
  position: relative;
  padding: 12px 14px;
  margin-bottom: 10px;
  background: rgba(6, 12, 22, 0.72);
  border: 1px solid rgba(34, 211, 238, 0.12);
  transition: border-color 0.2s ease, background 0.2s ease;
}

.comment-item:hover {
  background: rgba(34, 211, 238, 0.06);
  border-color: rgba(34, 211, 238, 0.32);
}

.comment-item::before {
  content: "";
  position: absolute;
  left: 0;
  top: 12px;
  bottom: 12px;
  width: 2px;
  background: rgba(34, 211, 238, 0.35);
}

.comment-user {
  font-size: 13px;
  font-weight: 600;
  color: #8fe6f7;
}

.comment-content {
  margin: 6px 0 8px;
  font-size: 13.5px;
  line-height: 1.75;
  color: var(--text);
  word-wrap: break-word;
  overflow-wrap: anywhere;
}

.comment-time {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.06em;
  color: var(--text-mute);
}

/* 按钮 */
.load-more-button {
  margin-top: 12px;
  padding: 8px 18px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--cyan);
  background: rgba(34, 211, 238, 0.08);
  border: 1px solid rgba(34, 211, 238, 0.34);
  cursor: pointer;
  transition: all 0.2s ease;
}

.load-more-button:hover {
  color: #04080f;
  background: var(--cyan);
  box-shadow: 0 0 24px -6px rgba(34, 211, 238, 0.8);
}

.no-more-comments {
  margin-top: 12px;
  padding: 12px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--text-mute);
  border: 1px dashed rgba(34, 211, 238, 0.18);
}

/* 个人信息框 */
.userMsg {
  font-size: 13px;
  line-height: 1.8;
  color: var(--text-dim);
}

/* 点赞 */
.likebox .like-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.likebox .heart {
  position: relative;
  width: 76px;
  height: 76px;
  margin-top: 12px;
  cursor: pointer;
  animation: pulsate 2.2s infinite;
}

.likebox .heart::before,
.likebox .heart::after {
  content: "";
  position: absolute;
  top: 0;
  width: 40px;
  height: 62px;
  border-radius: 40px 40px 0 0;
  background: linear-gradient(180deg, #f472b6, #a855f7);
  box-shadow: 0 0 24px -4px rgba(244, 114, 182, 0.75);
}

.likebox .heart::before {
  left: 38px;
  transform: rotate(-45deg);
  transform-origin: 0 100%;
}

.likebox .heart::after {
  left: 0;
  transform: rotate(45deg);
  transform-origin: 100% 100%;
}

@keyframes pulsate {
  0% { transform: scale(1); }
  50% { transform: scale(1.08); }
  100% { transform: scale(1); }
}

.likebox .likecounts {
  font-family: var(--font-mono);
  font-size: 16px;
  letter-spacing: 0.1em;
  color: #ffd7ec;
  text-shadow: 0 0 16px rgba(244, 114, 182, 0.6);
}

@keyframes wobble {
  0%, 100% { transform: translateY(0); }
  15% { transform: translateY(-12%); }
  30% { transform: translateY(8%); }
  45% { transform: translateY(-8%); }
  60% { transform: translateY(5%); }
  75% { transform: translateY(-3%); }
}

.userMsg:hover {
  animation: wobble 2s ease-in-out infinite;
}

/* 地图 / 图表 */
.popular-locations-box .IpChart {
  display: block;
  width: 100% !important;
  height: 260px !important;
  max-height: 260px;
}

@media (max-width: 1100px) {
  .content {
    grid-template-columns: minmax(0, 1fr);
  }

  .right-column {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 18px;
  }

  .right-column > * {
    margin-bottom: 0;
  }
}

@media (max-width: 640px) {
  .body {
    padding-top: calc(var(--header-h) + 20px);
    padding-left: 14px;
    padding-right: 14px;
  }

  .scene {
    height: 74px;
  }

  .text-container {
    font-size: clamp(20px, 7vw, 34px);
    line-height: 74px;
    letter-spacing: 0.08em;
  }

  .name-option {
    gap: 10px 18px;
  }

  .name-option-label {
    font-size: 12.5px;
  }

  .name-option-label input[type="radio"] {
    flex: none;
    width: 14px;
    height: 14px;
    margin: 0;
  }

  .message_board {
    height: 150px;
  }

  .comment-module,
  .profile-box,
  .likebox,
  .popular-locations-box {
    padding: 14px;
  }

  .name-input input {
    width: 100%;
  }
}
</style>