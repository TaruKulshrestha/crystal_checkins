import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { EMPLOYEES, publicUser } from "@/lib/users";
import TopBar from "@/components/TopBar";
import ManagerDashboard from "./ManagerDashboard";

export default async function ManagerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "manager") redirect("/employee");

  return (
    <>
      <TopBar user={publicUser(user)} />
      <ManagerDashboard employees={EMPLOYEES.map(publicUser)} />
    </>
  );
}
