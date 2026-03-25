<template>
  <div>
    <h2>简单格式</h2>
    <div v-for="k in arr" :key="k">{{k}}</div>

    <h2>完整版</h2>
    <div v-for="(k,ii) in arr" :key="ii">
      {{ii + 1}} -- {{k}}
    </div>

    <h3>遍历数组对象</h3>
    <div v-for="(user,index) in userList" :key="index">
      {{user.username}} -- {{user.age}}
    </div>

    <h3>遍历数组对象--使用table展示数据</h3>
    <!-- table>tr*3>td*4 -->
    <table border="1">
      <tr>
        <td>姓名</td>
        <td>年龄</td>
      </tr>
      <tr v-for="(user,index) in userList" :key="index">
        <td>{{user.username}}</td>
        <td>{{user.age}} </td>
      </tr>
    </table>
  </div>
</template>

<script>
export default {
  data() {
    return {
      arr: ['抽烟','喝酒','烫头'],       //数组数组
      userList: [                       //数组对象数据  对象{key:value}
        {
          username: 'jack',
          age: 18
        },
        {
          username: 'rose',
          age: 21
        },
        {
          username: 'tom',
          age: 20
        },
      ]
    }
  },
}
</script>

<style>

</style>
