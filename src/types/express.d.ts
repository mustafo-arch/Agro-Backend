import 'express';

declare module 'express' {
  interface Request {
    cookies: {
      refresh_token?: string;
    };
  }
}