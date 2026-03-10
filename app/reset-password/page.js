import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ResetPasswordForm from "../components/reset-password-form";

export default function ResetPasswordPage() {
  const cookieStore = cookies();
  const existingToken = cookieStore.get("auth_token")?.value;
  if (existingToken) {
    redirect("/dashboard");
  }

  return (
    <main className="shell">
      <ResetPasswordForm />
    </main>
  );
}
