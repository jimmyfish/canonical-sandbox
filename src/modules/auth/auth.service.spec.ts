import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UserRepository } from '@modules/users/repositories/user.repository';
import { RedisService } from '@redis/redis.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { User } from '@modules/users/entities/user.entity';
import * as bcrypt from 'bcrypt';

vi.mock('bcrypt');

describe('AuthService', () => {
  let authService: AuthService;
  let userRepository: UserRepository;
  let jwtService: JwtService;
  let redisService: RedisService;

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
    vi.clearAllMocks();

    userRepository = {
      findByEmail: vi.fn(),
      findByUsername: vi.fn(),
      findByUsernameOrEmail: vi.fn(),
      createUser: vi.fn(),
      findOneById: vi.fn(),
    } as any;

    jwtService = {
      signAsync: vi.fn(),
      verify: vi.fn(),
    } as any;

    redisService = {
      set: vi.fn(),
      get: vi.fn(),
      del: vi.fn(),
    } as any;

    authService = new AuthService(userRepository, jwtService, redisService);
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const registerDto: RegisterDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      };

      vi.mocked(userRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(userRepository.findByUsername).mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashedPassword' as never);
      vi.mocked(userRepository.createUser).mockResolvedValue(mockUser);

      const result = await authService.register(registerDto);

      expect(userRepository.findByEmail).toHaveBeenCalledWith(registerDto.email);
      expect(userRepository.findByUsername).toHaveBeenCalledWith(
        registerDto.username,
      );
      expect(bcrypt.hash).toHaveBeenCalledWith(registerDto.password, 10);
      expect(userRepository.createUser).toHaveBeenCalledWith({
        ...registerDto,
        password: 'hashedPassword',
      });
      expect(result).not.toHaveProperty('password');
      expect(result.id).toBe(mockUser.id);
      expect(result.email).toBe(mockUser.email);
    });

    it('should throw ConflictException if email already exists', async () => {
      const registerDto: RegisterDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
      };

      vi.mocked(userRepository.findByEmail).mockResolvedValue(mockUser);

      await expect(authService.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepository.findByEmail).toHaveBeenCalledWith(registerDto.email);
      expect(userRepository.findByUsername).not.toHaveBeenCalled();
    });

    it('should throw ConflictException if username already exists', async () => {
      const registerDto: RegisterDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
      };

      vi.mocked(userRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(userRepository.findByUsername).mockResolvedValue(mockUser);

      await expect(authService.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepository.findByEmail).toHaveBeenCalledWith(registerDto.email);
      expect(userRepository.findByUsername).toHaveBeenCalledWith(
        registerDto.username,
      );
    });
  });

  describe('username validation', () => {
    it('should accept valid username with lowercase letters', async () => {
      const registerDto: RegisterDto = {
        username: 'validuser',
        email: 'valid@example.com',
        password: 'password123',
      };

      vi.mocked(userRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(userRepository.findByUsername).mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashedPassword' as never);
      vi.mocked(userRepository.createUser).mockResolvedValue(mockUser);

      await authService.register(registerDto);

      expect(userRepository.createUser).toHaveBeenCalled();
    });

    it('should accept valid username with numbers', async () => {
      const registerDto: RegisterDto = {
        username: 'user123',
        email: 'user123@example.com',
        password: 'password123',
      };

      vi.mocked(userRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(userRepository.findByUsername).mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashedPassword' as never);
      vi.mocked(userRepository.createUser).mockResolvedValue(mockUser);

      await authService.register(registerDto);

      expect(userRepository.createUser).toHaveBeenCalled();
    });

    it('should accept valid username with underscore', async () => {
      const registerDto: RegisterDto = {
        username: 'user_name',
        email: 'user_name@example.com',
        password: 'password123',
      };

      vi.mocked(userRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(userRepository.findByUsername).mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashedPassword' as never);
      vi.mocked(userRepository.createUser).mockResolvedValue(mockUser);

      await authService.register(registerDto);

      expect(userRepository.createUser).toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should login successfully with email and return tokens', async () => {
      const loginDto: LoginDto = {
        identifier: 'test@example.com',
        password: 'password123',
      };

      vi.mocked(userRepository.findByUsernameOrEmail).mockResolvedValue(
        mockUser,
      );
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
      vi.mocked(jwtService.signAsync).mockResolvedValueOnce('accessToken');
      vi.mocked(jwtService.signAsync).mockResolvedValueOnce('refreshToken');
      vi.mocked(redisService.set).mockResolvedValue(undefined);

      const result = await authService.login(loginDto);

      expect(userRepository.findByUsernameOrEmail).toHaveBeenCalledWith(
        loginDto.identifier,
      );
      expect(bcrypt.compare).toHaveBeenCalledWith(
        loginDto.password,
        mockUser.password,
      );
      expect(jwtService.signAsync).toHaveBeenCalledTimes(2);
      expect(redisService.set).toHaveBeenCalledWith(
        `refresh_token:${mockUser.id}`,
        'refreshToken',
        7 * 24 * 60 * 60,
      );
      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('refresh_token');
      expect(result).toHaveProperty('user');
      expect(result.user.id).toBe(mockUser.id);
    });

    it('should login successfully with username and return tokens', async () => {
      const loginDto: LoginDto = {
        identifier: 'testuser',
        password: 'password123',
      };

      vi.mocked(userRepository.findByUsernameOrEmail).mockResolvedValue(
        mockUser,
      );
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
      vi.mocked(jwtService.signAsync).mockResolvedValueOnce('accessToken');
      vi.mocked(jwtService.signAsync).mockResolvedValueOnce('refreshToken');
      vi.mocked(redisService.set).mockResolvedValue(undefined);

      const result = await authService.login(loginDto);

      expect(userRepository.findByUsernameOrEmail).toHaveBeenCalledWith(
        loginDto.identifier,
      );
      expect(bcrypt.compare).toHaveBeenCalledWith(
        loginDto.password,
        mockUser.password,
      );
      expect(jwtService.signAsync).toHaveBeenCalledTimes(2);
      expect(redisService.set).toHaveBeenCalledWith(
        `refresh_token:${mockUser.id}`,
        'refreshToken',
        7 * 24 * 60 * 60,
      );
      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('refresh_token');
      expect(result).toHaveProperty('user');
      expect(result.user.id).toBe(mockUser.id);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      const loginDto: LoginDto = {
        identifier: 'test@example.com',
        password: 'password123',
      };

      vi.mocked(userRepository.findByUsernameOrEmail).mockResolvedValue(null);

      await expect(authService.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if password is invalid', async () => {
      const loginDto: LoginDto = {
        identifier: 'test@example.com',
        password: 'wrongpassword',
      };

      vi.mocked(userRepository.findByUsernameOrEmail).mockResolvedValue(
        mockUser,
      );
      vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(authService.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(bcrypt.compare).toHaveBeenCalled();
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });
  });

  describe('validateUser', () => {
    it('should return user without password if user exists and is active', async () => {
      const userId = mockUser.id;

      vi.mocked(userRepository.findOneById).mockResolvedValue(mockUser);

      const result = await authService.validateUser(userId);

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
      expect(result).not.toHaveProperty('password');
      expect(result.id).toBe(mockUser.id);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      const userId = 'non-existent-id';

      vi.mocked(userRepository.findOneById).mockResolvedValue(null);

      await expect(authService.validateUser(userId)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException if user is inactive', async () => {
      const inactiveUser = { ...mockUser, isActive: false };
      const userId = inactiveUser.id;

      vi.mocked(userRepository.findOneById).mockResolvedValue(inactiveUser);

      await expect(authService.validateUser(userId)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('refreshToken', () => {
    it('should refresh access token successfully', async () => {
      const refreshToken = 'validRefreshToken';
      const payload = {
        sub: mockUser.id,
        username: mockUser.username,
        email: mockUser.email,
      };

      vi.mocked(jwtService.verify).mockReturnValue(payload);
      vi.mocked(redisService.get).mockResolvedValue(refreshToken);
      vi.mocked(jwtService.signAsync).mockResolvedValue('newAccessToken');

      const result = await authService.refreshToken(refreshToken);

      expect(jwtService.verify).toHaveBeenCalledWith(refreshToken);
      expect(redisService.get).toHaveBeenCalledWith(
        `refresh_token:${payload.sub}`,
      );
      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: payload.sub,
        username: payload.username,
        email: payload.email,
      });
      expect(result).toHaveProperty('access_token');
      expect(result.access_token).toBe('newAccessToken');
    });

    it('should throw UnauthorizedException if refresh token is invalid', async () => {
      const refreshToken = 'invalidToken';

      vi.mocked(jwtService.verify).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await expect(authService.refreshToken(refreshToken)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException if stored token does not match', async () => {
      const refreshToken = 'validRefreshToken';
      const payload = {
        sub: mockUser.id,
        username: mockUser.username,
        email: mockUser.email,
      };

      vi.mocked(jwtService.verify).mockReturnValue(payload);
      vi.mocked(redisService.get).mockResolvedValue('differentToken');

      await expect(authService.refreshToken(refreshToken)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException if stored token is null', async () => {
      const refreshToken = 'validRefreshToken';
      const payload = {
        sub: mockUser.id,
        username: mockUser.username,
        email: mockUser.email,
      };

      vi.mocked(jwtService.verify).mockReturnValue(payload);
      vi.mocked(redisService.get).mockResolvedValue(null);

      await expect(authService.refreshToken(refreshToken)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      const userId = mockUser.id;

      vi.mocked(redisService.del).mockResolvedValue(undefined);

      const result = await authService.logout(userId);

      expect(redisService.del).toHaveBeenCalledWith(`refresh_token:${userId}`);
      expect(result).toEqual({ message: 'Logged out successfully' });
    });
  });
});

