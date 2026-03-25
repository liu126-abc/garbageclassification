/**
 * 管理员路由中间件：检查是否为管理员登录
 * 如果不是管理员或未登录，重定向到管理员登录页
 */
export default function ({ route, redirect }) {
  // 只在客户端执行（服务端没有 localStorage）
  if (process.client) {
    // 管理员登录页不需要验证
    if (route.path === '/admin/login') {
      return
    }
    
    // 检查是否是管理员路由
    if (route.path.startsWith('/admin')) {
      // 检查是否有 adminToken
      const adminToken = localStorage.getItem('adminToken')
      const adminUserInfo = localStorage.getItem('adminUserInfo')
      
      if (!adminToken || !adminUserInfo) {
        // 未登录，重定向到管理员登录页
        return redirect('/admin/login')
      }
      
      // 可选：验证是否为管理员角色
      try {
        const userInfo = JSON.parse(adminUserInfo)
        if (!userInfo || userInfo.role !== 'admin') {
          // 不是管理员，重定向到登录页
          return redirect('/admin/login')
        }
      } catch (e) {
        console.error('解析管理员信息失败', e)
        return redirect('/admin/login')
      }
    }
  }
}
