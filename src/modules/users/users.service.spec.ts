import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserRepository } from './repositories/user.repository';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

vi.mock('bcrypt');

describe('UsersService', () => {
  let usersService: UsersService;
  let userRepository: UserRepository;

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

  beforeEach(() => {
    userRepository = {
      createUser: vi.fn(),
      findAll: vi.fn(),
      findOneById: vi.fn(),
      findByUsername: vi.fn(),
      findByEmail: vi.fn(),
      updateUser: vi.fn(),
      deleteUser: vi.fn(),
    } as any;

    usersService = new UsersService(userRepository);
  });

  describe('create', () => {
    it('should create a new user with hashed password', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      };

      vi.mocked(bcrypt.hash).mockResolvedValue('hashedPassword' as never);
      vi.mocked(userRepository.createUser).mockResolvedValue(mockUser);

      const result = await usersService.create(createUserDto);

      expect(bcrypt.hash).toHaveBeenCalledWith(createUserDto.password, 10);
      expect(userRepository.createUser).toHaveBeenCalledWith({
        ...createUserDto,
        password: 'hashedPassword',
      });
      expect(result).toEqual(mockUser);
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const users = [mockUser];
      vi.mocked(userRepository.findAll).mockResolvedValue(users);

      const result = await usersService.findAll();

      expect(userRepository.findAll).toHaveBeenCalled();
      expect(result).toEqual(users);
    });

    it('should return empty array if no users exist', async () => {
      vi.mocked(userRepository.findAll).mockResolvedValue([]);

      const result = await usersService.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return user by id', async () => {
      const userId = mockUser.id;
      vi.mocked(userRepository.findOneById).mockResolvedValue(mockUser);

      const result = await usersService.findOne(userId);

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      const userId = 'non-existent-id';
      vi.mocked(userRepository.findOneById).mockResolvedValue(null);

      const result = await usersService.findOne(userId);

      expect(result).toBeNull();
    });
  });

  describe('findByUsername', () => {
    it('should return user by username', async () => {
      const username = 'testuser';
      vi.mocked(userRepository.findByUsername).mockResolvedValue(mockUser);

      const result = await usersService.findByUsername(username);

      expect(userRepository.findByUsername).toHaveBeenCalledWith(username);
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      const username = 'nonexistent';
      vi.mocked(userRepository.findByUsername).mockResolvedValue(null);

      const result = await usersService.findByUsername(username);

      expect(result).toBeNull();
    });
  });

  describe('findByEmail', () => {
    it('should return user by email', async () => {
      const email = 'test@example.com';
      vi.mocked(userRepository.findByEmail).mockResolvedValue(mockUser);

      const result = await usersService.findByEmail(email);

      expect(userRepository.findByEmail).toHaveBeenCalledWith(email);
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      const email = 'nonexistent@example.com';
      vi.mocked(userRepository.findByEmail).mockResolvedValue(null);

      const result = await usersService.findByEmail(email);

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update user successfully', async () => {
      const userId = mockUser.id;
      const updateUserDto = { firstName: 'Updated' };
      const updatedUser = { ...mockUser, ...updateUserDto };

      vi.mocked(userRepository.findOneById)
        .mockResolvedValueOnce(mockUser)
        .mockResolvedValueOnce(updatedUser);
      vi.mocked(userRepository.updateUser).mockResolvedValue(undefined);

      const result = await usersService.update(userId, updateUserDto);

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
      expect(userRepository.updateUser).toHaveBeenCalledWith(
        userId,
        updateUserDto,
      );
      expect(result).toEqual(updatedUser);
    });

    it('should throw NotFoundException if user not found before update', async () => {
      const userId = 'non-existent-id';
      const updateUserDto = { firstName: 'Updated' };

      vi.mocked(userRepository.findOneById).mockResolvedValue(null);

      await expect(
        usersService.update(userId, updateUserDto),
      ).rejects.toThrow(NotFoundException);
      expect(userRepository.updateUser).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found after update', async () => {
      const userId = mockUser.id;
      const updateUserDto = { firstName: 'Updated' };

      vi.mocked(userRepository.findOneById)
        .mockResolvedValueOnce(mockUser)
        .mockResolvedValueOnce(null);
      vi.mocked(userRepository.updateUser).mockResolvedValue(undefined);

      await expect(
        usersService.update(userId, updateUserDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete user successfully', async () => {
      const userId = mockUser.id;
      vi.mocked(userRepository.deleteUser).mockResolvedValue(true);

      await usersService.remove(userId);

      expect(userRepository.deleteUser).toHaveBeenCalledWith(userId);
    });

    it('should throw NotFoundException if user not found', async () => {
      const userId = 'non-existent-id';
      vi.mocked(userRepository.deleteUser).mockResolvedValue(false);

      await expect(usersService.remove(userId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('validatePassword', () => {
    it('should return true if password is valid', async () => {
      const plainPassword = 'password123';
      const hashedPassword = 'hashedPassword';

      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);

      const result = await usersService.validatePassword(
        plainPassword,
        hashedPassword,
      );

      expect(bcrypt.compare).toHaveBeenCalledWith(plainPassword, hashedPassword);
      expect(result).toBe(true);
    });

    it('should return false if password is invalid', async () => {
      const plainPassword = 'wrongpassword';
      const hashedPassword = 'hashedPassword';

      vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

      const result = await usersService.validatePassword(
        plainPassword,
        hashedPassword,
      );

      expect(result).toBe(false);
    });
  });
});

