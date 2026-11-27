# CIS 3339 Homework 1
Nuzhat Tabbasum

A student management application with Vue 3 Composition API, Vue Router, Pinia, Express, and MongoDB.

## Requirements

- Node.js 22.12 or newer and npm
- MongoDB Community Edition installed locally
- A modern browser

## Run the production build

Start the local MongoDB service before running the app. If you installed MongoDB as a service, start that service (for example, `sudo systemctl start mongod` on Linux, `brew services start mongodb-community@8.0` for the Homebrew 8.0 formula on macOS, or `Start-Service MongoDB` in an administrator PowerShell on Windows). If you installed only the MongoDB binaries, run `mongod --dbpath <existing-writable-data-directory>` in a separate terminal.

From the project root:

```bash
npm ci
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000). Express serves the built Vue app and its API on the same port.

## Environment

The included root `.env` contains `MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1` and `PORT=3000`. MongoDB must be listening locally on port 27017. The server creates the collections, validators, and indexes automatically on startup. The database starts empty, and records remain available after restarting the server.

## Using the app

- **Students** lets you add records, search by exact name, and delete by ID.
- **Courses** lets you add classes, list them, and delete by class ID.
- **Enrollments** loads existing students and courses into dropdowns and lets you enroll students and list course rosters.
- Student IDs, course IDs, and student-course pairs are unique. Deleting a student or course removes their associated enrollments.

For a quick check, add John (1001, 555-1234, 77001) and Jane (1002, 555-5678, 77002). Search for John, add courses CIS 3339 and CIS 3368, and enroll both students in CIS 3339. Check that the roster shows both students and that repeating an enrollment or reusing an ID displays an error. Restart the server and check that the roster still shows both. Delete John and check that only Jane remains. Delete CIS 3339, recreate it using the same ID, and check that its roster is empty.

## Submission

Commit the project source, lockfile, and root `.env` to your GitHub repository. Confirm that `git ls-files .env` prints `.env`. The `.gitignore` excludes dependencies and build output. Submit the accessible GitHub repository URL in the Homework 1 assignment.
