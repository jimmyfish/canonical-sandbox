import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .regex(
    /^[a-z0-9_]+$/,
    'Username must contain only lowercase letters, numbers, and underscores',
  )
  .refine((val) => val === val.toLowerCase(), {
    message: 'Username must be lowercase',
  })
  .refine((val) => !val.includes(' '), {
    message: 'Username cannot contain spaces',
  });

export const CreateUserSchema = z.object({
  username: usernameSchema,
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export class CreateUserDto extends createZodDto(CreateUserSchema) {}
