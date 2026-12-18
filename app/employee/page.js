import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { publicUser } from "@/lib/users";
import TopBar from "@/components/TopBar";
import EmployeeDashboard from "./EmployeeDashboard";

export default async function EmployeePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "employee") redirect("/manager");

  return (
    <>
      <TopBar user={publicUser(user)} />
      <EmployeeDashboard user={publicUser(user)} />
    </>
  );
}
