export const siteConfig = {
  brand: process.env.NEXT_PUBLIC_BRAND || "Olovkom i srcem",
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME || "Olovkom i srcem",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://olovkomisrcem.com",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@olovkomisrcem.com",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE || "@olovkomisrcem",
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  whatsappUrl: process.env.NEXT_PUBLIC_WHATSAPP_URL || "",
  linkedInUrl: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
  calendlyUrl: process.env.NEXT_PUBLIC_CALENDLY_URL || "",
  googleCalendarUrl: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_URL || "",
  paymentUrl: process.env.NEXT_PUBLIC_PAYMENT_URL || "",
  studioBookingUrl:
    process.env.NEXT_PUBLIC_STUDIOBOOKING_URL || "https://studiobooking.rs/en",
  ogImagePath:
    process.env.NEXT_PUBLIC_OG_IMAGE_PATH || "/olovkomisrcem-logo.jpg?v=20260416",
} as const;
