import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { business, formatHours, localityLine } from "@/lib/site";

const EASE = [0.16, 1, 0.3, 1] as const;

type IconComponent = LucideIcon | ((props: { size?: number; className?: string }) => JSX.Element);

export const WhatsAppIcon = ({ size = 20, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const TikTokIcon = ({ size = 20, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z" />
  </svg>
);

const channels: { icon: IconComponent; label: string; value: string; note: string; href: string }[] = [
  { icon: Mail, label: "Email", value: business.email, note: "We reply within 24 hours", href: `mailto:${business.email}` },
  { icon: Phone, label: "Call", value: business.phone, note: "Mon – Fri 9:00 – 18:00 · Sat 9:00 – 13:00", href: business.phoneHref },
  { icon: WhatsAppIcon, label: "WhatsApp", value: business.whatsapp, note: "Message us anytime", href: business.whatsappHref },
  { icon: MapPin, label: "Visit", value: business.address.street, note: `${localityLine}, ${business.address.country}`, href: business.mapsUrl },
];

const socials: { icon: IconComponent; name: string; handle: string; href: string }[] = [
  { icon: Instagram, name: "Instagram", handle: "@team.syncode", href: business.social.instagram },
  { icon: TikTokIcon, name: "TikTok", handle: "@syncode4", href: business.social.tiktok },
  { icon: Linkedin, name: "LinkedIn", handle: "Team SYNCODE", href: business.social.linkedin },
  { icon: Facebook, name: "Facebook", handle: "Team SYNCODE", href: business.social.facebook },
];

const external = (href: string) =>
  href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};

const Eyebrow = ({ children }: { children: string }) => (
  <span className="flex items-center gap-3 text-sm font-medium uppercase tracking-widest text-muted-foreground">
    <span className="h-px w-8 bg-foreground/40" />
    {children}
  </span>
);

/** A contact channel as a large row: hovering fills it white from the bottom. */
const ChannelRow = ({ channel, index }: { channel: (typeof channels)[number]; index: number }) => {
  const Icon = channel.icon;
  return (
    <motion.li
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.7, delay: index * 0.08, ease: EASE }}
    >
      <a
        href={channel.href}
        {...external(channel.href)}
        className="group relative flex items-center gap-5 overflow-hidden border-b border-white/10 py-6 md:gap-8 md:py-8"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 origin-bottom scale-y-0 bg-foreground transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover:scale-y-100 group-focus-visible:scale-y-100"
        />
        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 transition-all duration-500 group-hover:rotate-[-8deg] group-hover:border-background/20 group-hover:text-background md:h-14 md:w-14">
          <Icon size={22} />
        </span>
        <span className="relative min-w-0 flex-1">
          <span className="block text-xs uppercase tracking-widest text-muted-foreground transition-colors duration-500 group-hover:text-background/60">
            {channel.label}
          </span>
          <span className="mt-1 block break-all text-[clamp(1.25rem,3.2vw,2.5rem)] md:break-normal md:truncate font-bold tracking-tight transition-all duration-500 group-hover:translate-x-2 group-hover:text-background">
            {channel.value}
          </span>
          <span className="mt-1 block text-sm text-muted-foreground transition-colors duration-500 group-hover:text-background/70">
            {channel.note}
          </span>
        </span>
        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-background group-hover:bg-background group-hover:text-foreground">
          <ArrowUpRight size={18} />
        </span>
      </a>
    </motion.li>
  );
};

