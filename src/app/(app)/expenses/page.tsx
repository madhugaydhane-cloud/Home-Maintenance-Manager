import { redirect } from "next/navigation";
import { startOfMonth, parseISO, format } from "date-fns";
import {
  Button,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Panel,
  Select,
  StatTile,
  Textarea,
} from "@/components/ui";
import { createExpense } from "@/lib/actions/expenses";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { getAppliances, getExpenses, getHome } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function ExpensesPage() {
  const home = await getHome();
  if (!home) redirect("/onboarding");

  const [expenses, appliances] = await Promise.all([
    getExpenses(home.id),
    getAppliances(home.id),
  ]);

  const monthStart = startOfMonth(new Date());
  const monthSpend = expenses
    .filter((e) => parseISO(e.expense_date) >= monthStart)
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const yearSpend = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const byCategory = new Map<string, number>();
  const byAppliance = new Map<string, { name: string; total: number }>();
  for (const expense of expenses) {
    byCategory.set(
      expense.category,
      (byCategory.get(expense.category) || 0) + Number(expense.amount || 0),
    );
    if (expense.appliance_id) {
      const current = byAppliance.get(expense.appliance_id) || {
        name: expense.appliances?.name || "Appliance",
        total: 0,
      };
      current.total += Number(expense.amount || 0);
      byAppliance.set(expense.appliance_id, current);
    }
  }

  const topCategories = [...byCategory.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const topAppliances = [...byAppliance.values()]
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Expenses"
        description="See what home maintenance is really costing you."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="This month" value={formatCurrency(monthSpend)} />
        <StatTile label="All time" value={formatCurrency(yearSpend)} />
        <StatTile label="Records" value={expenses.length} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <Panel>
            <h2 className="mb-4 font-display text-2xl">Spending by category</h2>
            {topCategories.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">No expenses yet.</p>
            ) : (
              <ul className="space-y-3">
                {topCategories.map(([category, total]) => (
                  <li key={category} className="flex justify-between text-sm">
                    <span className="capitalize">
                      {EXPENSE_CATEGORIES.find((c) => c.value === category)?.label ||
                        category}
                    </span>
                    <span>{formatCurrency(total)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel>
            <h2 className="mb-4 font-display text-2xl">Most expensive appliances</h2>
            {topAppliances.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">
                Link expenses to appliances to see this breakdown.
              </p>
            ) : (
              <ul className="space-y-3">
                {topAppliances.map((item) => (
                  <li key={item.name} className="flex justify-between text-sm">
                    <span>{item.name}</span>
                    <span>{formatCurrency(item.total)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel>
            <h2 className="mb-4 font-display text-2xl">Recent expenses</h2>
            {expenses.length === 0 ? (
              <EmptyState
                title="No expenses yet"
                description="Purchases and repairs can also create expense records automatically."
              />
            ) : (
              <ul className="space-y-3">
                {expenses.slice(0, 12).map((expense) => (
                  <li
                    key={expense.id}
                    className="flex items-start justify-between gap-3 border-b border-[var(--line)] pb-3 last:border-0"
                  >
                    <div>
                      <p className="font-medium">
                        {expense.description ||
                          EXPENSE_CATEGORIES.find((c) => c.value === expense.category)
                            ?.label ||
                          expense.category}
                      </p>
                      <p className="text-sm text-[var(--muted)]">
                        {formatDate(expense.expense_date)}
                        {expense.appliances?.name
                          ? ` · ${expense.appliances.name}`
                          : ""}
                      </p>
                    </div>
                    <p>{formatCurrency(Number(expense.amount))}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <Panel>
          <h2 className="mb-4 font-display text-2xl">Add expense</h2>
          <form action={createExpense} className="space-y-4">
            <Field label="Category">
              <Select name="category" defaultValue="other">
                {EXPENSE_CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Amount (₹)">
              <Input type="number" name="amount" min="1" required />
            </Field>
            <Field label="Date">
              <Input
                type="date"
                name="expense_date"
                required
                defaultValue={format(new Date(), "yyyy-MM-dd")}
              />
            </Field>
            <Field label="Appliance">
              <Select name="appliance_id" defaultValue="">
                <option value="">None</option>
                {appliances.map((appliance) => (
                  <option key={appliance.id} value={appliance.id}>
                    {appliance.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Description">
              <Textarea name="description" rows={3} />
            </Field>
            <Button type="submit">Save expense</Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
