import { Module } from '@nestjs/common';
import { AnswersModule } from '../answers/answers.module.js';
import { QuestionsModule } from '../questions/questions.module.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  imports: [QuestionsModule, AnswersModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