/** A social profile tile: the icon spins up, the handle slides in and the tile turns white. */
const SocialTile = ({ social, index }: { social: (typeof socials)[number]; index: number }) => {
  const [hover, setHover] = useState(false);
  const Icon = social.icon;
  return (
    <motion.li
      initial={{ opacity: 0, y: 60, rotate: index % 2 ? 4 : -4 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ type: "spring", stiffness: 80, damping: 14, delay: index * 0.1 }}
    >
      <a
        href={social.href}
        {...external(social.href)}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        aria-label={`SYNCODE on ${social.name} (opens in a new tab)`}
        className={cn(
          "relative flex aspect-square flex-col justify-between overflow-hidden rounded-3xl border p-6 transition-colors duration-500",
          hover ? "border-foreground bg-foreground text-background" : "border-white/10 bg-white/[0.02] text-foreground"
        )}
      >
        <span className="flex items-start justify-between">
          <span className={cn("text-xs uppercase tracking-widest transition-colors duration-500", hover ? "text-background/60" : "text-muted-foreground")}>
            {social.name}
          </span>
          <ArrowUpRight size={18} className={cn("transition-transform duration-500", hover && "rotate-45")} />
        </span>
        <motion.span
          animate={{ rotate: hover ? -12 : 0, scale: hover ? 1.15 : 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 14 }}
          className="self-center"
        >
          <Icon size={56} />
        </motion.span>
        <span className="relative h-6 overflow-hidden">
          <motion.span
            animate={{ y: hover ? "0%" : "100%" }}
            transition={{ duration: 0.4, ease: EASE }}
            className="absolute inset-x-0 text-sm font-semibold"
          >
            {social.handle}
          </motion.span>
          <motion.span
            animate={{ y: hover ? "-100%" : "0%" }}
            transition={{ duration: 0.4, ease: EASE }}
            className="absolute inset-x-0 text-sm text-muted-foreground"
          >
            Follow us
          </motion.span>
        </span>
      </a>
    </motion.li>
  );
};

/** "Other ways to connect": contact channels, social profiles, hours and map. */
export const ConnectSection = () => (
  <section className="border-t border-white/10 py-24 md:py-32">
    <div className="container-wide">
      <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Eyebrow>Other ways to connect</Eyebrow>
          <h2 className="mt-6 text-[clamp(2.5rem,6vw,5rem)] font-black leading-[0.95] tracking-tighter">
            Prefer to talk
            <br />
            <span className="gradient-text">directly?</span>
          </h2>
        </div>
        <p className="max-w-sm text-muted-foreground">
          Email, call or message us. We&apos;re always happy to hear about a new idea.
        </p>
      </div>

      <ul className="border-t border-white/10">
        {channels.map((c, i) => (
          <ChannelRow key={c.label} channel={c} index={i} />
        ))}
      </ul>

      {/* Socials */}
      <div className="mt-24">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <Eyebrow>Follow the journey</Eyebrow>
            <h3 className="mt-6 text-[clamp(2rem,4.5vw,3.5rem)] font-black leading-[0.95] tracking-tighter">
              Find us on social.
            </h3>
          </div>
          <p className="max-w-sm text-muted-foreground">Behind-the-scenes work, launches and team updates.</p>
        </div>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
          {socials.map((s, i) => (
            <SocialTile key={s.name} social={s} index={i} />
          ))}
        </ul>
      </div>

      {/* Hours and map */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="mt-24 grid gap-5 lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between gap-8 rounded-3xl border border-white/10 bg-white/[0.02] p-8 lg:col-span-5">
          <address className="not-italic">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Studio</p>
            <p className="mt-3 text-2xl font-bold tracking-tight">{business.name}</p>
            <p className="mt-2 leading-relaxed text-foreground/80">
              {business.address.street}
              <br />
              {localityLine}
              <br />
              {business.address.country}
            </p>
          </address>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Business hours</p>
            <dl className="mt-3 space-y-2">
              {business.hours.map((h) => (
                <div key={h.label} className="flex justify-between gap-4 border-b border-white/10 pb-2 text-foreground/80">
                  <dt>{h.label}</dt>
                  <dd className="font-mono">{formatHours(h)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-card lg:col-span-7" style={{ minHeight: 360 }}>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3961.0!2d79.9621747!3d6.8624524!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae25100604ed513:0xd70a0b032be3616f!2sTeam+SYNCODE!5e0!3m2!1sen!2s!4v1700000000000!5m2!1sen!2s"
            width="100%"
            height="100%"
            style={{ border: 0, minHeight: 360, filter: "grayscale(100%) invert(92%) contrast(83%)" }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Team SYNCODE location"
          />
        </div>
      </motion.div>
    </div>
  </section>
);

export default ConnectSection;
