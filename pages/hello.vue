<template>
  <div>
    <!-- 完整版 -->
    <input type="button" value="点一下" v-on:click="myClick" />
    <!-- 简化版 -->
    <input type="button" value="点一下" @click="myClick2" />
  </div>
</template>

<script>
export default {
  data() {
    return {

    }
  },
  methods: {
    // 函数名(参数列表) { 函数体 }
    myClick () {
      alert('弹出来了')
    },
    myClick2 () {
      // 将输出内容打印到浏览器的控制台
      console.info('打印内容')
      console.error('错误')
      console.warn('警告')
    }
  }
}
</script>

<style>

</style>
