import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy';
import { AuthService } from '../auth.service';
import { User } from '@modules/users/entities/user.entity';

describe('JwtStrategy', () => {
  let jwtStrategy: JwtStrategy;
  let authService: AuthService;
  let configService: ConfigService;

  const mockUser: User = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    username: 'testuser',
    email: 'test@example.com',
    password: 'hashedPassword',
    firstName: 'Test',
    lastName: 'User',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    authService = {
      validateUser: vi.fn(),
    } as any;

    configService = {
      get: vi.fn().mockReturnValue('test-secret-key'),
    } as any;

    jwtStrategy = new JwtStrategy(configService, authService);
  });

  describe('validate', () => {
    it('should return user payload if user is valid', async () => {
      const payload = {
        sub: mockUser.id,
        username: mockUser.username,
        email: mockUser.email,
      };

      const userWithoutPassword = {
        id: mockUser.id,
        username: mockUser.username,
        email: mockUser.email,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        isActive: mockUser.isActive,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt,
      };

      vi.mocked(authService.validateUser).mockResolvedValue(userWithoutPassword);

      const result = await jwtStrategy.validate(payload);

      expect(authService.validateUser).toHaveBeenCalledWith(payload.sub);
      expect(result).toEqual({
        sub: userWithoutPassword.id,
        username: userWithoutPassword.username,
        email: userWithoutPassword.email,
      });
    });

    it('should throw UnauthorizedException if user is not found', async () => {
      const payload = {
        sub: 'non-existent-id',
        username: 'testuser',
        email: 'test@example.com',
      };

      vi.mocked(authService.validateUser).mockRejectedValue(
        new UnauthorizedException('User not found or inactive'),
      );

      await expect(jwtStrategy.validate(payload)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException if user is null', async () => {
      const payload = {
        sub: 'non-existent-id',
        username: 'testuser',
        email: 'test@example.com',
      };

      vi.mocked(authService.validateUser).mockResolvedValue(null as any);

      await expect(jwtStrategy.validate(payload)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});

