// Form rules for phone numbers. Kept apart from lib/phone.ts so pages without forms do not download zod.
import { z } from "zod";
import { parsePhone } from "./phone";

/** Required phone field for zod schemas (keeps what was typed; normalise on save). */
export const phoneField = (message?: string) =>
  z
    .string()
    .trim()
    .max(24)
    .superRefine((v, ctx) => {
      const r = parsePhone(v);
      if (!r.ok) ctx.addIssue({ code: "custom", message: v ? r.error : (message ?? r.error) });
    });

/** Optional phone field: empty is fine, anything typed must be valid. */
export const optionalPhoneField = () =>
  z
    .string()
    .trim()
    .max(24)
    .superRefine((v, ctx) => {
      if (!v) return;
      const r = parsePhone(v);
      if (!r.ok) ctx.addIssue({ code: "custom", message: r.error });
    });
