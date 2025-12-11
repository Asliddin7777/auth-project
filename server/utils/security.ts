// Simulating bcrypt and jsonwebtoken libraries

export const bcrypt = {
  hash: async (password: string): Promise<string> => {
    // In a real app: await bcrypt.hash(password, 10)
    return `$2b$10$mockhashed${btoa(password)}`;
  },
  compare: async (password: string, hash: string): Promise<boolean> => {
    // In a real app: await bcrypt.compare(password, hash)
    const mockHash = `$2b$10$mockhashed${btoa(password)}`;
    return mockHash === hash;
  }
};

export const jwt = {
  sign: (payload: any): string => {
    // In a real app: jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '30d' })
    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const body = btoa(JSON.stringify({ ...payload, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 }));
    return `${header}.${body}.mock_signature`;
  },
  verify: (token: string): any => {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) throw new Error("Invalid token");
      const body = JSON.parse(atob(parts[1]));
      if (body.exp < Date.now()) throw new Error("Token expired");
      return body;
    } catch (e) {
      throw new Error("Invalid token");
    }
  }
};
