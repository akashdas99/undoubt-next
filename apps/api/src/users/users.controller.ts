import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AnswersService } from '../answers/answers.service.js';
import { ListAnswersQueryDto } from '../answers/dto/answer.dto.js';
import { InternalSecretGuard } from '../common/session/internal-secret.guard.js';
import { OptionalSession, Public } from '../common/session/session.guard.js';
import { OptionalUser, type RequestUser } from '../common/session/user.js';
import { ListQuestionsQueryDto } from '../questions/dto/question.dto.js';
import { QuestionsService } from '../questions/questions.service.js';
import { ProfilePictureDto } from './dto/profile-picture.dto.js';
import { TopContributorsQueryDto } from './dto/users-query.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@Controller()
export class UsersController {
  constructor(
    private readonly users: UsersService,
    private readonly questions: QuestionsService,
    private readonly answers: AnswersService,
  ) {}

  @Get('contributors')
  @Public()
  @ApiOperation({ summary: 'Top contributors' })
  contributors(@Query() query: TopContributorsQueryDto) {
    return this.users.topContributors(query.limit);
  }

  @Get('users/:userName')
  @OptionalSession()
  @ApiOperation({ summary: 'Profile by username, with email for its owner' })
  byUserName(
    @OptionalUser() user: RequestUser | undefined,
    @Param('userName') userName: string,
  ) {
    return this.users.byUserName(userName, user?.id ?? null);
  }

  @Get('users/:userName/questions')
  @OptionalSession()
  @ApiOperation({ summary: 'Questions by a user' })
  questionsOf(
    @OptionalUser() user: RequestUser | undefined,
    @Param('userName') userName: string,
    @Query() query: ListQuestionsQueryDto,
  ) {
    return this.questions.list(
      { ...query, authorUserName: userName },
      user?.id ?? null,
    );
  }

  @Get('users/:userName/answers')
  @OptionalSession()
  @ApiOperation({ summary: 'Answers by a user' })
  answersOf(
    @OptionalUser() user: RequestUser | undefined,
    @Param('userName') userName: string,
    @Query() query: ListAnswersQueryDto,
  ) {
    return this.answers.list(
      { authorUserName: userName },
      query,
      user?.id ?? null,
    );
  }

  @Patch('users/:id/profile-picture')
  @Public()
  @UseGuards(InternalSecretGuard)
  @ApiOperation({ summary: 'Set profile picture (internal)' })
  setProfilePicture(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ProfilePictureDto,
  ) {
    return this.users.setProfilePicture(id, body.pathname);
  }
}
