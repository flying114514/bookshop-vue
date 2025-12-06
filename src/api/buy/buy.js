import request from '@/utils/request'

// 查询我买到的列表
export function listBuy(query) {
  return request({
    url: '/buy/buy/list',
    method: 'get',
    params: query
  })
}

// 查询我买到的详细
export function getBuy(goodsId) {
  return request({
    url: '/buy/buy/' + goodsId,
    method: 'get'
  })
}

// 新增我买到的
export function addBuy(data) {
  return request({
    url: '/buy/buy',
    method: 'post',
    data: data
  })
}

// 修改我买到的
export function updateBuy(data) {
  return request({
    url: '/buy/buy',
    method: 'put',
    data: data
  })
}

// 删除我买到的
export function delBuy(goodsId) {
  return request({
    url: '/buy/buy/' + goodsId,
    method: 'delete'
  })
}
