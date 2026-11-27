<script setup>
defineProps({
  columns: { type: Object, required: true },
  rows: { type: Array, required: true },
  label: { type: String, required: true },
  removable: Boolean,
  busy: Boolean
})
defineEmits(['remove'])
</script>

<template>
  <div class="table-scroll">
    <table border="1" :aria-label="label">
      <thead>
        <tr>
          <th v-for="(heading, field) in columns" :key="field" scope="col">{{ heading }}</th>
          <th v-if="removable" scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.id">
          <td v-for="(_, field) in columns" :key="field">{{ row[field] }}</td>
          <td v-if="removable">
            <button type="button" :disabled="busy" :aria-label="'Delete ' + row.name + ' (' + row.id + ')'"
              @click="$emit('remove', row)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
