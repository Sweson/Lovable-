// Sector list used by onboarding (Del 1.2: energy is hard-excluded as a customer segment).
// Not a DB check constraint (see supabase/migrations/0001_init.sql comment on
// organizations.blocked_sector) -- this is the application-layer source of truth
// for what the onboarding form offers and validates against.
export const CSL_SECTORS = [
  { value: "tillverkning", label: "Tillverkning" },
  { value: "livsmedel", label: "Livsmedel" },
  { value: "handel", label: "Handel" },
  { value: "transport_logistik", label: "Transport & logistik" },
  { value: "vatten_avlopp", label: "Vatten & avlopp" },
  { value: "digital_infrastruktur", label: "Digital infrastruktur" },
  { value: "bank_finans", label: "Bank & finans" },
  { value: "forsakring", label: "Försäkring" },
  { value: "halso_sjukvard", label: "Hälso- och sjukvård" },
  { value: "offentlig_forvaltning", label: "Offentlig förvaltning" },
  { value: "fastighet", label: "Fastighet" },
  { value: "kemikalier", label: "Kemikalier" },
  { value: "rymd", label: "Rymd" },
  { value: "forskning", label: "Forskning" },
  { value: "avfallshantering", label: "Avfallshantering" },
  { value: "energi", label: "Energi" },
  { value: "annat", label: "Annat" },
] as const;

export const BLOCKED_SECTOR = "energi";

export const SIZE_BANDS = [
  { value: "50-99", label: "50–99 anställda" },
  { value: "100-249", label: "100–249 anställda" },
  { value: "250-499", label: "250–499 anställda" },
  { value: "500-999", label: "500–999 anställda" },
  { value: "1000+", label: "1000+ anställda" },
] as const;
