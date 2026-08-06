import { redirect } from "next/navigation";
import Link from "next/link";
import { addRoom, deleteRoom } from "@/lib/actions/home";
import { getAppliances, getHome, getRooms } from "@/lib/data";
import { Badge, Button, EmptyState, Field, Input, PageHeader, Panel } from "@/components/ui";

export default async function HomePage() {
  const home = await getHome();
  if (!home) redirect("/onboarding");

  const [rooms, appliances] = await Promise.all([
    getRooms(home.id),
    getAppliances(home.id),
  ]);

  const countByRoom = new Map<string, number>();
  for (const appliance of appliances) {
    if (!appliance.room_id) continue;
    countByRoom.set(
      appliance.room_id,
      (countByRoom.get(appliance.room_id) || 0) + 1,
    );
  }

  async function addRoomAction(formData: FormData) {
    "use server";
    const name = String(formData.get("name") || "");
    await addRoom(home!.id, name);
  }

  return (
    <div>
      <PageHeader
        title="My Home"
        description={`${home.name}${home.address ? ` · ${home.address}` : ""}`}
        actions={
          <Link href="/appliances/new">
            <Button>Add appliance</Button>
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Panel>
          <h2 className="mb-4 font-display text-2xl">Rooms</h2>
          {rooms.length === 0 ? (
            <EmptyState
              title="No rooms yet"
              description="Add rooms so appliances are easier to find."
            />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {rooms.map((room) => (
                <li
                  key={room.id}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--mist)]/50 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-[var(--ink)]">{room.name}</p>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {countByRoom.get(room.id) || 0} appliances
                      </p>
                    </div>
                    <form action={deleteRoom.bind(null, room.id)}>
                      <Button type="submit" variant="ghost">
                        Remove
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <h2 className="mb-4 font-display text-2xl">Add a room</h2>
          <form action={addRoomAction} className="space-y-4">
            <Field label="Room name">
              <Input name="name" required placeholder="Guest bedroom" />
            </Field>
            <Button type="submit">Add room</Button>
          </form>

          <div className="mt-8">
            <h3 className="font-medium">Unassigned appliances</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {
                appliances.filter((a) => !a.room_id).length
              }{" "}
              appliances are not assigned to a room.
            </p>
            <Link
              href="/appliances"
              className="mt-3 inline-block text-sm text-[var(--teal)]"
            >
              Review appliances
            </Link>
          </div>

          <div className="mt-6">
            <Badge tone="info">MVP: one home</Badge>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Multiple properties can be added in a later version.
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
