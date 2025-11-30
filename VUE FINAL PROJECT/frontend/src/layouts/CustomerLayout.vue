<script setup lang="ts">
import { RouterView } from 'vue-router';
import EasyPCHeader from '../components/EasyPCHeader.vue';
</script>
<template>
  <div>
    <EasyPCHeader />
    <RouterView />
  </div>
</template>
