import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { authConfig } from "@/auth.config";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { allowLoginAttempt, clearLoginAttempts } from "@/lib/login-limit";
import { findUserByEmail } from "@/lib/users";

const authUrl = process.env.AUTH_URL?.trim();
if (authUrl) {
  try {
    new URL(authUrl);
  } catch {
    delete process.env.AUTH_URL;
  }
}

class TooManyAttempts extends CredentialsSignin {
  code = "rate_limited";
}

class AccountDisabled extends CredentialsSignin {
  code = "account_disabled";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "メール", type: "email" },
        password: { label: "パスワード", type: "password" },
      },
      async authorize(credentials, request) {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const ip =
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          "unknown";
        if (!(await allowLoginAttempt(email, ip))) throw new TooManyAttempts();

        const user = await findUserByEmail(email);
        if (!user?.passwordHash) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        await clearLoginAttempts(email, ip);
        // Only said to someone who knows the password.
        if (user.status !== "active") throw new AccountDisabled();

        await getDb()
          .update(users)
          .set({ lastLoginAt: new Date() })
          .where(eq(users.id, user.id));

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ],
});
