import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { db } from "@/lib/supabase";
import { findById } from "@/lib/users";
import { checkFeedback } from "@/lib/ai";

export async function POST(req) {
  const user = await getCurrentUser();
  if (!user || user.role !== "manager") {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const employee = findById(body.employee_id);
  if (!employee) return NextResponse.json({ error: "Unknown employee" }, { status: 400 });

  // Earlier months only, so the check compares against what came before.
  const { data: history, error } = await db()
    .from("reviews")
    .select("month, output_quality, attendance, teamwork, comment")
    .eq("employee_id", employee.id)
    .lt("month", body.month)
    .order("month", { ascending: false })
    .limit(3);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  try {
    const result = await checkFeedback({
      employee,
      scores: {
        output_quality: Number(body.output_quality),
        attendance: Number(body.attendance),
        teamwork: Number(body.teamwork),
      },
      comment: String(body.comment || ""),
      history: history || [],
    });
    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "The feedback check is unavailable right now. You can still submit." }, { status: 502 });
  }
}
