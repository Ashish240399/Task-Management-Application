import { createAppError } from "../middleware/error.middleware";
import { AuthContext, UserRole } from "../types";

/** Default admin account (created via `npm run seed:admin`) */
export const ADMIN_CREDENTIALS = {
  email: "admin@taskmanager.com",
  password: "Admin@12345",
} as const;

export const isAdmin = (auth: AuthContext): boolean => {
  return auth.role === UserRole.Admin;
};

/** Throws 403 if the user is not an admin. Use at the start of admin-only services. */
export const requireAdmin = (auth: AuthContext): void => {
  if (!isAdmin(auth)) {
    throw createAppError("Forbidden", 403);
  }
};

/** Admins can access any resource; regular users only their own. */
export const canAccessResource = (
  auth: AuthContext,
  ownerUserId: string,
): boolean => {
  return isAdmin(auth) || auth.userId === ownerUserId;
};

/** Throws 403 unless admin or resource owner. */
export const assertResourceAccess = (
  auth: AuthContext,
  ownerUserId: string,
): void => {
  if (!canAccessResource(auth, ownerUserId)) {
    throw createAppError("Forbidden", 403);
  }
};

/**
 * Resolves which user's tasks to list.
 * - Admin + no filter → all users (undefined)
 * - Admin + userId filter → that user only
 * - Regular user → always their own tasks
 */
export const getTaskScopeUserId = (
  auth: AuthContext,
  filterUserId?: string,
): string | undefined => {
  if (isAdmin(auth)) {
    return filterUserId;
  }

  return auth.userId;
};
