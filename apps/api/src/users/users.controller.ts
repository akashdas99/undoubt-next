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
import { InternalSecretGuard } from '../common/session/internal-secret.guard.js';
import { Public } from '../common/session/session.guard.js';
import { CurrentUser, type RequestUser } from '../common/session/user.js';
import { ProfilePictureDto } from './dto/profile-picture.dto.js';
import { TopContributorsQueryDto } from './dto/users-query.dto.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Current user profile' })
  me(@CurrentUser() user: RequestUser) {
    return this.users.profile(user);
  }

  @Get('top')
  @Public()
  @ApiOperation({ summary: 'Top contributors' })
  top(@Query() query: TopContributorsQueryDto) {
    return this.users.topContributors(query.limit);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'User by id' })
  byId(@Param('id', ParseUUIDPipe) id: string) {
    return this.users.byId(id);
  }

  @Patch(':id/profile-picture')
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
