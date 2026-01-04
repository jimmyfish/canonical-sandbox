import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ZodValidationPipe } from 'nestjs-zod';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../../app.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { AuthService } from './auth.service';
import { User } from '@modules/users/entities/user.entity';

describe('Auth E2E', () => {
  let app: INestApplication;
  let moduleFixture: TestingModule;
  let dataSource: DataSource;

  // Test users created during tests - will be cleaned up
  const testUserEmails = [
    'test@example.com',
    'login@example.com',
    'me@example.com',
  ];
  const testUsernames = ['testuser', 'logintest', 'metest'];

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [
        // Import ConfigModule first to ensure it's available globally
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        AppModule,
      ],
    })
      .overrideProvider(JwtStrategy)
      .useFactory({
        factory: (configService: ConfigService, authService: AuthService) => {
          return new JwtStrategy(configService, authService);
        },
        inject: [ConfigService, AuthService],
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ZodValidationPipe());
    await app.init();

    // Get DataSource for cleanup
    dataSource = moduleFixture.get<DataSource>(DataSource);

    // Clean up any existing test data before running tests
    if (dataSource && dataSource.isInitialized) {
      const userRepository = dataSource.getRepository(User);
      
      // Delete test users by email
      for (const email of testUserEmails) {
        await userRepository.delete({ email });
      }
      
      // Also delete by username as fallback
      for (const username of testUsernames) {
        await userRepository.delete({ username });
      }
    }
  });

  afterAll(async () => {
    // Clean up test data before closing app
    if (dataSource && dataSource.isInitialized) {
      const userRepository = dataSource.getRepository(User);
      
      // Delete test users by email
      for (const email of testUserEmails) {
        await userRepository.delete({ email });
      }
      
      // Also delete by username as fallback
      for (const username of testUsernames) {
        await userRepository.delete({ username });
      }
    }

    if (app) {
      await app.close();
    }
    delete process.env.NODE_ENV;
  });

  describe('POST /auth/register', () => {
    it('should register a new user', async () => {
      const registerDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(201);

      expect(response.body).toHaveProperty('status', 'success');
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('username', 'testuser');
      expect(response.body.data).toHaveProperty('email', 'test@example.com');
      expect(response.body.data).not.toHaveProperty('password');
    });

    it('should fail with invalid email', async () => {
      const registerDto = {
        username: 'testuser2',
        email: 'invalid-email',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with short password', async () => {
      const registerDto = {
        username: 'testuser3',
        email: 'test2@example.com',
        password: '12345', // Less than 6 characters
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with duplicate email (409 Conflict)', async () => {
      // First, register a user
      const firstUser = {
        username: 'uniqueuser1',
        email: 'duplicate@example.com',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(firstUser)
        .expect(201);

      // Try to register another user with the same email
      const duplicateEmail = {
        username: 'uniqueuser2',
        email: 'duplicate@example.com', // Same email
        password: 'password123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(duplicateEmail)
        .expect(409);

      expect(response.body.message).toContain('email already exists');

      // Clean up
      const userRepository = dataSource.getRepository(User);
      await userRepository.delete({ email: 'duplicate@example.com' });
    });

    it('should fail with duplicate username (409 Conflict)', async () => {
      // First, register a user
      const firstUser = {
        username: 'duplicateuser',
        email: 'unique1@example.com',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(firstUser)
        .expect(201);

      // Try to register another user with the same username
      const duplicateUsername = {
        username: 'duplicateuser', // Same username
        email: 'unique2@example.com',
        password: 'password123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(duplicateUsername)
        .expect(409);

      expect(response.body.message).toContain('username already exists');

      // Clean up
      const userRepository = dataSource.getRepository(User);
      await userRepository.delete({ username: 'duplicateuser' });
      await userRepository.delete({ email: 'unique1@example.com' });
      await userRepository.delete({ email: 'unique2@example.com' });
    });

    it('should fail with missing username', async () => {
      const registerDto = {
        email: 'missinguser@example.com',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with missing email', async () => {
      const registerDto = {
        username: 'missingemail',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with missing password', async () => {
      const registerDto = {
        username: 'missingpass',
        email: 'missingpass@example.com',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with empty username', async () => {
      const registerDto = {
        username: '',
        email: 'emptyuser@example.com',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with empty email', async () => {
      const registerDto = {
        username: 'emptyemail',
        email: '',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with empty password', async () => {
      const registerDto = {
        username: 'emptypass',
        email: 'emptypass@example.com',
        password: '',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with username too short (< 3 characters)', async () => {
      const registerDto = {
        username: 'ab', // Less than 3 characters
        email: 'shortuser@example.com',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with username as number', async () => {
      const registerDto = {
        username: 12345, // Not a string
        email: 'numberuser@example.com',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with email as number', async () => {
      const registerDto = {
        username: 'numberemail',
        email: 12345, // Not a string
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with password as number', async () => {
      const registerDto = {
        username: 'numberpass',
        email: 'numberpass@example.com',
        password: 123456, // Not a string
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(400);
    });

    it('should fail with various invalid email formats', async () => {
      const invalidEmails = [
        'notanemail',
        '@example.com',
        'user@',
        'user@.com',
        'user..name@example.com',
        'user@example',
        'user name@example.com',
      ];

      for (const email of invalidEmails) {
        const registerDto = {
          username: `test${Date.now()}`,
          email,
          password: 'password123',
        };

        await request(app.getHttpServer())
          .post('/auth/register')
          .send(registerDto)
          .expect(400);
      }
    });

    it('should fail with username containing spaces', async () => {
      const invalidUsernames = [
        'My Username',
        'user name',
        'user  name',
        ' username',
        'username ',
        'user name test',
      ];

      for (const username of invalidUsernames) {
        const registerDto = {
          username,
          email: `test${Date.now()}@example.com`,
          password: 'password123',
        };

        await request(app.getHttpServer())
          .post('/auth/register')
          .send(registerDto)
          .expect(400);
      }
    });

    it('should fail with username containing uppercase letters', async () => {
      const invalidUsernames = [
        'MyUsername',
        'USERNAME',
        'UserName',
        'userName',
        'My_Username',
        'USER_name',
      ];

      for (const username of invalidUsernames) {
        const registerDto = {
          username,
          email: `test${Date.now()}@example.com`,
          password: 'password123',
        };

        await request(app.getHttpServer())
          .post('/auth/register')
          .send(registerDto)
          .expect(400);
      }
    });

    it('should fail with username containing special characters (except underscore)', async () => {
      const invalidUsernames = [
        'MY!@£$%Username',
        'user@name',
        'user#name',
        'user$name',
        'user%name',
        'user^name',
        'user&name',
        'user*name',
        'user(name)',
        'user-name',
        'user.name',
        'user+name',
        'user=name',
        'user[name]',
        'user{name}',
        'user|name',
        'user\\name',
        'user/name',
        'user?name',
        'user<name>',
        'user,name',
        'user;name',
        'user:name',
        'user"name',
        "user'name",
        'user~name',
        'user`name',
      ];

      for (const username of invalidUsernames) {
        const registerDto = {
          username,
          email: `test${Date.now()}@example.com`,
          password: 'password123',
        };

        await request(app.getHttpServer())
          .post('/auth/register')
          .send(registerDto)
          .expect(400);
      }
    });

    it('should accept valid username with only lowercase, numbers, and underscore', async () => {
      const validUsernames = [
        'validuser',
        'user123',
        'user_name',
        'user_123',
        'a_b_c',
        '123user',
        'user_',
        '_user',
        'u_s_e_r',
      ];

      for (const username of validUsernames) {
        const registerDto = {
          username,
          email: `test${Date.now()}${Math.random()}@example.com`,
          password: 'password123',
        };

        const response = await request(app.getHttpServer())
          .post('/auth/register')
          .send(registerDto)
          .expect(201);

        expect(response.body).toHaveProperty('status', 'success');
        expect(response.body.data).toHaveProperty('username', username);

        // Clean up
        const userRepository = dataSource.getRepository(User);
        await userRepository.delete({ email: registerDto.email });
      }
    });
  });

  describe('POST /auth/login', () => {
    it('should login with valid email credentials', async () => {
      // First register a user
      const registerDto = {
        username: 'logintest',
        email: 'login@example.com',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto);

      // Then login with email
      const loginDto = {
        identifier: 'login@example.com',
        password: 'password123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(201);

      expect(response.body).toHaveProperty('status', 'success');
      expect(response.body.data).toHaveProperty('access_token');
      expect(response.body.data).toHaveProperty('refresh_token');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user).toHaveProperty('email', 'login@example.com');
    });

    it('should login with valid username credentials', async () => {
      // First register a user
      const registerDto = {
        username: 'logintest',
        email: 'login@example.com',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto);

      // Then login with username
      const loginDto = {
        identifier: 'logintest',
        password: 'password123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(201);

      expect(response.body).toHaveProperty('status', 'success');
      expect(response.body.data).toHaveProperty('access_token');
      expect(response.body.data).toHaveProperty('refresh_token');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user).toHaveProperty('username', 'logintest');
    });

    it('should fail with invalid credentials (non-existent user)', async () => {
      const loginDto = {
        identifier: 'nonexistent@example.com',
        password: 'wrongpassword',
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(401);
    });

    it('should fail with wrong password for existing user', async () => {
      // First register a user
      const registerDto = {
        username: 'wrongpassuser',
        email: 'wrongpass@example.com',
        password: 'correctpassword123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto)
        .expect(201);

      // Try to login with wrong password
      const loginDto = {
        identifier: 'wrongpass@example.com',
        password: 'wrongpassword123', // Wrong password
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(401);

      // Clean up
      const userRepository = dataSource.getRepository(User);
      await userRepository.delete({ email: 'wrongpass@example.com' });
    });

    it('should fail with missing identifier', async () => {
      const loginDto = {
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(400);
    });

    it('should fail with missing password', async () => {
      const loginDto = {
        identifier: 'missingpass@example.com',
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(400);
    });

    it('should fail with empty identifier', async () => {
      const loginDto = {
        identifier: '',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(400);
    });

    it('should fail with empty password', async () => {
      const loginDto = {
        identifier: 'emptypass@example.com',
        password: '',
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(400);
    });

    it('should fail with short password (< 6 characters)', async () => {
      const loginDto = {
        identifier: 'shortpass@example.com',
        password: '12345', // Less than 6 characters
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(400);
    });

    it('should fail with identifier as number', async () => {
      const loginDto = {
        identifier: 12345, // Not a string
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(400);
    });

    it('should fail with password as number', async () => {
      const loginDto = {
        identifier: 'numberpass@example.com',
        password: 123456, // Not a string
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginDto)
        .expect(400);
    });
  });

  describe('GET /auth/me', () => {
    it('should return user profile with valid token', async () => {
      // Register and login first
      const registerDto = {
        username: 'metest',
        email: 'me@example.com',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(registerDto);

      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          identifier: 'me@example.com',
          password: 'password123',
        });

      const token = loginResponse.body.data.access_token;

      // Get profile
      const response = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'success');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('email', 'me@example.com');
      expect(response.body.data).not.toHaveProperty('password');
    });

    it('should fail without token', async () => {
      await request(app.getHttpServer())
        .get('/auth/me')
        .expect(401);
    });
  });
});

