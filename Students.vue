<script setup>
import { reactive, ref } from 'vue'
import { api, useRecords, useRequest } from '../records.js'
import RecordTable from '../components/RecordTable.vue'
import RequestStatus from '../components/RequestStatus.vue'

const columns = { name: 'Name', id: 'ID', phone: 'Phone', zip: 'Zip' }
const store = useRecords()
const { busy, message, error, run } = useRequest()
const name = ref('')
const rows = ref([])
const fields = reactive({ name: '', id: '', phone: '', zip: '' })

function search() {
  run(async () => {
    rows.value = []
    rows.value = await api('/students?' + new URLSearchParams({ name: name.value }))
    if (!rows.value.length) return 'No students found.'
  })
}

function addStudent() {
  run(async () => {
    await store.add('students', fields)
    Object.assign(fields, { name: '', id: '', phone: '', zip: '' })
    return 'Student added successfully.'
  })
}

function deleteStudent(student) {
  if (!window.confirm('Delete student ' + student.name + '?')) return
  run(async () => {
    await store.remove('students', student.id)
    rows.value = rows.value.filter(row => row.id !== student.id)
    return 'Student deleted successfully.'
  })
}
</script>

<template>
  <h1>Search for a Student</h1>
  <form @submit.prevent="search">
    <label for="student-name">Student Name:</label>
    <input id="student-name" v-model.trim="name" required maxlength="120">
    <button :disabled="busy">Search</button>
  </form>

  <h1>Add a Student</h1>
  <form @submit.prevent="addStudent">
    <div v-for="(label, field) in columns" :key="field">
      <label :for="'add-' + field">{{ label }}:</label>
      <input :id="'add-' + field" v-model.trim="fields[field]" required maxlength="120"
        :type="field === 'phone' ? 'tel' : 'text'" :inputmode="field === 'zip' ? 'numeric' : undefined">
    </div>
    <button :disabled="busy">Add Student</button>
  </form>

  <h2>Result:</h2>
  <RecordTable :columns="columns" :rows="rows" label="Student search results" removable
    :busy="busy" @remove="deleteStudent" />
  <RequestStatus :busy="busy" :message="message" :error="error" />
</template>
