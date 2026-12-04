# Policy Management System

A Node.js application built using Express.js and MongoDB to manage policy data, process CSV/XLSX uploads using Worker Threads, search policies, aggregate user policies, monitor CPU usage, and schedule messages.

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JavaScript (ES6 Modules)
- Worker Threads
- Multer
- XLSX
- PM2
- Node Schedule

## Project Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd policy-management
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

```env
PORT=5900
MONGO_URI=mongodb://127.0.0.1:27017/policy_management
```

### 4. Start the application

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

Application runs at:

```text
http://localhost:5900
```

## Database Collections

The application uses six MongoDB collections:

| Collection | Description |
|---|---|
| Agent | Stores agent information |
| User | Stores user details |
| UserAccount | Stores user account information |
| LOB | Stores policy categories |
| Carrier | Stores insurance company information |
| Policy | Stores policy details and references |

## API Documentation

### 1. Upload CSV/XLSX File

Uploads and processes CSV or XLSX data using Node.js Worker Threads.

**Endpoint**

```http
POST /api/policies/upload
```

**Request Type:** `multipart/form-data`

| Key | Type |
|---|---|
| file | File |

Supported formats:
- CSV
- XLSX

**Sample Response**

```json
{
    "success": true,
    "message": "File imported successfully",
    "totalRecords": 1198,
    "policiesProcessed": 1198
}
```

### 2. Search Policies by Username

Searches user records by first name and retrieves associated policies.

**Endpoint**

```http
GET /api/policies/search?username=Lura
```

**Sample Response**

```json
{
    "success": true,
    "totalUsers": 1,
    "totalPolicies": 1,
    "data": []
}
```

### 3. Aggregate Policies by User

Retrieves users along with their associated policies and total policy count.

**Endpoint**

```http
GET /api/policies/aggregation
```

Uses MongoDB aggregation to retrieve user-wise policy information.

### 4. CPU Monitoring

Monitors Node.js process CPU utilization.

- CPU utilization is checked every 5 seconds.
- Three consecutive readings at or above 70% trigger process termination.
- PM2 automatically restarts the application.

Start using PM2:

```bash
pm2 start src/server.js --name policy-management --restart-delay 1000
```

Check application status:

```bash
pm2 status
```

View logs:

```bash
pm2 logs policy-management
```

### 5. Schedule Message

Schedules a message for insertion into MongoDB at the specified date and time.

**Endpoint**

```http
POST /api/messages/schedule
```

**Request Body**

```json
{
    "message": "Test scheduled message",
    "day": "2026-12-05",
    "time": "10:30"
}
```

Date format: `YYYY-MM-DD`

Time format: `HH:mm` (24-hour format).

**Sample Response**

```json
{
    "success": true,
    "message": "Message scheduled successfully",
    "scheduled_at": "2026-12-05T05:00:00.000Z"
}
```

## Dependencies

Main dependencies:

- express
- mongoose
- dotenv
- multer
- xlsx
- pidusage
- node-schedule

Development dependency:

- nodemon

## Notes

- MongoDB must be running before starting the application.
- CSV and XLSX uploads are processed using Worker Threads.
- Scheduled messages are inserted into MongoDB when their scheduled time arrives.
- PM2 is used to restart the application when the CPU threshold is exceeded.
- Scheduled jobs are maintained in application memory and are lost if the application restarts before execution.

## Application Port

```text
5900
```
