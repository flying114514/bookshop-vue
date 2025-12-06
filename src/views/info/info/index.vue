<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="卖家名称" prop="sellerName">
        <el-input v-model="queryParams.sellerName" placeholder="请输入卖家名称" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="书籍名称" prop="goodsTitle">
        <el-input v-model="queryParams.goodsTitle" placeholder="请输入书籍名称" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="书籍分类" prop="categoryId">
        <el-select v-model="queryParams.categoryId" placeholder="请选择书籍分类" clearable style="width: 200px;">
          <el-option v-for="dict in good_category" :key="dict.value" :label="dict.label"
            :value="dict.value.toString()" />
        </el-select>
      </el-form-item>
      <el-form-item label="作者" prop="author">
        <el-input v-model="queryParams.author" placeholder="请输入作者" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Download" @click="handleExport"
          v-hasPermi="['info:info:export']">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="infoList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="卖家名称" align="center" prop="sellerName" />
      <el-table-column label="书籍名称" align="center" prop="goodsTitle" />
      <el-table-column label="书籍分类" align="center" prop="categoryId">
        <template #default="scope">
          <dict-tag :options="good_category" :value="scope.row.categoryId" />
        </template>
      </el-table-column>
      <el-table-column label="原价" align="center" prop="originalPrice" />
      <el-table-column label="现价" align="center" prop="currentPrice">
        <template #default="scope">
          <span style="color: red;">{{ scope.row.currentPrice }}</span>
        </template>
      </el-table-column>
      <el-table-column label="成色等级" align="center" prop="conditionLevelName" />
      <el-table-column label="作者" align="center" prop="author" />
      <el-table-column label="出版社" align="center" prop="publisher" />
      <el-table-column label="商品描述" align="center" prop="description" />
      <el-table-column label="封面图" align="center" prop="coverImage" width="200">
        <template #default="scope">
          <image-preview :src="scope.row.coverImage" :width="150" :height="200" />
        </template>
      </el-table-column>
      <el-table-column label="收藏数" align="center" prop="likeCount" />
      <el-table-column label="配送方式" align="center" prop="deliveryTypeName" />
      <el-table-column label="位置信息" align="center" prop="location" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button v-if="!currentUserId || scope.row.sellerId !== currentUserId" link type="primary"
            icon="ShoppingCart" @click="handleAddToCart(scope.row)" v-hasPermi="['info:info:edit']">
            添加购物车
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

  </div>
</template>

<script setup name="Info">
import { listInfo, addToCart } from "@/api/info/info"
import { onActivated } from 'vue' // 引入 onActivated
import { getUserProfile } from "@/api/system/user"
/** 添加到购物车 */
function handleAddToCart(row) {
  const cartData = {
    goodsTitle: row.goodsTitle,
    currentPrice: row.currentPrice,
    coverImage: row.coverImage,
    goodsId: row.goodsId,
    goodsTitle: row.goodsTitle,
    currentPrice: row.currentPrice,
    coverImage: row.coverImage
  }

  addToCart(cartData).then(response => {
    proxy.$modal.msgSuccess("已成功添加到购物车")
  }).catch(error => {
    proxy.$modal.msgError("添加购物车失败")
  })
}

const { proxy } = getCurrentInstance()
const { good_category } = proxy.useDict('good_category')

const infoList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")


// 定义当前用户ID变量
const currentUserId = ref("")


// 获取当前用户信息
function getCurrentUser() {
  getUserProfile().then(response => {
    // 获取用户ID，根据实际返回数据结构调整
    currentUserId.value = response.data.userId || ""
  }).catch(error => {
    console.error("获取用户信息失败:", error)
    currentUserId.value = ""
  })
}

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    sellerName: null,
    goodsTitle: null,
    categoryId: null,
    author: null,
  },
  rules: {
  }
})

const { queryParams, form, rules } = toRefs(data)

/** 查询商品信息列表 */
function getList() {
  loading.value = true
  listInfo(queryParams.value).then(response => {
    infoList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}

// 添加 activated 钩子，当页面被激活时执行刷新
onActivated(() => {
  getList()
})

// 取消按钮
function cancel() {
  open.value = false
  reset()
}

// 表单重置
function reset() {
  form.value = {
    goodsId: null,
    sellerName: null,
    goodsNo: null,
    goodsTitle: null,
    categoryId: null,
    originalPrice: null,
    currentPrice: null,
    quantity: null,
    goodsStatus: null,
    conditionLevel: null,
    isbn: null,
    author: null,
    publisher: null,
    publishYear: null,
    description: null,
    coverImage: null,
    images: null,
    viewCount: null,
    likeCount: null,
    deliveryType: null,
    location: null,
    latitude: null,
    longitude: null,
    tags: null,
    specifications: null,
    isDeleted: null,
    createBy: null,
    createTime: null,
    updateBy: null,
    updateTime: null,
    remark: null
  }
  proxy.resetForm("infoRef")
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  handleQuery()
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.goodsId)
  single.value = selection.length != 1
  multiple.value = !selection.length
}



/** 导出按钮操作 */
function handleExport() {
  proxy.download('info/info/export', {
    ...queryParams.value
  }, `info_${new Date().getTime()}.xlsx`)
}

getCurrentUser()
getList()
</script>
