<template>
  <div class="avatar-container">
    <!-- 面包屑导航区 -->
    <top-bar />

    <!-- 已上传的图片列表 -->
    <section class="gm-block">
      <p class="sc-sub-title">已上传的图片</p>
      <el-table
        :data="uploadedImages"
        stripe
      >
        <el-table-column type="index" width="60"></el-table-column>
        <el-table-column
          prop="file_path"
          label="图片"
          width="110"
        >
          <template slot-scope="scope">
            <img
              :src="ImageUrl+scope.row.file_path"
              class="uploaded-image"
              @error="hideBroken"
            />
          </template>
        </el-table-column>
        <el-table-column
          prop="created_at"
          label="上传时间"
          width="200"
        ></el-table-column>
        <el-table-column
          prop="name"
          label="名称"
        ></el-table-column>
        <el-table-column
          label="操作"
          width="120"
        >
          <template slot-scope="scope">
            <el-button
              type="primary"
              icon="el-icon-edit"
              size="mini"
              @click="editImage(scope.$index)"
            ></el-button>
            <el-button
              type="danger"
              icon="el-icon-delete"
              size="mini"
              @click="deleteImage(scope.$index)"
            ></el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <!-- 游戏列表 -->
    <section class="gm-block">
      <p class="sc-sub-title">游戏列表</p>
      <div class="gm-toolbar">
        <el-input
          placeholder="请输入关键词"
          prefix-icon="el-icon-search"
          size="small"
          class="gm-search"
        ></el-input>
      </div>
      <el-table
        :data="GameList"
        stripe
      >
        <el-table-column type="index" width="60"></el-table-column>
        <el-table-column
          prop="name"
          label="名称"
          width="180"
        ></el-table-column>
        <el-table-column
          label="介绍"
          min-width="260"
        >
          <template slot-scope="scope">
            <span class="gm-desc">{{ plainText(scope.row.description) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="cover"
          label="封面"
          width="110"
        >
          <template slot-scope="scope">
            <img
              :src="ImageUrl+scope.row.cover"
              alt=""
              class="uploaded-image"
              @error="hideBroken"
            >
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          width="120"
        >
          <template>
            <el-button
              type="primary"
              icon="el-icon-edit"
              size="mini"
            ></el-button>
            <el-button
              type="danger"
              icon="el-icon-delete"
              size="mini"
            ></el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <!-- 头像上传 -->
    <section class="gm-block gm-upload">
      <p class="sc-sub-title">上传图片</p>
      <div class="avatar-uploader">
        <el-upload
          ref="avatarUpload"
          drag
          class="avatar-upload"
          action=""
          :http-request="submitUpload"
          :auto-upload="false"
          :on-change="handleAvatarSuccess"
          :on-preview="handlePreview"
          :on-remove="handleRemove"
          name="image"
        >
          <i class="el-icon-plus avatar-uploader-icon"></i>
        </el-upload>
      </div>
      <el-button
        class="upload-button"
        type="primary"
        size="small"
        @click="submitUpload"
      >
        上传
      </el-button>
    </section>
  </div>
</template>

<script>
import { getGamesList, getGameImages, FileUpdate } from '@/api/GameList.api'
import { mapGetters } from 'vuex'; // 导入 mapGetters
export default {
  data() {
    return {
      ImageUrl: this.$store.state.ImageUrl,
      fileList: [],
      GameList: [],
      uploadedImages: [], // 用于存储已上传的图片 URL
    };
  },
  computed: {
    ...mapGetters(['userData', 'userRole']),
    canChangePassword() {
      const canChange = this.userRole === 1;
      return canChange;
    }
  },
  created() {
    this.AllImage();
    this.AllGameList();
  },
  methods: {
    // 图片加载失败时直接隐藏，避免出现破图标
    hideBroken(e) {
      e.target.style.visibility = 'hidden';
    },
    // 去掉富文本标签，压成单行纯文本
    plainText(html) {
      if (!html) return '';
      return String(html)
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    },
    submitUpload(file) {
      if (this.fileList.length === 0) {
        this.$message({
          type: 'warning',
          message: '没有选中文件!'
        });
        return; // 如果没有选中文件，不执行上传操作
      }
      // 逐个上传文件
      this.fileList.forEach(file => {
        FileUpdate(file.raw) // 使用 file.raw 作为上传的文件数据
          .then(res => {
            if (res.status === 200) {
              this.uploadedImages.push(res.data.filePath);
              this.$message.success('文件上传成功');
            }
          })
          .catch(error => {
            console.error('文件上传失败', error);
            this.$message.error('文件上传失败');
          });
      });

      this.fileList = []; // 清空文件列表
    },
    AllGameList() {
      getGamesList()
        .then(res => {
          if (res.status === 200) {
            this.GameList = res.data.games
          } else {
            console.log('报错');
          }
        })
        .catch(err => {
          console.log(err, 'AXIOS报错');
        })
    },
    AllImage() {
      getGameImages()
        .then(res => {
          if (res.status === 200) {
            this.uploadedImages = res.data.images
          } else {
            console.log('报错');
          }
        })
        .catch(err => {
          console.log(err, 'AXIOS报错');
        })
    },
    // 文件上传成功后的钩子
    handleAvatarSuccess(res, file, fileList) {
      this.fileList = file; // 更新文件列表
    },
    // 点击文件列表中已上传的文件时的钩子
    handleRemove(file, fileList) {
    },
    // 点击文件列表中已上传的文件时的钩子
    handlePreview(file) {
    },
    editImage(index) {
      if (this.canChangePassword) {
      } else {
        this.$message.error("当前账号没有权限！");
      }
    },
    deleteImage(index) {
      if (this.canChangePassword) {
        console.log(index);
      } else {
        this.$message.error("当前账号没有权限！");
      }
    },
  }
};
</script>

<style scoped>
.avatar-container {
  text-align: left;
}

.gm-block {
  margin-bottom: 18px;
}

.gm-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
}

.gm-search {
  width: 240px;
}

.gm-desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: #a79fbb;
}
</style>