import { describe, expect, test } from "bun:test";
import { fullNameFromSignup, signupSchema } from "./signup-validation";

const valid = {
  firstName: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  phone: "+1 555 123 4567",
  password: "secret12",
};

describe("sign-up requirements", () => {
  test("accepts complete member details", () => expect(signupSchema.safeParse(valid).success).toBe(true));
  test("requires a first name", () => expect(signupSchema.safeParse({ ...valid, firstName: " " }).success).toBe(false));
  test("requires a last name", () => expect(signupSchema.safeParse({ ...valid, lastName: "" }).success).toBe(false));
  test("requires a phone number", () => expect(signupSchema.safeParse({ ...valid, phone: "" }).success).toBe(false));
  test("requires a valid email", () => expect(signupSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false));
  test("builds one normalized full name", () => expect(fullNameFromSignup("  Ada   Marie ", " Lovelace  ")).toBe("Ada Marie Lovelace"));
});
