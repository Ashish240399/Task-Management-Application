import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAppError } from "../../src/middleware/error.middleware";
import * as userRepository from "../../src/repositories/user.repository";
import * as authService from "../../src/services/auth.service";
import * as jwtUtils from "../../src/utils/jwt";
import * as passwordUtils from "../../src/utils/password";
import { UserRole } from "../../src/types";

vi.mock("../../src/repositories/user.repository");
vi.mock("../../src/utils/password");
vi.mock("../../src/utils/jwt");

describe("auth.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns conflict when email already exists", async () => {
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue({
      id: "1",
      email: "user@example.com",
      passwordHash: "hash",
      role: UserRole.User,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(
      authService.signup({ email: "user@example.com", password: "password123" }),
    ).rejects.toEqual(createAppError("Email already registered", 409));
  });

  it("issues a token on successful login", async () => {
    const now = new Date();

    vi.mocked(userRepository.findUserByEmail).mockResolvedValue({
      id: "user-1",
      email: "user@example.com",
      passwordHash: "hash",
      role: UserRole.User,
      createdAt: now,
      updatedAt: now,
    });
    vi.mocked(passwordUtils.comparePassword).mockResolvedValue(true);
    vi.mocked(jwtUtils.signToken).mockReturnValue("jwt-token");

    const result = await authService.login({
      email: "user@example.com",
      password: "password123",
    });

    expect(result.token).toBe("jwt-token");
    expect(jwtUtils.signToken).toHaveBeenCalledWith({
      userId: "user-1",
      email: "user@example.com",
      role: UserRole.User,
    });
  });
});
