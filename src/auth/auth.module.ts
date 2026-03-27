import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';
import { User, UserSchema } from 'src/domains/user/models/user';
import { UserModule } from 'src/domains/user/user.module';
import { AuthService } from './services/auth_service';
import { JwtStrategy } from './passport/jwt_strategy';
import { JwtAuthGuard } from './guards/auth_guard';
import { AuthController } from './controllers/auth_controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    UserModule,
  ],
  providers: [AuthService, JwtStrategy, JwtAuthGuard],
  controllers: [AuthController],
  exports: [JwtAuthGuard],
})
export class AuthModule {}
