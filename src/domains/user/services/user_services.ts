import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../models/user';
import { UpdateUserDto } from '../dtos/update_user';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userModel.find().exec();
  }

  async findById(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException(`User #${id} not found`);
    return user;
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).select('+password').exec();
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    if (dto.email) {
      const existing = await this.userModel.findOne({ email: dto.email });
      if (existing && existing.id !== id) {
        throw new ConflictException('Email already in use');
      }
    }

    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }

    const updated = await this.userModel
      .findByIdAndUpdate(id, dto, { new: true })
      .exec();

    if (!updated) throw new NotFoundException(`User #${id} not found`);
    return updated;
  }

  async updateAvatar(id: string, relativePath: string): Promise<UserDocument> {
    const updated = await this.userModel
      .findByIdAndUpdate(id, { avatar: relativePath }, { new: true })
      .exec();
    if (!updated) throw new NotFoundException(`User #${id} not found`);
    return updated;
  }

  async getAvatar(id: string): Promise<string | null> {
    const user = await this.userModel.findById(id).select('avatar').exec();
    return user?.avatar ?? null;
  }

  async removeAvatar(id: string): Promise<UserDocument> {
    const updated = await this.userModel
      .findByIdAndUpdate(id, { avatar: null }, { new: true })
      .exec();
    if (!updated) throw new NotFoundException(`User #${id} not found`);
    return updated;
  }

  async remove(id: string): Promise<void> {
    const result = await this.userModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException(`User #${id} not found`);
  }
}
