import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = loginSchema.extend({
  fullName: z.string().min(2, "Enter your name"),
});

export const homeSetupSchema = z.object({
  name: z.string().min(2, "Home name is required"),
  address: z.string().optional(),
  rooms: z.string().min(1, "Add at least one room"),
});

export const applianceSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  category: z.string().min(1, "Category is required"),
  brand: z.string().optional(),
  model_number: z.string().optional(),
  serial_number: z.string().optional(),
  room_id: z.string().optional().nullable(),
  purchase_date: z.string().optional().nullable(),
  purchase_price: z.coerce.number().optional().nullable(),
  seller: z.string().optional(),
  installation_date: z.string().optional().nullable(),
  warranty_months: z.coerce.number().int().positive().optional().nullable(),
  service_frequency_months: z.coerce.number().int().positive().optional().nullable(),
  customer_care_phone: z.string().optional(),
  notes: z.string().optional(),
  condition: z.string().optional(),
  status: z.string().default("working"),
});

export const taskSchema = z.object({
  title: z.string().min(2, "Task name is required"),
  appliance_id: z.string().optional().nullable(),
  due_date: z.string().min(1, "Due date is required"),
  frequency_months: z.coerce.number().int().positive().optional().nullable(),
  priority: z.enum(["low", "medium", "high", "emergency"]).default("medium"),
  estimated_cost: z.coerce.number().optional().nullable(),
  notes: z.string().optional(),
  provider_id: z.string().optional().nullable(),
});

export const repairSchema = z.object({
  appliance_id: z.string().min(1, "Select an appliance"),
  repair_date: z.string().min(1, "Repair date is required"),
  issue: z.string().min(2, "Describe the issue"),
  diagnosis: z.string().optional(),
  repair_performed: z.string().optional(),
  parts_replaced: z.string().optional(),
  technician_name: z.string().optional(),
  service_company: z.string().optional(),
  contact_number: z.string().optional(),
  repair_cost: z.coerce.number().optional().nullable(),
  labour_cost: z.coerce.number().optional().nullable(),
  warranty_used: z.boolean().default(false),
  follow_up_date: z.string().optional().nullable(),
  status: z
    .enum(["reported", "inspected", "in_progress", "completed", "follow_up"])
    .default("reported"),
  notes: z.string().optional(),
  provider_id: z.string().optional().nullable(),
});

export const providerSchema = z.object({
  company_name: z.string().min(2, "Company name is required"),
  technician_name: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().optional(),
  services_offered: z.string().optional(),
  appliances_supported: z.string().optional(),
  rating: z.coerce.number().min(0).max(5).optional().nullable(),
  notes: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export const expenseSchema = z.object({
  category: z.string().min(1),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  expense_date: z.string().min(1),
  description: z.string().optional(),
  appliance_id: z.string().optional().nullable(),
});

export const documentMetaSchema = z.object({
  title: z.string().min(2, "Title is required"),
  document_type: z.string().min(1),
  appliance_id: z.string().optional().nullable(),
  document_date: z.string().optional().nullable(),
  notes: z.string().optional(),
  is_important: z.boolean().default(false),
});
