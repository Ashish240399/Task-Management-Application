import { createAppError } from "../middleware/error.middleware";
import {
  createUser,
  findUserByEmail,
  findUserById,
} from "../repositories/user.repository";
import { PublicUser } from "../types";
import { signToken } from "../utils/jwt";
import { comparePassword, hashPassword } from "../utils/password";

export type SignupInput = {
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type AuthResult = {
  user: PublicUser;
  token: string;
};

export const signup = async (input: SignupInput): Promise<AuthResult> => {
  const existing = await findUserByEmail(input.email);

  if (existing) {
    throw createAppError("Email already registered", 409);
  }

  const passwordHash = await hashPassword(input.password);
  const user = await createUser({
    email: input.email,
    passwordHash,
  });

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return { user, token };
};

export const login = async (input: LoginInput): Promise<AuthResult> => {
  const user = await findUserByEmail(input.email);

  if (!user) {
    throw createAppError("Invalid email or password", 401);
  }

  const isValid = await comparePassword(input.password, user.passwordHash);

  if (!isValid) {
    throw createAppError("Invalid email or password", 401);
  }

  const publicUser: PublicUser = {
    id: user.id,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return { user: publicUser, token };
};

export const getProfile = async (userId: string): Promise<PublicUser> => {
  const user = await findUserById(userId);

  if (!user) {
    throw createAppError("User not found", 404);
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};
