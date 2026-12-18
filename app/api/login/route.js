import { NextResponse } from "next/server";
import { DEMO_PASSWORD, findByUsername, publicUser } from "@/lib/users";
import { setSession } from "@/lib/session";

export async function POST(req) {
  const { username, password } = await req.json().catch(() => ({}));
  const user = findByUsername(username);

  if (!user || password !== DEMO_PASSWORD) {
    return NextResponse.json({ error: "Wrong username or password" }, { status: 401 });
  }

  await setSession(user.id);
  return NextResponse.json({ user: publicUser(user) });
}
