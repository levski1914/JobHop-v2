import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { JobsModule } from './jobs/jobs.module';

@Module({
  imports: [
   ConfigModule.forRoot({
  isGlobal: true,
  envFilePath: ['.env', '../../.env'],}),
    MongooseModule.forRoot(process.env.MONGODB_URI!),
    UsersModule,
    AuthModule,
    JobsModule, 
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
