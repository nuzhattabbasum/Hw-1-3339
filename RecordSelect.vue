<script setup>
const selection = defineModel({ type: String, required: true })
defineProps({
  inputId: { type: String, required: true },
  label: { type: String, required: true },
  records: { type: Array, required: true },
  disabled: Boolean
})
</script>

<template>
  <label :for="inputId">Select {{ label }}:</label>
  <select :id="inputId" v-model="selection" :disabled="disabled" required>
    <option value="">-- Select {{ label }} --</option>
    <option v-for="record in records" :key="record.id" :value="record.id">
      {{ record.name }} ({{ record.id }})
    </option>
  </select>
</template>
