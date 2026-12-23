
import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { CommunitiesService } from './communities.service.js';
import { Community } from './schemas/community.schema.js';
import { Membership } from './schemas/membership.schema.js';
import { User } from '../users/schemas/user.schema.js';

describe('CommunitiesService', () => {
  let service: CommunitiesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommunitiesService,
        {
          provide: getConnectionToken(),
          useValue: {
            startSession: jest.fn(),
          },
        },
        {
          provide: getModelToken(Community.name),
          useValue: {},
        },
        {
          provide: getModelToken(Membership.name),
          useValue: {},
        },
        {
          provide: getModelToken(User.name),
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<CommunitiesService>(CommunitiesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
