# SecureAuth System

This is a complete authentication system using React, Node.js, Express, MongoDB, and JWT.

## How to run locally

### 1. Prerequisites
- Node.js installed
- MongoDB installed and running (or use MongoDB Atlas connection string)

### 2. Setup
1. Download all files into a folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/secure_auth
   JWT_SECRET=your_super_secret_key_change_this
   ```

### 3. Running the App

**Start the Backend (Real Node Server)**
```bash
npm run server
```
*Note: Ensure you are using `server/server.real.ts` as the entry point, not the simulated `app.ts` used in the browser preview.*

**Start the Frontend (React)**
```bash
npm run dev
```

## Folder Structure for Real Deployment

When running locally, you should switch the `services/mockBackend.ts` to use `axios` to hit your real server instead of the simulated one.

**Example `services/api.ts` (to replace mockBackend):**
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('secure_auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const backend = {
  login: async (email, password) => (await api.post('/auth/login', { email, password })).data,
  // ... other methods
};
```
