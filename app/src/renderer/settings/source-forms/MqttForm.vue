<template>
  <div class="source-form">
    <div class="form-row">
      <label>主机</label>
      <input v-model="model.host" placeholder="broker.example.com" />
    </div>
    <div class="form-row">
      <label>端口</label>
      <input v-model.number="model.port" type="number" placeholder="1883" />
    </div>
    <div class="form-row">
      <label>主题</label>
      <input v-model="model.topic" placeholder="/weight" />
    </div>
    <div class="form-row">
      <label>用户名</label>
      <input v-model="model.username" placeholder="可选" />
    </div>
    <div class="form-row">
      <label>密码</label>
      <input v-model="model.password" type="password" placeholder="可选" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MqttSource } from '../../types'
const model = defineModel<MqttSource>({ required: true })
</script>

<style scoped src="./form.css" />
