import { findAllUsers } from "../repositories/user.repository";
import { AuthContext, PublicUser } from "../types";
import { requireAdmin } from "../utils/admin";

export const listUsers = async (auth: AuthContext): Promise<PublicUser[]> => {
  requireAdmin(auth);
  return findAllUsers();
};
