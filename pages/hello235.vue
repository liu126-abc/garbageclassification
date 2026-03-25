<template>
  <div>
    <div class="hello">测试</div>

    <div :class="myClass">测试2</div>

    <div :class="{'hello':true}">测试3</div>

    <div :class="['hello', 'hello2']">测试4</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      myClass: 'hello2'
    }
  },
}
</script>

<style>
  .hello {
    background-color: #ff0000;
  }

  .hello2 {
    background-color: #ffff00;
  }
</style>
