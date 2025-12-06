<template>
  <div class="app-container home">
    <el-row :gutter="20">
      <el-col :sm="24" :lg="12" style="padding-left: 20px">
        <h2>校园二手书交易平台</h2>
        <p>
          校园二手书交易平台是一个专为在校学生设计的图书交易系统。通过这个平台，学生可以方便地出售或购买二手教材和课外书籍，
          实现资源共享，降低学习成本。平台提供了便捷的搜索、交易和沟通功能，让校园内的图书流通更加高效。
        </p>
        <p>
          <b>当前版本:</b> <span>v{{ version }}</span>
        </p>
        <p>
          <el-tag type="success">✓ 免费使用</el-tag>
        </p>
      </el-col>

      <el-col :sm="24" :lg="12" style="padding-left: 50px">
        <el-row>
          <el-col :span="12">
            <h2>技术架构</h2>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="6">
            <h4>后端技术</h4>
            <ul>
              <li>若依框架</li>
              <li>SpringBoot</li>
              <li>Spring Security</li>
              <li>JWT</li>
              <li>MyBatis</li>
              <li>Druid</li>
              <li>MySQL</li>
              <li>Redis</li>
            </ul>
          </el-col>
          <el-col :span="6">
            <h4>前端技术</h4>
            <ul>
              <li>Vue3</li>
              <li>Element Plus</li>
              <li>Axios</li>
              <li>Vue Router</li>
              <li>Vuex/Pinia</li>
              <li>Sass</li>
            </ul>
          </el-col>
        </el-row>
      </el-col>
    </el-row>

    <el-divider />

    <!-- 平台特色功能 -->
    <el-row :gutter="20" class="features-section">
      <el-col :span="24">
        <h2 style="text-align: center; margin-bottom: 30px;">平台特色功能</h2>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="feature-card">
          <div class="feature-icon">
            <i class="el-icon-search"></i>
          </div>
          <h3>智能搜索</h3>
          <p>快速查找所需书籍，支持模糊搜索和分类筛选</p>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="feature-card">
          <div class="feature-icon">
            <i class="el-icon-shopping-cart"></i>
          </div>
          <h3>便捷交易</h3>
          <p>一键下单，安全支付，轻松完成图书交易</p>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="feature-card">
          <div class="feature-icon">
            <i class="el-icon-location-information"></i>
          </div>
          <h3>就近交易</h3>
          <p>基于地理位置推荐附近书籍，支持面交或配送</p>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card class="feature-card">
          <div class="feature-icon">
            <i class="el-icon-service"></i>
          </div>
          <h3>贴心服务</h3>
          <p>专业客服团队，7×24小时为您解答疑问</p>
        </el-card>
      </el-col>
    </el-row>

    <el-divider />

    <el-row :gutter="20">
      <el-col :xs="24" :sm="24" :md="12" :lg="8">
        <el-card class="update-log">
          <template v-slot:header>
            <div class="clearfix">
              <span>联系我们</span>
            </div>
          </template>
          <div class="body">
            <p>
              <i class="el-icon-s-promotion"></i> 官网：<el-link
                href="javascript:void(0)">http://campusbookstore.example.com</el-link>
            </p>
            <p>
              <i class="el-icon-user-solid"></i> 技术支持QQ群：
              <a href="javascript:void(0)" target="_blank">123456789</a>
            </p>
            <p>
              <i class="el-icon-chat-dot-round"></i> 客服微信：<a href="javascript:;">/campus_bookstore</a>
            </p>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="24" :md="12" :lg="8">
        <el-card class="update-log">
          <template v-slot:header>
            <div class="clearfix">
              <span>版本更新日志</span>
            </div>
          </template>
          <el-collapse accordion>
            <el-collapse-item title="v1.0.0 - 2024-xx-xx">
              <ol>
                <li>校园二手书交易平台正式上线</li>
                <li>实现图书发布、浏览、搜索功能</li>
                <li>支持购物车和订单管理</li>
                <li>集成在线支付功能</li>
                <li>用户认证和权限管理</li>
                <li>图书分类管理和标签系统</li>
              </ol>
            </el-collapse-item>
          </el-collapse>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="24" :md="12" :lg="8">
        <el-card class="update-log">
          <template v-slot:header>
            <div class="clearfix">
              <span>平台统计</span>
            </div>
          </template>
          <div class="body">
            <p>注册用户数: 1,234</p>
            <p>图书总数: 5,678</p>
            <p>成交订单数: 9,012</p>
            <p>累计交易额: ¥123,456</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="Index">
const version = ref('1.0.0')

function goTarget(url) {
  window.open(url, '__blank')
}
</script>

<style scoped lang="scss">
.home {
  blockquote {
    padding: 10px 20px;
    margin: 0 0 20px;
    font-size: 17.5px;
    border-left: 5px solid #eee;
  }

  hr {
    margin-top: 20px;
    margin-bottom: 20px;
    border: 0;
    border-top: 1px solid #eee;
  }

  .col-item {
    margin-bottom: 20px;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: "open sans",
  "Helvetica Neue",
  Helvetica,
  Arial,
  sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h4 {
    margin-top: 0px;
  }

  h2 {
    margin-top: 10px;
    font-size: 26px;
    font-weight: 100;
  }

  p {
    margin-top: 10px;

    b {
      font-weight: 700;
    }
  }

  .update-log {
    ol {
      display: block;
      list-style-type: decimal;
      margin-block-start: 1em;
      margin-block-end: 1em;
      margin-inline-start: 0;
      margin-inline-end: 0;
      padding-inline-start: 40px;
    }
  }

  .features-section {
    margin: 30px 0;

    .feature-card {
      text-align: center;
      margin-bottom: 20px;
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      .feature-icon {
        font-size: 36px;
        color: #409EFF;
        margin-bottom: 15px;
      }

      h3 {
        margin-bottom: 10px;
        color: #333;
      }

      p {
        color: #666;
        font-size: 14px;
      }
    }
  }
}
</style>