export type ApplianceStatus =
  | "working"
  | "service_due"
  | "under_repair"
  | "out_of_warranty"
  | "replaced"
  | "sold"
  | "disposed"
  | "inactive";

export type TaskStatus =
  | "upcoming"
  | "due_today"
  | "overdue"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "skipped";

export type TaskPriority = "low" | "medium" | "high" | "emergency";

export type RepairStatus =
  | "reported"
  | "inspected"
  | "in_progress"
  | "completed"
  | "follow_up";

export type DocumentType =
  | "invoice"
  | "warranty"
  | "service_receipt"
  | "repair_bill"
  | "manual"
  | "amc"
  | "installation"
  | "insurance"
  | "utility"
  | "other";

export type ExpenseCategory =
  | "repairs"
  | "servicing"
  | "parts"
  | "installation"
  | "cleaning"
  | "amc"
  | "purchase"
  | "emergency"
  | "utility"
  | "other";

export type ReminderType =
  | "service_due"
  | "warranty_expiry"
  | "filter_replacement"
  | "inspection"
  | "amc_renewal"
  | "bill_payment"
  | "appointment"
  | "follow_up"
  | "replacement"
  | "other";

export type ReminderStatus = "pending" | "completed" | "snoozed" | "dismissed";

export type ProviderTag =
  | "preferred"
  | "authorised"
  | "local"
  | "emergency"
  | "not_recommended";

export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Home = {
  id: string;
  owner_id: string;
  name: string;
  address: string | null;
  created_at: string;
  updated_at: string;
};

export type Room = {
  id: string;
  home_id: string;
  name: string;
  sort_order: number;
  created_at: string;
};

export type Appliance = {
  id: string;
  home_id: string;
  room_id: string | null;
  name: string;
  category: string;
  brand: string | null;
  model_number: string | null;
  serial_number: string | null;
  purchase_date: string | null;
  purchase_price: number | null;
  seller: string | null;
  installation_date: string | null;
  warranty_months: number | null;
  warranty_expiry: string | null;
  service_frequency_months: number | null;
  customer_care_phone: string | null;
  notes: string | null;
  condition: string | null;
  status: ApplianceStatus;
  photo_path: string | null;
  created_at: string;
  updated_at: string;
  rooms?: Pick<Room, "id" | "name"> | null;
};

export type ServiceProvider = {
  id: string;
  home_id: string;
  company_name: string;
  technician_name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  services_offered: string | null;
  appliances_supported: string | null;
  rating: number | null;
  tags: ProviderTag[];
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type MaintenanceTask = {
  id: string;
  home_id: string;
  appliance_id: string | null;
  provider_id: string | null;
  title: string;
  due_date: string;
  frequency_months: number | null;
  priority: TaskPriority;
  status: TaskStatus;
  estimated_cost: number | null;
  notes: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  appliances?: Pick<Appliance, "id" | "name" | "brand"> | null;
};

export type RepairRecord = {
  id: string;
  home_id: string;
  appliance_id: string;
  provider_id: string | null;
  repair_date: string;
  issue: string;
  diagnosis: string | null;
  repair_performed: string | null;
  parts_replaced: string | null;
  technician_name: string | null;
  service_company: string | null;
  contact_number: string | null;
  repair_cost: number | null;
  labour_cost: number | null;
  warranty_used: boolean;
  follow_up_date: string | null;
  status: RepairStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  appliances?: Pick<Appliance, "id" | "name" | "brand"> | null;
};

export type Document = {
  id: string;
  home_id: string;
  appliance_id: string | null;
  repair_id: string | null;
  provider_id: string | null;
  title: string;
  document_type: DocumentType;
  storage_path: string;
  file_name: string;
  mime_type: string | null;
  file_size: number | null;
  document_date: string | null;
  is_important: boolean;
  notes: string | null;
  created_at: string;
  appliances?: Pick<Appliance, "id" | "name"> | null;
};

export type Expense = {
  id: string;
  home_id: string;
  appliance_id: string | null;
  repair_id: string | null;
  category: ExpenseCategory;
  amount: number;
  expense_date: string;
  description: string | null;
  created_at: string;
  appliances?: Pick<Appliance, "id" | "name"> | null;
};

export type Reminder = {
  id: string;
  home_id: string;
  user_id: string;
  appliance_id: string | null;
  task_id: string | null;
  title: string;
  message: string | null;
  reminder_type: ReminderType;
  due_at: string;
  status: ReminderStatus;
  snoozed_until: string | null;
  created_at: string;
};
