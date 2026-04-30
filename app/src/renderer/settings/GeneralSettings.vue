<template>
  <div class="general-settings">
    <h3 class="section-title">&#24120;&#35268;</h3>
    <div class="form-row">
      <label>&#23458;&#25143;&#31471;&#21517;&#31216;</label>
      <input v-model="model.clientName" placeholder="&#22914;&#65306;1#&#31204;" />
    </div>
    <div class="form-row">
      <label>&#23458;&#25143;&#31471;&#32534;&#30721;</label>
      <input v-model="model.clientCode" placeholder="&#22914;&#65306;PACK-WS-01" />
    </div>
    <div class="form-row">
      <label>&#26381;&#21153;&#31471;&#22320;&#22336;</label>
      <input v-model="model.serverBaseUrl" placeholder="&#22914;&#65306;http://192.168.1.100:8080" />
    </div>
    <div class="form-row">
      <label>&#26356;&#26032;&#22320;&#22336;</label>
      <input
        v-model="model.updateBaseUrl"
        placeholder="&#39318;&#27425;&#36816;&#34892;&#26102;&#37197;&#32622;&#65292;&#30041;&#31354;&#21017;&#19981;&#26816;&#26597;&#26356;&#26032;"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AppConfig } from '../types'

const model = defineModel<
  Pick<AppConfig, 'clientName' | 'clientCode' | 'serverBaseUrl' | 'updateBaseUrl'>
>({ required: true })
</script>

<style scoped>
.general-settings { padding: 24px; }
.section-title { margin: 0 0 20px; font-size: 16px; font-weight: 600; color: #333; }
.form-row { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.form-row label { width: 90px; flex-shrink: 0; font-size: 14px; color: #555; text-align: right; }
.form-row input { flex: 1; max-width: 420px; padding: 6px 10px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; }
.form-row input:focus { outline: none; border-color: #1565C0; }
</style>
