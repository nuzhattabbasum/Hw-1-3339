<script setup>
defineProps({ busy: Boolean, message: String, error: String })
</script>

<template>
  <div role="status">
    <p v-if="busy">Loading…</p>
    <p v-else-if="message">{{ message }}</p>
  </div>
  <p v-if="error" class="error" role="alert">{{ error }}</p>
</template>
