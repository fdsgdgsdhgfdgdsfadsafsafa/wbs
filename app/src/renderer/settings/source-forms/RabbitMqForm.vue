<template>
  <div class="source-form">
    <div class="form-row">
      <label>主机</label>
      <input v-model="model.host" placeholder="localhost" />
    </div>
    <div class="form-row">
      <label>端口</label>
      <input v-model.number="model.port" type="number" placeholder="5672" />
    </div>
    <div class="form-row">
      <label>虚拟主机</label>
      <input v-model="model.virtualHost" placeholder="/" />
    </div>
    <div class="form-row">
      <label>用户名</label>
      <input v-model="model.username" placeholder="guest" />
    </div>
    <div class="form-row">
      <label>密码</label>
      <input v-model="model.password" type="password" placeholder="guest" />
    </div>
    <div class="form-row">
      <label>Exchange</label>
      <input v-model="model.exchange" placeholder="weight.exchange" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RabbitMqSource } from '../../types'
const model = defineModel<RabbitMqSource>({ required: true })
</script>

<style scoped src="./form.css" />
