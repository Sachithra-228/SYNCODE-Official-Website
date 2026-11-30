// Validation for the contact form. Pure functions, so they are easy to test.

export type ContactFields = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export const LIMITS = {
  nameMax: 80,
  emailMax: 254,
  messageMin: 10,
  messageMax: 2000,
} as const;

// Misspelled email domains people often type, mapped to what they meant
const DOMAIN_TYPOS: Record<string, string> = {
  "gamil.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.om": "gmail.com",
  "gmail.lk": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com",
  "outloo.com": "outlook.com",
  "outlook.con": "outlook.com",
  "iclod.com": "icloud.com",
  "icloud.con": "icloud.com",
};

// Letters (any language), spaces, apostrophes, dots and hyphens. Zero-width
// joiners are allowed because Sinhala and Tamil spellings use them (e.g. "ත්‍ර").
const NAME_PATTERN = /^[\p{L}\p{M}](?:[\p{L}\p{M} .'-]|‌|‍)*$/u;
// Practical email check: something@domain.tld, no spaces
const EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const LINK_PATTERN = /(https?:\/\/|www\.)/i;

/** Trimmed copy of the fields, with runs of spaces collapsed in the name. */
export const normalise = (f: ContactFields): ContactFields => ({
  name: f.name.trim().replace(/\s+/g, " "),
  email: f.email.trim().toLowerCase(),
  phone: f.phone.trim(),
  message: f.message.trim(),
});

/** If the email's domain is a known typo, the corrected address; otherwise null. */
export const suggestEmail = (email: string): string | null => {
  const at = email.trim().toLowerCase().lastIndexOf("@");
  if (at < 1) return null;
  const domain = email.trim().toLowerCase().slice(at + 1);
  const fixed = DOMAIN_TYPOS[domain];
  return fixed ? `${email.trim().slice(0, at)}@${fixed}` : null;
};

/** Phone digits only, keeping a leading +. */
export const cleanPhone = (phone: string) => phone.trim().replace(/[\s\-().]/g, "");

export const validateField = (field: keyof ContactFields, raw: string): string | undefined => {
  const value = field === "name" ? raw.trim().replace(/\s+/g, " ") : raw.trim();

  switch (field) {
    case "name": {
      if (!value) return "Please enter your name.";
      const letters = value.match(/\p{L}/gu)?.length ?? 0;
      if (letters < 2) return "Your name needs at least 2 letters.";
      if (value.length > LIMITS.nameMax) return `Please keep your name under ${LIMITS.nameMax} characters.`;
      if (!NAME_PATTERN.test(value)) return "Use letters only (spaces, hyphens and apostrophes are fine).";
      return undefined;
    }
    case "email": {
      if (!value) return "Please enter your email address.";
      if (value.length > LIMITS.emailMax) return "That email address is too long.";
      if (!EMAIL_PATTERN.test(value)) return "Please enter a valid email address, like name@example.com.";
      const suggestion = suggestEmail(value);
      if (suggestion) return `Did you mean ${suggestion}?`;
      return undefined;
    }
    case "phone": {
      if (!value) return undefined; // optional
      const digits = cleanPhone(value);
      if (!/^\+?\d+$/.test(digits)) return "Use digits only (spaces, dashes and a leading + are fine).";
      const count = digits.replace("+", "").length;
      if (count < 7 || count > 15) return "Please enter a valid phone number (7 to 15 digits).";
      return undefined;
    }
    case "message": {
      if (!value) return "Please tell us a little about your project.";
      if (value.length < LIMITS.messageMin)
        return `Please add a bit more detail (at least ${LIMITS.messageMin} characters).`;
      if (value.length > LIMITS.messageMax)
        return `Please keep your message under ${LIMITS.messageMax} characters.`;
      return undefined;
    }
  }
};

export const validateContact = (f: ContactFields): ContactErrors => {
  const errors: ContactErrors = {};
  (Object.keys(f) as (keyof ContactFields)[]).forEach((key) => {
    const err = validateField(key, f[key]);
    if (err) errors[key] = err;
  });
  // A name made of a web link is almost always spam
  if (!errors.name && LINK_PATTERN.test(f.name)) errors.name = "Please enter your name, not a link.";
  return errors;
};
