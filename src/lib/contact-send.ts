import emailjs from "@emailjs/browser";
import type { ContactFields } from "@/lib/contact-validation";

// Sends a contact enquiry:
//  1. Saved as a lead in the SYNCODE portal (Leads inbox), and at the same time
//     the team is emailed: branded EmailJS template, with Web3Forms as a fallback
//     (for example when the EmailJS Gmail connection expires). The submission only
//     fails if the portal and both email routes all fail.
//  2. Confirmation to the visitor: EmailJS. A failure here is not fatal, because
//     the team already has the enquiry.

const WEB3FORMS_KEY = "918e4981-5648-4e5c-b8c3-7410d3dc5f47";

// In local development, leads only go to the portal when VITE_PORTAL_URL is set,
// so testing the form doesn't fill the real Leads inbox.
const PORTAL_URL =
  (import.meta.env.VITE_PORTAL_URL as string | undefined) ||
  (import.meta.env.DEV ? undefined : "https://syncode-portal.vercel.app");

const env = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined,
  userTemplate: import.meta.env.VITE_EMAILJS_TEMPLATE_USER_ID as string | undefined,
  teamTemplate: import.meta.env.VITE_EMAILJS_TEMPLATE_TEAM_ID as string | undefined,
};

const submittedAt = () =>
  new Date().toLocaleString("en-GB", {
    timeZone: "Asia/Colombo",
    dateStyle: "medium",
    timeStyle: "short",
  }) + " (Sri Lanka time)";

const saveToPortal = async (f: ContactFields) => {
  if (!PORTAL_URL) throw new Error("Portal saving is off in development");
  const res = await fetch(`${PORTAL_URL.replace(/\/$/, "")}/api/leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: f.name, email: f.email, phone: f.phone, message: f.message }),
  });
  if (!res.ok) throw new Error(`The portal rejected the enquiry (${res.status})`);
};

const notifyTeamByEmailJS = async (f: ContactFields) => {
  if (!env.serviceId || !env.publicKey || !env.teamTemplate) {
    throw new Error("EmailJS team template is not configured");
  }
  await emailjs.send(
    env.serviceId,
    env.teamTemplate,
    {
      client_name: f.name,
      client_email: f.email,
      client_phone: f.phone || "Not provided",
      client_message: f.message,
      submitted_at: submittedAt(),
      site: typeof window !== "undefined" ? window.location.host : "",
      reply_to: f.email,
    },
    env.publicKey
  );
};

const notifyTeamByWeb3Forms = async (f: ContactFields) => {
  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: WEB3FORMS_KEY,
      subject: `New Enquiry from ${f.name} — SYNCODE Website`,
      from_name: "SYNCODE Contact Form",
      replyto: f.email,
      "Client Name": f.name,
      "Client Email": f.email,
      "Client Phone": f.phone || "Not provided",
      "Project Details": f.message,
      "Submitted At": submittedAt(),
    }),
  });
  const json = await res.json().catch(() => ({ success: false }));
  if (!json.success) throw new Error("Web3Forms rejected the submission");
};

const sendConfirmation = async (f: ContactFields) => {
  if (!env.serviceId || !env.publicKey || !env.userTemplate) {
    throw new Error("EmailJS confirmation template is not configured");
  }
  await emailjs.send(
    env.serviceId,
    env.userTemplate,
    {
      to_name: f.name,
      to_email: f.email,
      user_message: f.message,
      user_phone: f.phone || "Not provided",
      reply_to: "team.syncode@gmail.com",
    },
    env.publicKey
  );
};

const emailTeam = async (f: ContactFields) => {
  try {
    await notifyTeamByEmailJS(f);
  } catch (err) {
    console.warn("Team notification via EmailJS failed; falling back to Web3Forms.", err);
    await notifyTeamByWeb3Forms(f); // throws if this fails too
  }
};

/** Sends the enquiry. Throws only if the team could not be reached at all. */
export const sendEnquiry = async (f: ContactFields): Promise<{ confirmationSent: boolean }> => {
  const [portal, email] = await Promise.allSettled([saveToPortal(f), emailTeam(f)]);
  if (portal.status === "rejected") console.warn("The enquiry couldn't be saved in the portal.", portal.reason);
  if (portal.status === "rejected" && email.status === "rejected") throw email.reason;

  try {
    await sendConfirmation(f);
    return { confirmationSent: true };
  } catch (err) {
    console.warn("Confirmation email could not be sent; the team still has the enquiry.", err);
    return { confirmationSent: false };
  }
};
