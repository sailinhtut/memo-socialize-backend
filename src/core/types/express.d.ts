/* eslint-disable @typescript-eslint/no-empty-object-type */
import { UserResponse } from 'src/domains/user/dtos/user_response';

declare global {
  namespace Express {
    interface User extends UserResponse {}
  }
}

export {};
