// Kept apart from the schema so the page can show the form without downloading the validation library.
export const BUDGETS = ["Under LKR 10,000", "LKR 10,000 – 25,000", "LKR 25,000 – 45,000", "LKR 45,000 – 75,000", "Over LKR 75,000"] as const;
export const MAX_PHOTOS = 5;
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
/** Vercel functions accept ~4.5 MB request bodies; photos are compressed in the browser first. */
export const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
