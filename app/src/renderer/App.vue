<template>
  <RouterView />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
let disposeNavigate: (() => void) | null = null

onMounted(() => {
  disposeNavigate = window.weighBarcodeAgent.onNavigate((path: string) => router.push(path))
})

onUnmounted(() => {
  disposeNavigate?.()
})
</script>

<style>
html, body, #app {
  height: 100%;
  margin: 0;
  padding: 0;
}
</style>
