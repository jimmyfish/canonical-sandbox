import 'reflect-metadata';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

describe('AuthController', () => {
  let authController: AuthController;
  let authService: {
    register: ReturnType<typeof vi.fn>;
    login: ReturnType<typeof vi.fn>;
    refreshToken: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
    validateUser: ReturnType<typeof vi.fn>;
  };

  const mockUser = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    username: 'testuser',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
  };

  beforeEach(async () => {
    authService = {
      register: vi.fn(),
      login: vi.fn(),
      refreshToken: vi.fn(),
      logout: vi.fn(),
      validateUser: vi.fn(),
    };

    const module = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compile();

    authController = module.get<AuthController>(AuthController);
    
    // Manually inject the mock service using Object.defineProperty
    Object.defineProperty(authController, 'authService', {
      value: authService,
      writable: true,
      configurable: true,
    });
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const registerDto: RegisterDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      };

      authService.register.mockResolvedValue(mockUser);

      const result = await authController.register(registerDto);

      expect(authService.register).toHaveBeenCalledWith(registerDto);
      expect(result).toEqual({
        status: 'success',
        data: mockUser,
        meta: undefined,
      });
    });

    it('should throw ConflictException when email already exists', async () => {
      const registerDto: RegisterDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
      };

      authService.register.mockRejectedValue(
        new ConflictException('User with this email already exists'),
      );

      await expect(authController.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      expect(authService.register).toHaveBeenCalledWith(registerDto);
    });

    it('should throw ConflictException when username already exists', async () => {
      const registerDto: RegisterDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
      };

      authService.register.mockRejectedValue(
        new ConflictException('User with this username already exists'),
      );

      await expect(authController.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      expect(authService.register).toHaveBeenCalledWith(registerDto);
    });
  });

  describe('login', () => {
    it('should login with email and return tokens', async () => {
      const loginDto: LoginDto = {
        identifier: 'test@example.com',
        password: 'password123',
      };

      const loginResponse = {
        access_token: 'accessToken',
        refresh_token: 'refreshToken',
        user: mockUser,
      };

      authService.login.mockResolvedValue(loginResponse);

      const result = await authController.login(loginDto);

      expect(authService.login).toHaveBeenCalledWith(loginDto);
      expect(result).toEqual({
        status: 'success',
        data: loginResponse,
        meta: undefined,
      });
    });

    it('should login with username and return tokens', async () => {
      const loginDto: LoginDto = {
        identifier: 'testuser',
        password: 'password123',
      };

      const loginResponse = {
        access_token: 'accessToken',
        refresh_token: 'refreshToken',
        user: mockUser,
      };

      authService.login.mockResolvedValue(loginResponse);

      const result = await authController.login(loginDto);

      expect(authService.login).toHaveBeenCalledWith(loginDto);
      expect(result).toEqual({
        status: 'success',
        data: loginResponse,
        meta: undefined,
      });
    });

    it('should throw UnauthorizedException when user not found', async () => {
      const loginDto: LoginDto = {
        identifier: 'nonexistent@example.com',
        password: 'password123',
      };

      authService.login.mockRejectedValue(
        new UnauthorizedException('Invalid credentials'),
      );

      await expect(authController.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(authService.login).toHaveBeenCalledWith(loginDto);
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      const loginDto: LoginDto = {
        identifier: 'test@example.com',
        password: 'wrongpassword',
      };

      authService.login.mockRejectedValue(
        new UnauthorizedException('Invalid credentials'),
      );

      await expect(authController.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(authService.login).toHaveBeenCalledWith(loginDto);
    });
  });

  describe('refresh', () => {
    it('should refresh access token', async () => {
      const refreshToken = 'refreshToken';
      const refreshResponse = {
        access_token: 'newAccessToken',
      };

      authService.refreshToken.mockResolvedValue(refreshResponse);

      const result = await authController.refresh(refreshToken);

      expect(authService.refreshToken).toHaveBeenCalledWith(refreshToken);
      expect(result).toEqual({
        status: 'success',
        data: refreshResponse,
        meta: undefined,
      });
    });

    it('should throw UnauthorizedException when refresh token is invalid', async () => {
      const refreshToken = 'invalidToken';

      authService.refreshToken.mockRejectedValue(
        new UnauthorizedException('Invalid refresh token'),
      );

      await expect(authController.refresh(refreshToken)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(authService.refreshToken).toHaveBeenCalledWith(refreshToken);
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      const userId = '123e4567-e89b-12d3-a456-426614174000';
      const mockRequest = {
        user: { sub: userId },
      } as any;

      const logoutResponse = { message: 'Logged out successfully' };
      authService.logout.mockResolvedValue(logoutResponse);

      const result = await authController.logout(mockRequest);

      expect(authService.logout).toHaveBeenCalledWith(userId);
      expect(result).toEqual({
        status: 'success',
        data: logoutResponse,
        meta: undefined,
      });
    });
  });

  describe('getProfile', () => {
    it('should return current user profile', async () => {
      const userId = '123e4567-e89b-12d3-a456-426614174000';
      const mockRequest = {
        user: { sub: userId },
      } as any;

      authService.validateUser.mockResolvedValue(mockUser);

      const result = await authController.getProfile(mockRequest);

      expect(authService.validateUser).toHaveBeenCalledWith(userId);
      expect(result).toEqual({
        status: 'success',
        data: mockUser,
        meta: undefined,
      });
    });

    it('should throw UnauthorizedException when user not found', async () => {
      const userId = 'non-existent-id';
      const mockRequest = {
        user: { sub: userId },
      } as any;

      authService.validateUser.mockRejectedValue(
        new UnauthorizedException('User not found or inactive'),
      );

      await expect(authController.getProfile(mockRequest)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(authService.validateUser).toHaveBeenCalledWith(userId);
    });

    it('should throw UnauthorizedException when user is inactive', async () => {
      const userId = '123e4567-e89b-12d3-a456-426614174000';
      const mockRequest = {
        user: { sub: userId },
      } as any;

      authService.validateUser.mockRejectedValue(
        new UnauthorizedException('User not found or inactive'),
      );

      await expect(authController.getProfile(mockRequest)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(authService.validateUser).toHaveBeenCalledWith(userId);
    });
  });
});

