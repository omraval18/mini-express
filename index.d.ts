/// <reference types="node" />

import { IncomingMessage, ServerResponse } from 'node:http';

declare namespace mini {
  type NextFunction = (err?: Error) => void;

  interface Request extends IncomingMessage {
    path: string;
    query: Record<string, string | string[]>;
    params: Record<string, string>;
    body?: unknown;
  }

  interface Response extends ServerResponse {
    status(code: number): Response;
    json(data: unknown): Response;
    send(data: unknown): Response;
    redirect(url: string, code?: number): Response;
  }

  type Handler = (req: Request, res: Response, next: NextFunction) => void | Promise<void>;
  type ErrorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => void | Promise<void>;

  interface FileRoutesOptions {
    basePath?: string;
  }

  interface FileRouteModule {
    get?: Handler;
    post?: Handler;
    put?: Handler;
    patch?: Handler;
    delete?: Handler;
  }

  interface Router {
    use(path: string, ...handlers: Array<Handler | ErrorHandler | Router>): this;
    use(...handlers: Array<Handler | ErrorHandler | Router>): this;
    get(path: string, ...handlers: Handler[]): this;
    post(path: string, ...handlers: Handler[]): this;
    put(path: string, ...handlers: Handler[]): this;
    patch(path: string, ...handlers: Handler[]): this;
    delete(path: string, ...handlers: Handler[]): this;
    handle(req: Request, res: Response, done: NextFunction): void;
  }

  interface Application extends Router {
    set(key: string, value: unknown): this;
    getSetting<T = unknown>(key: string): T | undefined;
    useFileRoutes(apiDir: string, options?: FileRoutesOptions): this;
    listen(port: number, callback?: () => void): import('node:http').Server;
  }

  interface MiniExpress {
    (): Application;
    Router(): Router;
    json(): Handler;
    static(rootDir: string): Handler;
    fileRoutes(apiDir: string, options?: FileRoutesOptions): Router;
  }
}

declare const mini: mini.MiniExpress;
export = mini;
