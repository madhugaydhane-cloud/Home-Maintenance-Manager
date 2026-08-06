import { AuthForm } from "@/components/auth-form";
import { signUp } from "@/lib/actions/auth";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center px-4 py-10">
      <AuthForm mode="signup" action={signUp} />
    </main>
  );
}
