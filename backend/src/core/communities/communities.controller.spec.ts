
import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { CommunitiesController } from './communities.controller.js';
import { CommunitiesService } from './communities.service.js';

describe('CommunitiesController', () => {
  let controller: CommunitiesController;

  const mockCommunitiesService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    addMember: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommunitiesController],
      providers: [
        {
          provide: CommunitiesService,
          useValue: mockCommunitiesService,
        },
      ],
    }).compile();

    controller = module.get<CommunitiesController>(
      CommunitiesController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

