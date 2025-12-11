import { routes } from './routes/index';

// Helper class to mock Express Response
class MockResponse {
  statusCode: number = 200;
  body: any = null;

  status(code: number) {
    this.statusCode = code;
    return this;
  }

  json(data: any) {
    this.body = data;
    return this;
  }
}

// Helper to simulate request delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const app = {
  // Main handler for the simulated server
  handleRequest: async (method: string, url: string, body: any = null, headers: any = {}) => {
    // Artificial Network Delay
    await delay(300);

    // Parse Body: Simulate express.json() middleware
    // We deep copy the body to break references and ensure it acts like data sent over network
    let parsedBody = body;
    try {
      if (body && typeof body === 'object') {
        parsedBody = JSON.parse(JSON.stringify(body));
      } else if (typeof body === 'string') {
        parsedBody = JSON.parse(body);
      }
    } catch (e) {
      console.warn("Failed to parse body", e);
      parsedBody = body;
    }

    // Mock Request Object
    const req = {
      method,
      url,
      body: parsedBody,
      headers: {
        'content-type': 'application/json',
        ...headers,
      },
      user: null
    };

    const res = new MockResponse();

    // Routing
    const routeKey = `${method} ${url}`;
    const handlers = routes[routeKey];

    if (!handlers) {
      return res.status(404).json({ success: false, message: 'Route not found' });
    }

    try {
      // Execute middleware chain
      for (const handler of handlers) {
        let nextCalled = false;
        const next = () => { nextCalled = true; };
        
        await handler(req, res, next);
        
        // If middleware returned a response (didn't call next), stop chain
        if (!nextCalled && res.body) {
          break;
        }
      }
    } catch (error: any) {
      console.error('Server Error:', error);
      return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }

    return res;
  }
};