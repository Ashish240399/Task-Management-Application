import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { AuthContext, UserRole } from "../types";

export const signToken = (payload: AuthContext): string => {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
};

export const verifyToken = (token: string): AuthContext => {
  const decoded = jwt.verify(token, env.JWT_SECRET) as AuthContext;

  return {
    userId: decoded.userId,
    email: decoded.email,
    role: decoded.role ?? UserRole.User,
  };
};
