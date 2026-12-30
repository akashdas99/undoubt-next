import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  OptionalSession,
  Public,
} from '../common/session/session.guard.js';
import {
  CurrentUser,
  OptionalUser,
  type RequestUser,
} from '../common/session/user.js';
import {
  AnswerDto,
  CommentDto,
  ListAnswersQueryDto,
  ListCommentsQueryDto,
  VoteBodyDto,
} from './dto/answer.dto.js';
import { AnswersService } from './answers.service.js';

@ApiTags('answers')
@Controller()
export class AnswersController {
  constructor(private readonly answers: AnswersService) {}

  @Get('questions/:slug/answers')
  @OptionalSession()
  @ApiOperation({ summary: 'Answers for a question' })
  list(
    @OptionalUser() user: RequestUser | undefined,
    @Param('slug') slug: string,
    @Query() query: ListAnswersQueryDto,
  ) {
    return this.answers.list({ questionSlug: slug }, query, user?.id ?? null);
  }

  @Get('questions/:slug/accepted-answer')
  @Public()
  @ApiOperation({ summary: 'Accepted answer content for a question' })
  accepted(@Param('slug') slug: string) {
    return this.answers.acceptedBySlug(slug);
  }

  @Get('answers/:id/stats')
  @OptionalSession()
  @ApiOperation({ summary: 'Answer stats and the caller vote' })
  stats(
    @OptionalUser() user: RequestUser | undefined,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.answers.statsById(id, user?.id ?? null);
  }

  @Post('questions/:slug/answers')
  @HttpCode(201)
  @ApiOperation({ summary: 'Add an answer' })
  create(
    @CurrentUser() user: RequestUser,
    @Param('slug') slug: string,
    @Body() body: AnswerDto,
  ) {
    return this.answers.create(user, slug, body);
  }

  @Patch('answers/:id')
  @ApiOperation({ summary: 'Update an answer' })
  update(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: AnswerDto,
  ) {
    return this.answers.update(user, id, body);
  }

  @Delete('answers/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete an answer' })
  remove(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.answers.remove(user, id);
  }

  @Put('answers/:id/vote')
  @ApiOperation({ summary: 'Set or switch the caller vote on an answer' })
  vote(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: VoteBodyDto,
  ) {
    return this.answers.vote(user, id, body.vote);
  }

  @Delete('answers/:id/vote')
  @ApiOperation({ summary: 'Remove the caller vote on an answer' })
  removeVote(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.answers.removeVote(user, id);
  }

  @Post('answers/:id/accept')
  @HttpCode(204)
  @ApiOperation({ summary: 'Mark an answer as the accepted answer' })
  accept(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.answers.accept(user, id);
  }

  @Delete('answers/:id/accept')
  @HttpCode(204)
  @ApiOperation({ summary: 'Unmark an accepted answer' })
  unaccept(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.answers.unaccept(user, id);
  }

  @Get('answers/:id/comments')
  @Public()
  @ApiOperation({ summary: 'Comments on an answer' })
  listComments(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: ListCommentsQueryDto,
  ) {
    return this.answers.listComments(id, query.limit, query.cursor);
  }

  @Post('answers/:id/comments')
  @HttpCode(201)
  @ApiOperation({ summary: 'Comment on an answer' })
  addComment(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: CommentDto,
  ) {
    return this.answers.addComment(user, id, body);
  }

  @Patch('comments/:id')
  @ApiOperation({ summary: 'Update a comment' })
  updateComment(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: CommentDto,
  ) {
    return this.answers.updateComment(user, id, body);
  }

  @Delete('comments/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a comment' })
  removeComment(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.answers.removeComment(user, id);
  }
}
