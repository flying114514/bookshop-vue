<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="书籍名称" prop="goodsTitle">
        <el-input v-model="queryParams.goodsTitle" placeholder="请输入书籍名称" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="success" plain icon="ShoppingCart" :disabled="multiple" @click="handleBatchPay">支付</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['cart:cart:remove']">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain icon="Download" @click="handleExport"
          v-hasPermi="['cart:cart:export']">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="cartList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="书籍名称" align="center" prop="goodsTitle" />
      <el-table-column label="现价" align="center" prop="currentPrice" />
      <el-table-column label="封面图" align="center" prop="coverImage" width="200">
        <template #default="scope">
          <image-preview :src="scope.row.coverImage" :width="150" :height="200" />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)"
            v-hasPermi="['cart:cart:remove']">删除</el-button>
          <el-button link type="primary" icon="ShoppingCart" @click="handleSinglePay(scope.row)">支付</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 支付确认对话框 -->
    <el-dialog title="支付确认" v-model="payDialogVisible" width="600px" append-to-body>
      <div class="pay-content">
        <div class="pay-items">
          <div v-for="item in payItems" :key="item.cartId" class="pay-item">
            <el-image :src="item.coverImage" class="item-image" :preview-src-list="[item.coverImage]"
              style="width: 150px; height: 200px;" />
            <div class="item-info">
              <div class="item-title">{{ item.goodsTitle }}</div>
              <div class="item-price">¥{{ item.currentPrice }}</div>
            </div>
          </div>
        </div>
        <div class="pay-total">
          <span>总计：</span>
          <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="payDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="confirmPay">支 付</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Cart">
import { listCart, getCart, delCart, addCart, updateCart, payCart } from "@/api/cart/cart"
import { onActivated } from 'vue' // 引入 onActivated

const { proxy } = getCurrentInstance()

const cartList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")
const payDialogVisible = ref(false)
const payItems = ref([])
const totalPrice = ref(0)
const payCartIds = ref([])

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    goodsTitle: null,
  },
  rules: {
  }
})

const { queryParams, form, rules } = toRefs(data)

/** 查询购物车列表 */
function getList() {
  loading.value = true
  listCart(queryParams.value).then(response => {
    cartList.value = response.rows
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
    cartId: null,
    goodsTitle: null,
    currentPrice: null,
    coverImage: null,
    userId: null,
    goodsId: null,
    quantity: null,
    selected: null,
    createBy: null,
    createTime: null,
    updateBy: null,
    updateTime: null
  }
  proxy.resetForm("cartRef")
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
  ids.value = selection.map(item => item.cartId)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
function handleAdd() {
  reset()
  open.value = true
  title.value = "添加购物车"
}
/** 提交按钮 */
function submitForm() {
  proxy.$refs["cartRef"].validate(valid => {
    if (valid) {
      if (form.value.cartId != null) {
        updateCart(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
        })
      } else {
        addCart(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          open.value = false
          getList()
        })
      }
    }
  })
}
/** 批量支付按钮操作 */
function handleBatchPay() {
  if (ids.value.length === 0) {
    proxy.$modal.msgWarning("请至少选择一项商品")
    return
  }

  // 获取选中的商品详情
  const selectedItems = cartList.value.filter(item => ids.value.includes(item.cartId))
  payItems.value = selectedItems
  totalPrice.value = selectedItems.reduce((sum, item) => sum + parseFloat(item.currentPrice || 0), 0)
  payCartIds.value = ids.value
  payDialogVisible.value = true
}

/** 单个商品支付操作 */
function handleSinglePay(row) {
  payItems.value = [row]
  totalPrice.value = parseFloat(row.currentPrice || 0)
  payCartIds.value = [row.cartId]
  payDialogVisible.value = true
}

/** 确认支付 */
function confirmPay() {
  payCart(payCartIds.value).then(response => {
    if (response.code === 200) {
      proxy.$modal.msgSuccess("支付成功")
      payDialogVisible.value = false
      getList()
    } else {
      proxy.$modal.msgError("支付失败：" + response.msg)
    }
  }).catch(error => {
    proxy.$modal.msgError("支付异常：" + error.message)
  })
}

/** 删除按钮操作 */
function handleDelete(row) {
  // 确定要删除的购物车ID
  const cartIds = row.cartId ? [row.cartId] : ids.value;
  // 获取对应的商品标题用于提示，并为每个书名加上书名号
  const goodsTitles = row.goodsTitle
    ? `《${row.goodsTitle}》`
    : cartList.value
      .filter(item => ids.value.includes(item.cartId))
      .map(item => `《${item.goodsTitle}》`)
      .join(",");

  proxy.$modal.confirm('是否确认删除书籍名称为' + goodsTitles + '的商品？').then(function () {
    // 将cartIds数组传递给后端（根据API要求可能需要转换为字符串）
    return delCart(cartIds)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => { })
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('cart/cart/export', {
    ...queryParams.value
  }, `cart_${new Date().getTime()}.xlsx`)
}

getList()
</script>

<style scoped>
.pay-content {
  padding: 20px;
}

.pay-items {
  max-height: 300px;
  overflow-y: auto;
}

.pay-item {
  display: flex;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid #eee;
}

.item-image {
  width: 60px;
  height: 60px;
  border-radius: 4px;
  margin-right: 15px;
}

.item-info {
  flex: 1;
}

.item-title {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 5px;
}

.item-price {
  color: #f56c6c;
  font-size: 16px;
  font-weight: 600;
}

.pay-total {
  text-align: right;
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.total-price {
  color: #f56c6c;
  font-size: 20px;
  font-weight: 600;
}
</style>