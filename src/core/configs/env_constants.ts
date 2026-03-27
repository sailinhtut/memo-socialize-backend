import * as dotenv from 'dotenv';
dotenv.config();

export const BASE_URL = process.env.BASE_URL ?? 'http://localhost:8000';
export const NODE_ENV = process.env.NODE_ENV ?? 'development';
export const IS_PRODUCTION = NODE_ENV === 'production';

export const JWT_SECRET = process.env.JWT_SECRET ?? 'fallback-secret';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '7d';
export const MONGO_URI =
  process.env.MONGO_URI ?? 'mongodb://localhost:27017/mydb';
