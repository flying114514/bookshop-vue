import request from '@/utils/request'

// 查询我发布的列表
export function listAdd(query) {
  return request({
    url: '/add/add/list',
    method: 'get',
    params: query
  })
}

// 查询我发布的详细
export function getAdd(goodsId) {
  return request({
    url: '/add/add/' + goodsId,
    method: 'get'
  })
}

// 新增我发布的
export function addAdd(data) {
  return request({
    url: '/add/add',
    method: 'post',
    data: data
  })
}

// 修改我发布的
export function updateAdd(data) {
  return request({
    url: '/add/add',
    method: 'put',
    data: data
  })
}

// 删除我发布的
export function delAdd(goodsId) {
  return request({
    url: '/add/add/' + goodsId,
    method: 'delete'
  })
}
