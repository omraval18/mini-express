/// <reference types="node" />

import { IncomingMessage, ServerResponse } from 'node:http';

export type NextFunction = (err?: Error) => void;

export interface Request extends IncomingMessage {
  path: string;
  query: Record<string, string | string[]>;
  params: Record<string, string>;
  body?: unknown;
}

export interface Response extends ServerResponse {
  status(code: number): Response;
  json(data: unknown): Response;
  send(data: unknown): Response;
  redirect(url: string, code?: number): Response;
}

export type Handler = (req: Request, res: Response, next: NextFunction) => void | Promise<void>;
export type ErrorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => void | Promise<void>;

export interface Router {
  use(path: string, ...handlers: Array<Handler | ErrorHandler | Router>): this;
  use(...handlers: Array<Handler | ErrorHandler | Router>): this;
  get(path: string, ...handlers: Handler[]): this;
  post(path: string, ...handlers: Handler[]): this;
  put(path: string, ...handlers: Handler[]): this;
  patch(path: string, ...handlers: Handler[]): this;
  delete(path: string, ...handlers: Handler[]): this;
  handle(req: Request, res: Response, done: NextFunction): void;
}

export interface Application extends Router {
  set(key: string, value: unknown): this;
  getSetting<T = unknown>(key: string): T | undefined;
  listen(port: number, callback?: () => void): import('node:http').Server;
}

export interface MiniExpress {
  (): Application;
  Router(): Router;
  json(): Handler;
  static(rootDir: string): Handler;
}

declare const mini: MiniExpress;
export = mini;
