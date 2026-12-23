import { z } from "zod";
import { HEX_RE } from "./pricing";
import { KEY } from "./selections";

export const selectionsSchema = z.object({
  version: z.string().regex(KEY).nullable().default(null),
  colors: z.record(z.string().regex(KEY), z.string().refine((v) => KEY.test(v) || HEX_RE.test(v), "Invalid colour")),
  fabric: z.string().regex(KEY),
  options: z.array(z.string().regex(KEY)).max(40),
  size: z.string().regex(/^[A-Za-z0-9-]{1,12}$/),
  measurements: z
    .object({
      chart: z.string().regex(/^[A-Za-z0-9-]{1,12}$/).nullable(),
      bust: z.number().min(40).max(250).nullable(),
      waist: z.number().min(40).max(250).nullable(),
      hip: z.number().min(40).max(250).nullable(),
      length: z.number().min(20).max(200).nullable(),
    })
    .nullable()
    .default(null),
  qty: z.number().int().min(1).max(50),
  neededBy: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  notes: z.string().max(1000),
});

