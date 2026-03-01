import prismaClient from "@/infra/database/prismaClient";

export class AuthRepository {
  async findUserByEmail(email: string) {
    return prismaClient.user.findUnique({
      where: { email },
    });
  }

  async findUserByEmailWithPassword(email: string) {
    return prismaClient.user.findUnique({
      where: { email },
      select: {
        id: true,
        password: true,
        role: true,
        name: true,
        email: true,
        avatar: true,
      },
    });
  }

  async findUserById(id: string) {
    return prismaClient.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
      },
    });
  }

  async createUser(data: {
    email: string;
    name: string;
    phone?: string;
    password: string;
    role: "ADMIN" | "USER" | "SUPERADMIN";
  }) {
    return prismaClient.user.create({
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
      },
    });
  }

  async updateUserEmailVerification(
    userId: string,
    data: {
      emailVerificationToken: string | null;
      emailVerificationTokenExpiresAt: Date | null;
      emailVerified?: boolean;
    }
  ) {
    return prismaClient.user.update({
      where: { id: userId },
      data,
    });
  }

  async updateUserPasswordReset(
    email: string,
    data: {
      resetPasswordToken?: string | null;
      resetPasswordTokenExpiresAt?: Date | null;
      password?: string;
    }
  ) {
    return prismaClient.user.update({
      where: { email },
      data,
    });
  }

  async findUserByResetToken(hashedToken: string) {
    return prismaClient.user.findFirst({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordTokenExpiresAt: { gt: new Date() },
      },
    });
  }

  async updateUserPassword(userId: string, password: string) {
    return prismaClient.user.update({
      where: { id: userId },
      data: {
        password,
        resetPasswordToken: null,
        resetPasswordTokenExpiresAt: null,
      },
    });
  }
}
