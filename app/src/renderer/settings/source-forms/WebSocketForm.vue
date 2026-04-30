<template>
  <div class="source-form">
    <div class="form-row">
      <label>地址</label>
      <input v-model="model.url" placeholder="ws://host:port/path" />
    </div>
    <div class="form-row">
      <label>Token</label>
      <input v-model="model.token" placeholder="可选" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { WebSocketSource } from '../../types'
const model = defineModel<WebSocketSource>({ required: true })
</script>

<style scoped src="./form.css" />
