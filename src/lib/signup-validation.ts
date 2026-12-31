import { z } from "zod";

const requiredName = (label: string) => z.string().trim().min(1, `${label} is required`).max(80, `${label} must be less than 80 characters`);

export const signupSchema = z.object({
  firstName: requiredName("First name"),
  lastName: requiredName("Last name"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().min(1, "Phone number is required").refine(
    (value) => /^[\d\s()+\-]+$/.test(value) && value.replace(/\D/g, "").length >= 7,
    "Enter a valid phone number",
  ),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export function fullNameFromSignup(firstName: string, lastName: string): string {
  const first = firstName.trim().replace(/\s+/g, " ");
  const last = lastName.trim().replace(/\s+/g, " ");
  return `${first} ${last}`.trim();
}
