import { User } from '../models/User';
import { jwt } from '../utils/security';
import { resetLimiter } from '../middleware/rateLimit.middleware';

const sendTokenResponse = (user: User, statusCode: number, res: any) => {
  const token = jwt.sign({ id: user._id });
  const refreshToken = jwt.sign({ id: user._id, type: 'refresh' });

  // Remove password from output
  const { password, ...userWithoutPassword } = user;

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

    const user = await User.findOne({ email: normalizedEmail });

    // Use a consistent error message to prevent user enumeration
    const invalidCredsMsg = 'Invalid email or password';

    if (!user) {
      return res.status(401).json({ success: false, message: invalidCredsMsg });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: invalidCredsMsg });
    }
    
    // Reset rate limit on success
    resetLimiter(normalizedEmail);

    sendTokenResponse(user, 200, res);
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMe = async (req: any, res: any) => {
  // User is already attached to req by auth middleware
  const user = await User.findOne({ _id: req.user._id });
  
  if(!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
  }

  const { password, ...data } = user;
  res.status(200).json({ success: true, data });
};