<script setup>
import { computed, reactive, ref } from 'vue'
import { useRecords, useRequest } from '../records.js'
import RecordTable from '../components/RecordTable.vue'
import RequestStatus from '../components/RequestStatus.vue'

const columns = { id: 'Class ID', name: 'Class Name' }
const store = useRecords()
const { busy, message, error, run } = useRequest()
const fields = reactive({ id: '', name: '' })
const listed = ref(false)
const rows = computed(() => listed.value
  ? [...store.courses].sort((a, b) => a.id.localeCompare(b.id))
  : [])

function listCourses() {
  run(async () => {
    await store.loadCourses()
    listed.value = true
    if (!rows.value.length) return 'No courses found.'
  })
}

function addCourse() {
  run(async () => {
    await store.add('courses', fields)
    Object.assign(fields, { id: '', name: '' })
    return 'Course added successfully.'
  })
}

function deleteCourse(course) {
  if (!window.confirm('Delete course ' + course.name + '?')) return
  run(async () => {
    await store.remove('courses', course.id)
    return 'Course deleted successfully.'
  })
}
</script>

<template>
  <h1>Add a Course</h1>
  <form @submit.prevent="addCourse">
    <div v-for="(label, field) in columns" :key="field">
      <label :for="'course-' + field">{{ label }}:</label>
      <input :id="'course-' + field" v-model.trim="fields[field]" required maxlength="120">
    </div>
    <button :disabled="busy">Add Course</button>
  </form>

  <h2>Courses List</h2>
  <button type="button" :disabled="busy" @click="listCourses">List Courses</button>
  <RecordTable :columns="columns" :rows="rows" label="Courses list" removable
    :busy="busy" @remove="deleteCourse" />
  <RequestStatus :busy="busy" :message="message" :error="error" />
</template>
