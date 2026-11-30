import emailjs from "@emailjs/browser";
import type { ContactFields } from "@/lib/contact-validation";

// Sends a contact enquiry:
//  1. Team notification: branded EmailJS template, with Web3Forms as a fallback
//     so an enquiry still arrives if EmailJS fails (for example when its Gmail
//     connection expires). Only if both fail is the submission an error.
//  2. Confirmation to the visitor: EmailJS. A failure here is not fatal, because
//     the team already has the enquiry.

const WEB3FORMS_KEY = "918e4981-5648-4e5c-b8c3-7410d3dc5f47";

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

/** Sends the enquiry. Throws only if the team could not be notified at all. */
export const sendEnquiry = async (f: ContactFields): Promise<{ confirmationSent: boolean }> => {
  try {
    await notifyTeamByEmailJS(f);
  } catch (err) {
    console.warn("Team notification via EmailJS failed; falling back to Web3Forms.", err);
    await notifyTeamByWeb3Forms(f); // throws if this fails too
  }

  try {
    await sendConfirmation(f);
    return { confirmationSent: true };
  } catch (err) {
    console.warn("Confirmation email could not be sent; the team still has the enquiry.", err);
    return { confirmationSent: false };
  }
};
