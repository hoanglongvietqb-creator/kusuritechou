import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { findUserByEmail, normalizeEmail } from "@/lib/users";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "入力が無効です" }, { status: 400 });
    }

    const { password, name } = parsed.data;
    const email = normalizeEmail(parsed.data.email);

    if (await findUserByEmail(email)) {
      return NextResponse.json(
        { error: "このメールは既に登録されています" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await db.insert(users).values({
      email,
      passwordHash,
      name: name ?? email.split("@")[0],
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "登録に失敗しました" }, { status: 500 });
  }
}
