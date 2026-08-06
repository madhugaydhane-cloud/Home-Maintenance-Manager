import { AuthForm } from "@/components/auth-form";
import { signUp } from "@/lib/actions/auth";

export default function SignupPage() {
  return (
    <main className="relative flex min-h-screen items-center px-4 py-10">
      <div className="pointer-events-none absolute inset-0 mesh-vivid opacity-80" />
      <div className="relative w-full">
        <AuthForm mode="signup" action={signUp} />
      </div>
    </main>
  );
}
