import 'reflect-metadata';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

describe('UsersController', () => {
  let usersController: UsersController;
  let usersService: {
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    findByUsername: ReturnType<typeof vi.fn>;
    findByEmail: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  const mockUser: User = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    username: 'testuser',
    email: 'test@example.com',
    password: 'hashedPassword',
    firstName: 'Test',
    lastName: 'User',
    isActive: true,
    balance: 0,
    rememberToken: undefined,
    forgotToken: undefined,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    usersService = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      findByUsername: vi.fn(),
      findByEmail: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    const module = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersService,
        },
      ],
    }).compile();

    usersController = module.get<UsersController>(UsersController);
    
    // Manually inject the mock service using Object.defineProperty
    Object.defineProperty(usersController, 'usersService', {
      value: usersService,
      writable: true,
      configurable: true,
    });
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const createUserDto: CreateUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      };

      usersService.create.mockResolvedValue(mockUser);

      const result = await usersController.create(createUserDto);

      expect(usersService.create).toHaveBeenCalledWith(createUserDto);
      expect(result).toEqual({
        status: 'success',
        data: mockUser,
        meta: undefined,
      });
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const users = [mockUser];
      usersService.findAll.mockResolvedValue(users);

      const result = await usersController.findAll();

      expect(usersService.findAll).toHaveBeenCalled();
      expect(result).toEqual({
        status: 'success',
        data: users,
        meta: undefined,
      });
    });
  });

  describe('getProfile', () => {
    it('should return current user profile', async () => {
      const userId = mockUser.id;
      const mockRequest = {
        user: { sub: userId },
      } as any;

      usersService.findOne.mockResolvedValue(mockUser);

      const result = await usersController.getProfile(mockRequest);

      expect(usersService.findOne).toHaveBeenCalledWith(userId);
      expect(result).toEqual({
        status: 'success',
        data: mockUser,
        meta: undefined,
      });
    });
  });

  describe('findOne', () => {
    it('should return user by id', async () => {
      const userId = mockUser.id;
      usersService.findOne.mockResolvedValue(mockUser);

      const result = await usersController.findOne(userId);

      expect(usersService.findOne).toHaveBeenCalledWith(userId);
      expect(result).toEqual({
        status: 'success',
        data: mockUser,
        meta: undefined,
      });
    });
  });

  describe('update', () => {
    it('should update user', async () => {
      const userId = mockUser.id;
      const updateUserDto: UpdateUserDto = {
        firstName: 'Updated',
      };
      const updatedUser = { ...mockUser, ...updateUserDto };

      usersService.update.mockResolvedValue(updatedUser);

      const result = await usersController.update(userId, updateUserDto);

      expect(usersService.update).toHaveBeenCalledWith(userId, updateUserDto);
      expect(result).toEqual({
        status: 'success',
        data: updatedUser,
        meta: undefined,
      });
    });
  });

  describe('remove', () => {
    it('should delete user', async () => {
      const userId = mockUser.id;
      usersService.remove.mockResolvedValue(undefined);

      await usersController.remove(userId);

      expect(usersService.remove).toHaveBeenCalledWith(userId);
    });
  });
});

