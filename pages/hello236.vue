<template>
  <div>
    <div style="background-color:#ff0000">测试5555</div>
    <div :style="{'background-color':myColor}">测试6666</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      myColor: '#0000ff'
    }
  },
}
</script>

<style>

</style>


