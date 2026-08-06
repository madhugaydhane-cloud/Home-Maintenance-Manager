export const APP_NAME = "Home Maintenance Manager";
export const APP_TAGLINE = "Never miss a service, repair, or warranty.";

export const DEFAULT_ROOMS = [
  "Living Room",
  "Kitchen",
  "Bedroom",
  "Bathroom",
  "Balcony",
  "Utility Area",
  "Home Office",
] as const;

export const APPLIANCE_CATEGORIES = [
  "Refrigerator",
  "Washing machine",
  "Air conditioner",
  "Water purifier",
  "Television",
  "Geyser",
  "Microwave",
  "Oven",
  "Dishwasher",
  "Mixer",
  "Fan",
  "Vacuum cleaner",
  "Laptop",
  "Router",
  "Inverter",
  "Water pump",
  "Solar system",
  "Furniture",
  "Plumbing fixture",
  "Electrical system",
  "Other",
] as const;

export const APPLIANCE_STATUSES = [
  { value: "working", label: "Working properly" },
  { value: "service_due", label: "Service due" },
  { value: "under_repair", label: "Under repair" },
  { value: "out_of_warranty", label: "Out of warranty" },
  { value: "replaced", label: "Replaced" },
  { value: "sold", label: "Sold" },
  { value: "disposed", label: "Disposed" },
  { value: "inactive", label: "Inactive" },
] as const;

export const TASK_PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "emergency", label: "Emergency" },
] as const;

export const DOCUMENT_TYPES = [
  { value: "invoice", label: "Purchase invoice" },
  { value: "warranty", label: "Warranty card" },
  { value: "service_receipt", label: "Service receipt" },
  { value: "repair_bill", label: "Repair bill" },
  { value: "manual", label: "User manual" },
  { value: "amc", label: "AMC agreement" },
  { value: "installation", label: "Installation certificate" },
  { value: "insurance", label: "Insurance" },
  { value: "utility", label: "Utility bill" },
  { value: "other", label: "Other" },
] as const;

export const EXPENSE_CATEGORIES = [
  { value: "repairs", label: "Repairs" },
  { value: "servicing", label: "Servicing" },
  { value: "parts", label: "Replacement parts" },
  { value: "installation", label: "Installation" },
  { value: "cleaning", label: "Cleaning" },
  { value: "amc", label: "Annual maintenance" },
  { value: "purchase", label: "Appliance purchase" },
  { value: "emergency", label: "Emergency repairs" },
  { value: "utility", label: "Utility maintenance" },
  { value: "other", label: "Other" },
] as const;

export const PROVIDER_TAGS = [
  { value: "preferred", label: "Preferred" },
  { value: "authorised", label: "Authorised service centre" },
  { value: "local", label: "Local technician" },
  { value: "emergency", label: "Emergency contact" },
  { value: "not_recommended", label: "Not recommended" },
] as const;

export const WARRANTY_REMINDER_DAYS = [60, 30, 7, 0] as const;
