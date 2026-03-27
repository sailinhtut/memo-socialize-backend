import { Exclude } from 'class-transformer';
import { UserRole } from '../models/user';
import { BASE_URL } from 'src/core/configs/env_constants';

export class UserResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string | null;

  @Exclude()
  createdAt: Date;

  @Exclude()
  updatedAt: Date;

  constructor(user: Record<string, any>) {
    this.id = user._id?.toString();
    this.name = user.name;
    this.email = user.email;
    this.role = user.role;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;

    if (user.avatar) {
      this.avatarUrl = `${BASE_URL}/${user.avatar}`;
    } else {
      this.avatarUrl = user.avatar ?? null;
    }
  }
}
