<script setup lang="ts">
import { RouterView } from 'vue-router';
import Toaster from './components/Toaster.vue';
// Main TechTrack app shell
</script>

<template>
  <div class="app">
    <RouterView />
    <Toaster />
  </div>
</template>

<style scoped>
.app { 
  font-family: system-ui, Arial;
  min-height: 100vh;
}
</style>
