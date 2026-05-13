import { Request } from 'express';

export type RequestWithCookies = Request & {
  cookies: {
    refresh_token?: string;
  };
};