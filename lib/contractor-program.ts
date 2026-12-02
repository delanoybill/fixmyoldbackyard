// Contractor custom-edition program. Change prices here; the /contractors page reads them.

export const CONTRACTOR_PROGRAM = {
  setupFee: "$395",
  printNote: "Printed, saddle-stitched booklets shipped to your office.",
  tiers: [
    { qty: 25, each: 12 },
    { qty: 50, each: 11 },
    { qty: 100, each: 10 },
  ],
  reorderNote: "Reorders skip the setup fee.",
  guides: [
    "The Outdoor Kitchen Guide (No. 1)",
    "The Patio Cover Guide (No. 2)",
    "The Landscaping Guide (No. 3)",
    "The Pool Remodel Guide (No. 4)",
    "The Home Electrical Guide (No. 5)",
    "Not sure yet / talk it over",
  ],
  trades: [
    "Pool builder / pool remodel",
    "Patio covers",
    "Landscaping / hardscape",
    "Outdoor kitchens / BBQ islands",
    "Electrical",
    "General contractor",
    "Other",
  ],
};

export const UPLOAD_LIMITS = {
  maxBytes: 15 * 1024 * 1024,
  types: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "image/svg+xml", "application/pdf"],
  maxProjectPhotos: 6,
};

// The application form only shows once file storage is connected (BLOB_READ_WRITE_TOKEN in Vercel).
export const APPLICATIONS_ON = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
