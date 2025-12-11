import { db } from '../db';
import { bcrypt } from '../utils/security';
import { UserRole } from '../../types';

export class User {
  _id: string;
  name: string;
  email: string;
  password?: string;
  role: string;
  createdAt: string;

  constructor(data: any) {
    this._id = data._id || Math.random().toString(36).substr(2, 9);
    this.name = data.name;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role || UserRole.USER;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  static async findOne(query: { email?: string, _id?: string }) {
    const users = db.users.find();
    const user = users.find((u: any) => 
      (query.email && u.email === query.email) || 
      (query._id && u._id === query._id)
    );
    return user ? new User(user) : null;
  }

  static async find() {
    const users = db.users.find();
    return users.map((u: any) => new User(u));
  }

  static async create(userData: any) {
    const users = db.users.find();
    
    // Hash password before saving
    const hashedPassword = await bcrypt.hash(userData.password);
    
    const newUser = new User({
      ...userData,
      password: hashedPassword
    });

    users.push(newUser);
    db.users.save(users);
    return newUser;
  }

  async matchPassword(enteredPassword: string): Promise<boolean> {
    if (!this.password) return false;
    return await bcrypt.compare(enteredPassword, this.password);
  }
}
