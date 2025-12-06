import request from '@/utils/request'

// 查询商品信息列表
export function listInfo(query) {
  return request({
    url: '/info/info/list',
    method: 'get',
    params: query
  })
}

// 查询商品信息详细
export function getInfo(goodsId) {
  return request({
    url: '/info/info/' + goodsId,
    method: 'get'
  })
}

// 新增商品信息
export function addInfo(data) {
  return request({
    url: '/info/info',
    method: 'post',
    data: data
  })
}

// 修改商品信息
export function updateInfo(data) {
  return request({
    url: '/info/info',
    method: 'put',
    data: data
  })
}

// 删除商品信息
export function delInfo(goodsId) {
  return request({
    url: '/info/info/' + goodsId,
    method: 'delete'
  })
}

// 加入购物车
export function addToCart(data) {
  return request({
    url: '/info/info/addToCart',
    method: 'post',
    data: data
  })
}
