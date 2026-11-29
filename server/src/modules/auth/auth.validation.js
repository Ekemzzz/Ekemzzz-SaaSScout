import { z } from 'zod';

// zod 4 schemas for the auth endpoints. Emails are trimmed + lowercased
// before the format check so " User@X.com " and "user@x.com" are one account.
const email = z.string().trim().toLowerCase().pipe(z.email());

// bcrypt only uses the first 72 bytes — reject longer passwords up front.
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email,
  password,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required').max(72),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'refreshToken is required'),
});

export const logoutSchema = refreshSchema;

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password,
});