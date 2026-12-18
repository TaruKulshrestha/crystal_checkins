import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import LoginForm from "./LoginForm";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "manager" ? "/manager" : "/employee");
  return <LoginForm />;
}
