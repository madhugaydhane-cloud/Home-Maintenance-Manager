import { redirect } from "next/navigation";
import { createHomeSetup } from "@/lib/actions/home";
import { DEFAULT_ROOMS } from "@/lib/constants";
import { getHome } from "@/lib/data";
import { OnboardingForm } from "@/components/onboarding-form";

export default async function OnboardingPage() {
  const home = await getHome();
  if (home) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-4xl tracking-tight text-[var(--ink)]">
        Set up your home
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        Start with one home and a few rooms. You can add appliances next.
      </p>
      <div className="mt-8">
        <OnboardingForm
          action={createHomeSetup}
          defaultRooms={DEFAULT_ROOMS.join("\n")}
        />
      </div>
    </div>
  );
}
