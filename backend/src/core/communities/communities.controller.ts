
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';

import { CommunitiesService } from './communities.service.js';
import { AddMemberDto } from './dto/add-member.dto.js';
import { CreateCommunityDto } from './dto/create-community.dto.js';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe.js';

@Controller('communities')
export class CommunitiesController {
  constructor(
    private readonly communitiesService: CommunitiesService,
  ) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.communitiesService.findAll(search);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    return this.communitiesService.findOne(id);
  }

  @Post()
  create(@Body() body: CreateCommunityDto) {
    return this.communitiesService.create(body);
  }

  @Post(':id/members')
  addMember(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: AddMemberDto,
  ) {
    return this.communitiesService.addMember(
      id,
      body.userId,
    );
  }
}
