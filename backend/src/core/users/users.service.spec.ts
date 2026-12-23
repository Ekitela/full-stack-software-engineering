
import { jest } from '@jest/globals';
import {
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;
  let mockUserModel: any;

  beforeEach(() => {
    mockUserModel = Object.assign(
      jest.fn(),
      {
        find: jest.fn(),
        findById: jest.fn(),
      },
    );

    service = new UsersService(mockUserModel);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all users', async () => {
    const users = [
      { name: 'Robert', email: 'robert@example.com' },
    ];

    mockUserModel.find.mockReturnValue({
      exec: async () => users,
    });

    await expect(service.findAll()).resolves.toEqual(users);
  });

  it('should create a user', async () => {
    const user = {
      name: 'Robert',
      email: 'robert@example.com',
    };

    mockUserModel.mockImplementationOnce(() => ({
      save: async () => user,
    }));

    await expect(service.create(user as any)).resolves.toEqual(user);
  });

  it('should reject duplicate email addresses with HTTP 409', async () => {
    mockUserModel.mockImplementationOnce(() => ({
      save: async () => {
        throw { code: 11000 };
      },
    }));

    await expect(
      service.create({
        name: 'Robert',
        email: 'robert@example.com',
      } as any),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('should find a user by ID', async () => {
    const user = {
      name: 'Robert',
      email: 'robert@example.com',
    };

    mockUserModel.findById.mockReturnValue({
      exec: async () => user,
    });

    await expect(
      service.findOne('507f1f77bcf86cd799439011'),
    ).resolves.toEqual(user);
  });

  it('should return HTTP 404 when a user does not exist', async () => {
    mockUserModel.findById.mockReturnValue({
      exec: async () => null,
    });

    await expect(
      service.findOne('507f1f77bcf86cd799439011'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});

