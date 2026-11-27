import { ref } from 'vue'
import { defineStore } from 'pinia'

export async function api(path, { method = 'GET', body } = {}) {
  const response = await fetch('/api' + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  })
  if (response.status === 204) return
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result
}

export const useRecords = defineStore('records', () => {
  const students = ref([])
  const courses = ref([])

  async function loadStudents() {
    students.value = await api('/students')
  }

  async function loadCourses() {
    courses.value = await api('/courses')
  }

  async function add(kind, values) {
    const record = await api('/' + kind, { method: 'POST', body: values })
    const list = kind === 'students' ? students : courses
    list.value.push(record)
  }

  async function remove(kind, id) {
    await api('/' + kind + '/' + encodeURIComponent(id), { method: 'DELETE' })
    const list = kind === 'students' ? students : courses
    list.value = list.value.filter(record => record.id !== id)
  }

  return { students, courses, loadStudents, loadCourses, add, remove }
})

export function useRequest() {
  const busy = ref(false)
  const message = ref('')
  const error = ref('')
  async function run(action) {
    if (busy.value) return
    busy.value = true
    message.value = ''
    error.value = ''
    try {
      message.value = await action() || ''
    } catch (failure) {
      error.value = failure.message
    } finally {
      busy.value = false
    }
  }
  return { busy, message, error, run }
}
