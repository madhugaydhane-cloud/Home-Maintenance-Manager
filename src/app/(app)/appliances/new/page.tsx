import { redirect } from "next/navigation";
import { ApplianceForm } from "@/components/appliance-form";
import { PageHeader } from "@/components/ui";
import { createAppliance } from "@/lib/actions/appliances";
import { getHome, getRooms } from "@/lib/data";

export default async function NewAppliancePage() {
  const home = await getHome();
  if (!home) redirect("/onboarding");
  const rooms = await getRooms(home.id);

  return (
    <div>
      <PageHeader
        title="Add appliance"
        description="Save purchase, warranty, and service details in one place."
      />
      <ApplianceForm
        rooms={rooms}
        action={createAppliance}
        submitLabel="Save appliance"
      />
    </div>
  );
}
