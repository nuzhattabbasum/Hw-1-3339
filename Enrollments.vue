<script setup>
import { onMounted, ref, watch } from 'vue'
import { api, useRecords, useRequest } from '../records.js'
import RecordSelect from '../components/RecordSelect.vue'
import RecordTable from '../components/RecordTable.vue'
import RequestStatus from '../components/RequestStatus.vue'

const store = useRecords()
const { busy, message, error, run } = useRequest()
const studentId = ref('')
const courseId = ref('')
const rosterCourseId = ref('')
const rows = ref([])
const columns = { name: 'Name', id: 'ID', phone: 'Phone', zip: 'Zip' }

onMounted(() => run(async () => {
  await Promise.all([store.loadStudents(), store.loadCourses()])
  if (!store.students.length || !store.courses.length) {
    return 'Add a student and a course before enrolling.'
  }
}))

watch(rosterCourseId, () => { rows.value = [] })

async function loadRoster() {
  rows.value = await api('/courses/' + encodeURIComponent(rosterCourseId.value) + '/students')
}

function enroll() {
  run(async () => {
    await api('/enrollments', {
      method: 'POST',
      body: { studentId: studentId.value, courseId: courseId.value }
    })
    if (rosterCourseId.value === courseId.value) await loadRoster()
    return 'Student enrolled successfully.'
  })
}

function listStudents() {
  run(async () => {
    rows.value = []
    await loadRoster()
    if (!rows.value.length) return 'No students are enrolled in this course.'
  })
}
</script>

<template>
  <h1>Enroll Student in Course</h1>
  <form @submit.prevent="enroll">
    <div>
      <RecordSelect v-model="studentId" input-id="enroll-student" label="Student"
        :records="store.students" :disabled="busy" />
    </div>
    <div>
      <RecordSelect v-model="courseId" input-id="enroll-course" label="Course"
        :records="store.courses" :disabled="busy" />
    </div>
    <button :disabled="busy">Enroll Student</button>
  </form>

  <h2>Students in Course</h2>
  <form @submit.prevent="listStudents">
    <RecordSelect v-model="rosterCourseId" input-id="roster-course" label="Course"
      :records="store.courses" :disabled="busy" />
    <button :disabled="busy">List Students</button>
  </form>
  <RecordTable :columns="columns" :rows="rows" label="Students in course" />
  <RequestStatus :busy="busy" :message="message" :error="error" />
</template>
