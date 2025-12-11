import { User } from '../models/User';

export const getUsers = async (req: any, res: any) => {
  try {
    const users = await User.find();
    // Sanitize
    const sanitizedUsers = users.map((u: any) => {
        const { password, ...rest } = u;
        return rest;
    });
    
    res.status(200).json({ success: true, count: users.length, data: sanitizedUsers });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
