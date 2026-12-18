import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { db } from "@/lib/supabase";
import { findById } from "@/lib/users";

const FIELDS = "id, employee_id, manager_id, month, output_quality, attendance, teamwork, comment, created_at, updated_at";

// GET /api/reviews              -> manager: all reviews, employee: own reviews
// GET /api/reviews?employee=e01 -> manager only: one employee
export async function GET(req) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  let query = db().from("reviews").select(FIELDS).order("month", { ascending: false });

  if (user.role === "employee") {
    query = query.eq("employee_id", user.id);
  } else {
    const employee = new URL(req.url).searchParams.get("employee");
    if (employee) query = query.eq("employee_id", employee);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ reviews: data });
}

function validScore(n) {
  return Number.isInteger(n) && n >= 1 && n <= 5;
}

// POST /api/reviews -> manager creates or updates the review for an employee + month
export async function POST(req) {
  const user = await getCurrentUser();
  if (!user || user.role !== "manager") {
    return NextResponse.json({ error: "Only managers can submit reviews" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const employee = findById(body.employee_id);
  const scores = ["output_quality", "attendance", "teamwork"].map((k) => Number(body[k]));
  const comment = String(body.comment || "").trim();

  if (!employee || employee.role !== "employee") {
    return NextResponse.json({ error: "Unknown employee" }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-01$/.test(body.month || "")) {
    return NextResponse.json({ error: "Invalid month" }, { status: 400 });
  }
  if (!scores.every(validScore)) {
    return NextResponse.json({ error: "Scores must be whole numbers from 1 to 5" }, { status: 400 });
  }
  if (comment.length < 10) {
    return NextResponse.json({ error: "Please write a comment (at least 10 characters)" }, { status: 400 });
  }

  const row = {
    employee_id: employee.id,
    employee_name: employee.name,
    manager_id: user.id,
    month: body.month,
    output_quality: scores[0],
    attendance: scores[1],
    teamwork: scores[2],
    comment,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await db()
    .from("reviews")
    .upsert(row, { onConflict: "employee_id,month" })
    .select(FIELDS)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ review: data });
}
