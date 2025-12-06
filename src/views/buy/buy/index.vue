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
          <el-option v-for="dict in good_category" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="支付时间" prop="payTime">
        <el-date-picker v-model="queryParams.payStartTime" type="date" value-format="YYYY-MM-DD" placeholder="请选择开始时间"
          style="width: 45%" />

        <el-date-picker v-model="queryParams.payEndTime" type="date" value-format="YYYY-MM-DD" placeholder="请选择结束时间"
          style="width: 45%" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['buy:buy:remove']">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Download" @click="handleExport"
          v-hasPermi="['buy:buy:export']">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="buyList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="卖家名称" align="center" prop="sellerName" />
      <el-table-column label="书籍名称" align="center" prop="goodsTitle" />
      <el-table-column label="价格" align="center" prop="currentPrice" />
      <el-table-column label="作者" align="center" prop="author" />
      <el-table-column label="封面图" align="center" prop="coverImage" width="200">
        <template #default="scope">
          <image-preview :src="scope.row.coverImage" :width="150" :height="200" />
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="View" @click="handleViewDetail(scope.row)"
            v-hasPermi="['buy:buy:view']">查看详情</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
            v-hasPermi="['buy:buy:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!--查看详情对话框-->
    <el-dialog :title="title" v-model="open" width="700px" append-to-body>
      <el-form ref="buyRef" :model="form" label-width="100px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="卖家名称：">{{ form.sellerName }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="书籍名称：">{{ form.goodsTitle }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="价格：">{{ form.currentPrice }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="作者：">{{ form.author }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出版社：">{{ form.publisher }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="书籍分类：">{{ form.category }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新旧程度：">{{ form.conditionLevel }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="支付时间：">{{ form.payTime ? formatDateTime(form.payTime) : '' }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="交付方式：">{{ form.deliveryType }}</el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="位置：">{{ form.location }}</el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="描述：">{{ form.description }}</el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="封面图：">
              <image-preview :src="form.coverImage" :width="150" :height="200" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

  </div>
</template>

<script setup name="Buy">
import { listBuy, getBuy, delBuy } from "@/api/buy/buy"
import ImagePreview from "@/components/ImagePreview/index.vue"
import { onActivated } from 'vue' // 引入 onActivated
const { proxy } = getCurrentInstance()
const { good_category } = proxy.useDict('good_category')

const buyList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    sellerId: null,
    sellerName: null,
    goodsTitle: null,
    categoryId: null,
    payTime: null,
    payStartTime: null,
    payEndTime: null
  },
  rules: {
  }
})

const { queryParams, form } = toRefs(data)

// 格式化日期时间显示
function formatDateTime(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}
/** 查询我买到的列表 */
function getList() {
  loading.value = true
  listBuy(queryParams.value).then(response => {
    buyList.value = response.rows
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
    status: null,
    sellerId: null,
    sellerName: null,
    goodsTitle: null,
    categoryId: null,
    currentPrice: null,
    quantity: null,
    conditionLevel: null,
    author: null,
    publisher: null,
    description: null,
    payTime: null,
    coverImage: null,
    likeCount: null,
    deliveryType: null,
    location: null,
    createBy: null,
    createTime: null,
    payStartTime: null,
    payEndTime: null
  }
  proxy.resetForm("buyRef")
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef")
  // 显式重置日期字段
  queryParams.value.payStartTime = null
  queryParams.value.payEndTime = null
  handleQuery()
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.goodsId)
  single.value = selection.length != 1
  multiple.value = !selection.length
}


// 查看详情按钮操作
function handleViewDetail(row) {
  reset()
  const _goodsId = row.goodsId
  getBuy(_goodsId).then(response => {
    form.value = response.data
    open.value = true
    title.value = "查看详情"
  })
}

/** 删除按钮操作 */
function handleDelete(row) {
  let bookNames;
  let confirmMessage;
  
  if (row.goodsId) {
    // 单个删除
    const bookName = row.goodsTitle ? `《${row.goodsTitle}》` : row.goodsId;
    confirmMessage = `是否确认删除我买到的书籍名称为${bookName}的购买记录？`;
    bookNames = row.goodsId;
  } else {
    // 多选删除
    if (ids.value.length === 1) {
      // 实际只选中一项
      const selectedRow = buyList.value.find(item => item.goodsId === ids.value[0]);
      const bookName = selectedRow?.goodsTitle ? `《${selectedRow.goodsTitle}》` : ids.value[0];
      confirmMessage = `是否确认删除我买到的书籍名称为${bookName}的购买记录？`;
      bookNames = ids.value[0];
    } else {
      // 真正的多选删除 - 为每个书名添加书名号
      const bookNameList = ids.value.map(id => {
        const selectedRow = buyList.value.find(item => item.goodsId === id);
        return selectedRow?.goodsTitle ? `《${selectedRow.goodsTitle}》` : id;
      });
      const bookNamesDisplay = bookNameList.join('、');
      confirmMessage = `是否确认删除我买到的书籍名称为${bookNamesDisplay}的购买记录？`;
      bookNames = ids.value;
    }
  }
  
  proxy.$modal.confirm(confirmMessage).then(function () {
    return delBuy(bookNames);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => { });
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('buy/buy/export', {
    ...queryParams.value
  }, `buy_${new Date().getTime()}.xlsx`)
}

getList()
</script>
