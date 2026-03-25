<template>
  <div>
    用户名：{{username}} <br/>
    年龄：{{age}} <br/>
    计算：{{1+2+3}} <br/>
    拼接：{{'法外狂徒' + username}}
  </div>
</template>

<script>
export default {
  data() {
    return {
      username: "张三",
      age: 18
    }
  },
}
</script>

<style>

</style>
