
import { Test, TestingModule } from '@nestjs/testing';
import { CommunitiesController } from './communities.controller.js';
import { CommunitiesService } from './communities.service.js';

describe('CommunitiesController', () => {
  let controller: CommunitiesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommunitiesController],
      providers: [CommunitiesService],
    }).compile();

    controller = module.get<CommunitiesController>(
      CommunitiesController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});


