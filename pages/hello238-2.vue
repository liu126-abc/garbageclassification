<template>
  <div>
    用户名：<input type="text" v-model="user.username"> <br>
    密码：<input type="text" v-model="user.password"> <br>
    用户信息：{{user}}
  </div>
</template>

<script>
export default {
  data() {
    return {
      user: {
        username: '',
        password: ''
      }
    }
  },
}
</script>

<style>

</style>
