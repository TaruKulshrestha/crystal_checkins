import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { db } from "@/lib/supabase";
import { growthSummary } from "@/lib/ai";

// Summaries are cached per employee and only regenerated when the
// review set has changed (new review or an edit), to save API quota.
export async function GET(req) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (user.role !== "employee") {
    return NextResponse.json({ error: "Growth summaries are personal to each employee" }, { status: 403 });
  }

  const refresh = new URL(req.url).searchParams.get("refresh") === "1";

  const { data: reviews, error } = await db()
    .from("reviews")
    .select("month, output_quality, attendance, teamwork, comment, updated_at")
    .eq("employee_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (!reviews || reviews.length < 2) {
    return NextResponse.json({ summary: null, reason: "Your summary appears once you have at least two monthly reviews." });
  }

  const version = `${reviews.length}:${reviews.map((r) => r.updated_at).sort().at(-1)}`;

  if (!refresh) {
    const { data: cached } = await db()
      .from("growth_summaries")
      .select("content, version, created_at")
      .eq("employee_id", user.id)
      .maybeSingle();
    if (cached && cached.version === version) {
      return NextResponse.json({ summary: cached.content, generated_at: cached.created_at });
    }
  }

  try {
    const summary = await growthSummary({ employee: user, reviews });
    const created_at = new Date().toISOString();
    await db()
      .from("growth_summaries")
      .upsert({ employee_id: user.id, version, content: summary, created_at }, { onConflict: "employee_id" });
    return NextResponse.json({ summary, generated_at: created_at });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not build your summary right now. Try again in a minute." }, { status: 502 });
  }
}
