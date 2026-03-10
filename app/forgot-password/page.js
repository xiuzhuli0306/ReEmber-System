import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ForgotPasswordForm from "../components/forgot-password-form";

export default function ForgotPasswordPage() {
  const cookieStore = cookies();
  const existingToken = cookieStore.get("auth_token")?.value;
  if (existingToken) {
    redirect("/dashboard");
  }

  return (
    <main className="shell">
      <ForgotPasswordForm />
    </main>
  );
}
