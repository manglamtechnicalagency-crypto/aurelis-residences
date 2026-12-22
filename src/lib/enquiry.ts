import { z } from "zod";
import { types } from "@/data/property";
export const today = () => new Date().toISOString().slice(0, 10);
export const enquiry = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.email("Enter a valid email address").max(254),
  phone: z
    .string()
    .regex(/^\+?[\d ()-]{7,25}$/, "Enter a valid phone number")
    .refine((p) => p.replace(/\D/g, "").length >= 7, "Enter at least 7 digits"),
  type: z.enum(types),
  floor: z.string().regex(/^(?:[1-9]|1\d|20)$/),
  date: z.iso
    .date("Select a viewing date")
    .refine((d) => d >= today(), "Choose today or a future date"),
  message: z.string().max(1600),
});
export type Enquiry = z.infer<typeof enquiry>;
