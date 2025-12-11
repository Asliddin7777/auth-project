// Simulating Mongoose/MongoDB behavior
// Changed key to v3 to ensure clean state
const DB_KEY = 'secure_auth_db_users_v3';

export const db = {
  users: {
    find: () => {
      const data = localStorage.getItem(DB_KEY);
      return data ? JSON.parse(data) : [];
    },
    save: (users: any[]) => {
      localStorage.setItem(DB_KEY, JSON.stringify(users));
    },
    // Seed admin if empty
    init: () => {
      const users = db.users.find();
      if (!users.find((u: any) => u.email === 'admin@example.com')) {
        // Pre-hashed password for 'password123'
        // Logic must match utils/security.ts: `$2b$10$mockhashed${btoa(password)}`
        // btoa('password123') === 'cGFzc3dvcmQxMjM='
        const admin = {
          _id: 'admin-123',
          name: 'System Admin',
          email: 'admin@example.com',
          password: '$2b$10$mockhashedcGFzc3dvcmQxMjM=', 
          role: 'admin',
          createdAt: new Date().toISOString()
        };
        users.push(admin);
        db.users.save(users);
      }
    }
  }
};

db.users.init();