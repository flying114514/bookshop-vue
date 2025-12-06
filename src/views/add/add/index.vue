<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="书籍名称" prop="goodsTitle">
        <el-input v-model="queryParams.goodsTitle" placeholder="请输入书籍名称" clearable @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="书籍分类" prop="categoryId">
        <el-select v-model="queryParams.categoryId" placeholder="请选择书籍分类" clearable style="width: 200px;">
          <el-option v-for="dict in good_category" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['add:add:add']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain icon="Delete" :disabled="multiple" @click="handleDelete"
          v-hasPermi="['add:add:remove']">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="addList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="书籍名称" align="center" prop="goodsTitle" />
      <el-table-column label="书籍分类" align="center" prop="categoryId">
        <template #default="scope">
          <dict-tag :options="good_category" :value="scope.row.categoryId" />
        </template>
      </el-table-column>
      <el-table-column label="价格" align="center" prop="currentPrice" />
      <el-table-column label="成色等级" align="center" prop="condition" />
      <el-table-column label="作者" align="center" prop="author" />
      <el-table-column label="出版社" align="center" prop="publisher" />
      <el-table-column label="商品描述" align="center" prop="description" />
      <el-table-column label="封面图" align="center" prop="coverImage" width="200">
        <template #default="scope">
          <image-preview :src="scope.row.coverImage" :width="150" :height="200" />
        </template>
      </el-table-column>
      <el-table-column label="配送方式" align="center" prop="deliveryType">
        <template #default="scope">
          <dict-tag :options="good_distribute" :value="scope.row.deliveryType" />
        </template>
      </el-table-column>
      <el-table-column label="位置信息" align="center" prop="location" />
      <el-table-column label="状态" align="center" prop="addStatus" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button v-if="scope.row.addStatus !== '卖掉了'" link type="primary" icon="Edit"
            @click="handleUpdate(scope.row)" v-hasPermi="['add:add:edit']">
            修改
          </el-button>
          <el-button v-if="scope.row.addStatus !== '卖掉了'" link type="primary" icon="Delete"
            @click="handleDelete(scope.row)" v-hasPermi="['add:add:remove']">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <!-- 添加或修改我发布的对话框 -->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="addRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="书籍名称" prop="goodsTitle">
          <el-input v-model="form.goodsTitle" placeholder="请输入书籍名称" />
        </el-form-item>
        <el-form-item label="书籍分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择书籍分类">
            <el-option v-for="dict in good_category" :key="dict.value" :label="dict.label"
              :value="parseInt(dict.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="价格" prop="currentPrice">
          <el-input v-model="form.currentPrice" placeholder="请输入价格" />
        </el-form-item>
        <el-form-item label="成色等级" prop="conditionLevel">
          <el-select v-model="form.conditionLevel" placeholder="请选择成色等级">
            <el-option v-for="dict in good_condition" :key="dict.value" :label="dict.label"
              :value="parseInt(dict.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="作者" prop="author">
          <el-input v-model="form.author" placeholder="请输入作者" />
        </el-form-item>
        <el-form-item label="出版社" prop="publisher">
          <el-input v-model="form.publisher" placeholder="请输入出版社" />
        </el-form-item>
        <el-form-item label="商品描述" prop="description">
          <el-input v-model="form.description" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="封面图" prop="coverImage">
          <image-upload v-model="form.coverImage" />
        </el-form-item>
        <el-form-item label="配送方式" prop="deliveryType">
          <el-select v-model="form.deliveryType" placeholder="请选择配送方式">
            <el-option v-for="dict in good_distribute" :key="dict.value" :label="dict.label"
              :value="parseInt(dict.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="位置信息" prop="location">
          <el-input v-model="form.location" placeholder="请输入位置信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Add">
import { listAdd, getAdd, delAdd, addAdd, updateAdd } from "@/api/add/add"

const { proxy } = getCurrentInstance()
const { good_category, good_distribute, good_condition } = proxy.useDict('good_category', 'good_distribute', 'good_condition')

const addList = ref([])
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
    goodsTitle: null,
    categoryId: null,
  },
  rules: {
    goodsTitle: [
      { required: true, message: "书籍名称不能为空", trigger: "blur" }
    ],
    categoryId: [
      { required: true, message: "书籍分类不能为空", trigger: "change" }
    ],
    currentPrice: [
      { required: true, message: "现价不能为空", trigger: "blur" }
    ],
    conditionLevel: [
      { required: true, message: "成色等级不能为空", trigger: "change" }
    ],
    description: [
      { required: true, message: "商品描述不能为空", trigger: "blur" }
    ],
    deliveryType: [
      { required: true, message: "配送方式不能为空", trigger: "change" }
    ],
    location: [
      { required: true, message: "位置信息不能为空", trigger: "blur" }
    ],
  }
})

const { queryParams, form, rules } = toRefs(data)

/** 查询我发布的列表 */
function getList() {
  loading.value = true
  listAdd(queryParams.value).then(response => {
    addList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}

// 取消按钮
function cancel() {
  open.value = false
  reset()
}

// 表单重置
function reset() {
  form.value = {
    goodsId: null,
    sellerId: null,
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
  proxy.resetForm("addRef")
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

/** 新增按钮操作 */
function handleAdd() {
  reset()
  open.value = true
  title.value = "添加我发布的"
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset()
  const _goodsId = row.goodsId || ids.value
  getAdd(_goodsId).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改我发布的"
  })
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["addRef"].validate(valid => {
    if (valid) {
      if (form.value.goodsId != null) {
        updateAdd(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
        })
      } else {
        addAdd(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          open.value = false
          getList()
        })
      }
    }
  })
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _goodsIds = row.goodsId || ids.value
  // 修改确认提示，显示书籍名称而不是ID，每本书都用书名号包裹
  let bookNames = '';
  if (row.goodsTitle) {
    // 单个删除
    bookNames = '《' + row.goodsTitle + '》';
  } else {
    // 批量删除
    bookNames = ids.value.map(id => {
      const item = addList.value.find(book => book.goodsId === id);
      return item ? '《' + item.goodsTitle + '》' : id;
    }).join(', ');
  }

  proxy.$modal.confirm('是否确认取消上架书籍名称为' + bookNames + '的书籍？').then(function () {
    return delAdd(_goodsIds);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => { });
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('add/add/export', {
    ...queryParams.value
  }, `add_${new Date().getTime()}.xlsx`)
}

getList()
</script>
