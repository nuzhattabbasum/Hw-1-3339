import express from 'express'
import dotenv from 'dotenv'
import { MongoClient } from 'mongodb'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true })

const studentFields = { name: 'Name', id: 'Student ID', phone: 'Phone', zip: 'ZIP code' }
const courseFields = { id: 'Class ID', name: 'Class name' }
const enrollmentFields = { studentId: 'Student', courseId: 'Course' }
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const app = express()
const api = express.Router()

function fail(status, message) {
  throw Object.assign(new Error(message), { status })
}

function required(value, label) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > 120) {
    fail(400, label + ' is required and must be 120 characters or fewer.')
  }
  return value.trim()
}

function validated(body, fields) {
  return Object.fromEntries(Object.entries(fields).map(([key, label]) => [
    key, required(body?.[key], label)
  ]))
}

async function initialize(db, name, fields, index) {
  const schema = {
    bsonType: 'object',
    required: Object.keys(fields),
    properties: Object.fromEntries(Object.keys(fields).map(key => [
      key, { bsonType: 'string', minLength: 1, maxLength: 120 }
    ]))
  }
  try {
    await db.createCollection(name, { validator: { $jsonSchema: schema } })
  } catch (error) {
    if (error.code !== 48) throw error
  }
  const collection = db.collection(name)
  await collection.createIndex(index, { unique: true })
  return collection
}

async function start() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in the root .env file.')
  const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  await client.connect()
  const db = client.db()
  const students = await initialize(db, 'students', studentFields, { id: 1 })
  const courses = await initialize(db, 'courses', courseFields, { id: 1 })
  const enrollments = await initialize(db, 'enrollments', enrollmentFields, { courseId: 1, studentId: 1 })
  await enrollments.createIndex({ studentId: 1 })

  // One local server serializes writes so enrollment creation and parent deletion
  // cannot interleave. Remove dependent rows first to preserve valid references.
  let pendingWrite = Promise.resolve()
  function write(handler) {
    return (req, res) => {
      const operation = pendingWrite.then(() => handler(req, res))
      pendingWrite = operation.catch(() => {})
      return operation
    }
  }

  function registerRecords(path, collection, fields, label, reference) {
    api.post(path, write(async (req, res) => {
      const record = validated(req.body, fields)
      try {
        await collection.insertOne({ ...record })
      } catch (error) {
        if (error.code === 11000) fail(409, label + ' ID already exists.')
        throw error
      }
      res.status(201).json(record)
    }))

    api.delete(path + '/:id', write(async (req, res) => {
      const id = req.params.id
      if (!await collection.findOne({ id })) fail(404, label + ' not found.')
      await enrollments.deleteMany({ [reference]: id })
      await collection.deleteOne({ id })
      res.status(204).end()
    }))
  }

  registerRecords('/students', students, studentFields, 'Student', 'studentId')
  registerRecords('/courses', courses, courseFields, 'Course', 'courseId')

  api.get('/students', async (req, res) => {
    const filter = Object.hasOwn(req.query, 'name')
      ? { name: required(req.query.name, 'Student name') }
      : {}
    res.json(await students.find(filter).project({ _id: 0 }).sort({ name: 1, id: 1 }).toArray())
  })

  api.get('/courses', async (_req, res) => {
    res.json(await courses.find().project({ _id: 0 }).sort({ id: 1 }).toArray())
  })

  api.post('/enrollments', write(async (req, res) => {
    const enrollment = validated(req.body, enrollmentFields)
    const [student, course] = await Promise.all([
      students.findOne({ id: enrollment.studentId }),
      courses.findOne({ id: enrollment.courseId })
    ])
    if (!student) fail(404, 'Student not found.')
    if (!course) fail(404, 'Course not found.')
    try {
      await enrollments.insertOne({ ...enrollment })
    } catch (error) {
      if (error.code === 11000) fail(409, 'This student is already enrolled in that course.')
      throw error
    }
    res.status(201).json(enrollment)
  }))

  api.get('/courses/:id/students', async (req, res) => {
    const courseId = req.params.id
    if (!await courses.findOne({ id: courseId })) fail(404, 'Course not found.')
    const ids = await enrollments.distinct('studentId', { courseId })
    res.json(await students.find({ id: { $in: ids } })
      .project({ _id: 0 }).sort({ name: 1, id: 1 }).toArray())
  })

  app.use('/api', express.json(), api)
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API endpoint not found.' }))
  app.use(express.static(dist))
  app.get(['/courses', '/enrollments'], (_req, res) => res.sendFile(join(dist, 'index.html')))
  app.use((error, _req, res, _next) => {
    const status = error.status ?? 500
    if (status >= 500) console.error(error)
    res.status(status).json({
      error: status >= 500 ? 'The server could not complete the request.' : error.message
    })
  })

  const port = Number(process.env.PORT ?? 3000)
  const server = app.listen(port, () => console.log('Open http://localhost:' + port))
  server.on('error', async error => {
    console.error('Could not start HTTP server:', error.message)
    await client.close()
    process.exitCode = 1
  })
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(() => client.close()))
  }
}

start().catch(error => {
  console.error('Startup failed. Check that local MongoDB is running and .env is correct.', error.message)
  process.exit(1)
})
