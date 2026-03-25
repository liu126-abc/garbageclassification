/**
 * 邮箱验证码服务
 * 支持开发环境模拟和生产环境真实发送
 */

// 验证码存储 (生产环境应使用 Redis)
const emailCodes = new Map()

/**
 * 生成 6 位随机验证码
 */
export function generateCode() {
  return Math.random().toString().slice(-6)
}

/**
 * 发送验证码到邮箱 (模拟)
 * @param {string} email - 邮箱地址
 * @param {string} type - 验证码类型 (REGISTER, RESET_PASSWORD)
 * @returns {Promise<boolean>}
 */
export async function sendVerificationCode(email, type = 'REGISTER') {
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // 生成验证码
  const code = generateCode()
  
  // 存储验证码，5 分钟过期
  const expireTime = Date.now() + 5 * 60 * 1000
  emailCodes.set(email, { code, type, expireTime })
  
  // 模拟发送邮件 (实际应调用邮件服务 API)
  console.log(`📧 验证码邮件已发送到: ${email}`)
  console.log(`验证码: ${code} (5 分钟有效)`)
  
  // 在开发环境下，可以在控制台显示验证码
  if (process.env.NODE_ENV === 'development') {
    // 开发环境下，同时存储到 localStorage 方便查看
    localStorage.setItem('dev_verification_code', JSON.stringify({
      email,
      code,
      type,
      sendTime: new Date().toLocaleString()
    }))
  }
  
  return true
}

/**
 * 验证邮箱验证码
 * @param {string} email - 邮箱地址
 * @param {string} code - 验证码
 * @param {string} type - 验证码类型
 * @returns {Promise<boolean>}
 */
export async function verifyCode(email, code, type = 'REGISTER') {
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 500))
  
  // 开发环境：从内存验证
  if (process.env.NODE_ENV === 'development') {
    const stored = emailCodes.get(email)
    
    if (!stored) {
      console.error('验证码不存在或已过期')
      return false
    }
    
    // 检查是否过期
    if (Date.now() > stored.expireTime) {
      emailCodes.delete(email)
      console.error('验证码已过期')
      return false
    }
    
    // 验证类型是否匹配
    if (stored.type !== type) {
      console.error('验证码类型不匹配')
      return false
    }
    
    // 验证验证码是否正确
    if (stored.code !== code) {
      console.error('验证码错误')
      return false
    }
    
    // 验证成功，删除验证码
    emailCodes.delete(email)
    console.log('验证码验证成功')
    return true
  }
  
  // 生产环境：调用后端 API 验证
  try {
    const response = await fetch('/api/user/verify-code', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email,
        code,
        type
      })
    })
    
    const result = await response.json()
    return result.code === 200
  } catch (error) {
    console.error('验证失败:', error)
    return false
  }
}

/**
 * 获取开发环境下的验证码 (仅用于调试)
 */
export function getDevVerificationCode() {
  if (process.env.NODE_ENV === 'development') {
    const data = localStorage.getItem('dev_verification_code')
    if (data) {
      return JSON.parse(data)
    }
  }
  return null
}

/**
 * 清除开发环境验证码
 */
export function clearDevVerificationCode() {
  if (process.env.NODE_ENV === 'development') {
    localStorage.removeItem('dev_verification_code')
  }
}
