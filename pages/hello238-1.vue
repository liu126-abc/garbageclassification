<template>
  <div>
    请输入内容：<input type="text" v-model="username"> <br/>
    用户输入的内容为：{{username}}
  </div>
</template>

<script>
export default {
  data() {
    return {
      username: ''
    }
  },
}
</script>

<style>

</style>
