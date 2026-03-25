<template>
  <div>
    <a href="url">第一个链接</a> <br>
    <a v-bind:href="url">第2个链接</a> <br>
    <a :href="url">第3个链接</a> <br>
    <a :href="url+'?uid='+userId">第4个链接</a> <br>
  </div>
</template>

<script>
export default {
  data() {
    return {
      url: 'http://www.baidu.com',
      userId : 110
    }
  },
}
</script>

<style>

</style>
