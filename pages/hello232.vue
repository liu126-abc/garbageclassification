<template>
  <div>
    <div v-text="msg1"></div>
    <div v-text="msg2"></div>

    <div v-html="msg1"></div>
    <div v-html="msg2"></div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      msg1: '普通文本',
      msg2: '<a href="http://www.baidu.com">跳转到百度</a>'
    }
  },
}
</script>

<style>

</style>
