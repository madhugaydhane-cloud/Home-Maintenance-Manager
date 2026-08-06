import { AuthForm } from "@/components/auth-form";
import { signIn } from "@/lib/actions/auth";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center px-4 py-10">
      <AuthForm mode="login" action={signIn} />
    </main>
  );
}
