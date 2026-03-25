<template>
  <div>
    <div v-show="flag1">show操作</div>
    <div v-if="flag2">if操作</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      flag1: false,
      flag2: false
    }
  },
}
</script>

<style>

</style>
