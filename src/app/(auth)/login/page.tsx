import { AuthForm } from "@/components/auth-form";
import { signIn } from "@/lib/actions/auth";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center px-4 py-10">
      <div className="pointer-events-none absolute inset-0 mesh-vivid opacity-80" />
      <div className="relative w-full">
        <AuthForm mode="login" action={signIn} />
      </div>
    </main>
  );
}
