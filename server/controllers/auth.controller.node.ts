import User from '../models/User.mongo';
import { jwt } from '../utils/security';
import { resetLimiter } from '../middleware/rateLimit.middleware';

// Re-implementing for Node.js environment to import from User.mongo
// This ensures 'npm run server' works locally with real MongoDB

const sendTokenResponse = (user: any, statusCode: number, res: any) => {
  const token = jwt.sign({ id: user._id });
  const refreshToken = jwt.sign({ id: user._id, type: 'refresh' });

  // Handle password removal safely for mongoose doc
  const userObj = user.toObject ? user.toObject() : user;
  const { password, ...userWithoutPassword } = userObj;

  res.status(statusCode).json({
    success: true,
    token,
    refreshToken,
    user: userWithoutPassword
  });
};

export const register = async (req: any, res: any) => {
  try {
    const { name, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: 'user'
    });

    sendTokenResponse(user, 201, res);
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const login = async (req: any, res: any) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide an email and password' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    const invalidCredsMsg = 'Invalid email or password';

    if (!user) {
      return res.status(401).json({ success: false, message: invalidCredsMsg });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: invalidCredsMsg });
    }
    
    resetLimiter(normalizedEmail);

    sendTokenResponse(user, 200, res);
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMe = async (req: any, res: any) => {
  const user = await User.findById(req.user._id);
  
  if(!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.status(200).json({ success: true, data: user });
};