/**
 * 路由中间件：检查用户是否已登录
 * 如果未登录，重定向到登录页
 */
export default function ({ route, redirect }) {
  // 只在客户端执行（服务端没有 localStorage）
  if (process.client) {
    // 获取白名单路由（不需要登录就能访问）
    const whiteList = ['/login', '/register']
    
    // 如果当前路由在白名单中，直接放行
    if (whiteList.includes(route.path)) {
      return
    }
    
    // 检查用户是否已登录
    const userInfo = localStorage.getItem('userInfo')
    
    if (!userInfo) {
      // 未登录，重定向到登录页
      return redirect('/login')
    }
  }
}
