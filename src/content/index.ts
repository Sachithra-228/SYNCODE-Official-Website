// Website content that admins edit in the SYNCODE portal (portal.teamsyncode.com → Website).
//
// defaults.json is the fallback that ships with the code. At build time,
// scripts/fetch-content.mjs downloads what was last published in the portal into
// generated.json (not committed), which takes priority section by section.
import defaults from "./defaults.json";

export type DayHours = { opens: string | null; closes: string | null };

export type BusinessContent = {
  phone: string;
  whatsapp: string;
  email: string;
  street: string;
  locality: string;
  postal_code: string;
  maps_url: string;
  hours: { weekdays: DayHours; saturday: DayHours; sunday: DayHours };
  social: { facebook: string; instagram: string; linkedin: string; tiktok: string };
};

export type ClientLogo = {
  name: string;
  industry: string;
  /** A file in /public (e.g. "/logos/valor.png") or an uploaded image URL */
  logo: string;
  /** The logo image's own background colour, so the tile blends with it */
  bg: string;
  /** Square logos with lots of empty space around them are drawn larger */
  large: boolean;
};

export type ProjectItem = {
  title: string;
  category: string;
  description: string;
  image: string;
  url: string;
  tags: string[];
};

export type Testimonial = {
  name: string;
  affiliation: string;
  quote: string;
  image: string;
};

export type SiteContent = {
  business: BusinessContent;
  clients: ClientLogo[];
  projects: ProjectItem[];
  testimonials: Testimonial[];
};

// import.meta.glob returns nothing when the file doesn't exist, so local
// development works without running the fetch script.
const generated = import.meta.glob<{ default: Partial<SiteContent> }>("./generated.json", { eager: true });
const published = Object.values(generated)[0]?.default ?? {};

export const content: SiteContent = { ...(defaults as SiteContent), ...published };
