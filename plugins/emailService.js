import Vue from 'vue'
import { sendVerificationCode, verifyCode, getDevVerificationCode } from '@/utils/emailService'

// 将邮箱服务挂载到 Vue 原型上
Vue.prototype.$emailService = {
  sendCode: sendVerificationCode,
  verifyCode: verifyCode,
  getDevCode: getDevVerificationCode
}

console.log('Email service plugin loaded')
