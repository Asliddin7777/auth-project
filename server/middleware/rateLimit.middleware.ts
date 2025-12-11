// Simple memory-based rate limiter
const attempts = new Map<string, { count: number, resetTime: number }>();
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

export const loginRateLimit = (req: any, res: any, next: Function) => {
  const ip = 'mock-ip'; // In browser we don't have IP, so we'd use email if available in body, or global for demo
  const key = req.body.email || ip; 
  
  const now = Date.now();
  const record = attempts.get(key) || { count: 0, resetTime: now + WINDOW_MS };

  if (now > record.resetTime) {
    record.count = 0;
    record.resetTime = now + WINDOW_MS;
  }

  if (record.count >= MAX_ATTEMPTS) {
    return res.status(429).json({ 
      success: false, 
      message: 'Too many login attempts, please try again later' 
    });
  }

  record.count++;
  attempts.set(key, record);
  
  // Clean up successful logins or handle decrementing in controller in a real app
  // For this middleware, we just count attempts.
  next();
};

export const resetLimiter = (email: string) => {
    attempts.delete(email);
};
