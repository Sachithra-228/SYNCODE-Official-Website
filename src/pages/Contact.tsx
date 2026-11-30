import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Phone, CheckCircle2, Info } from "lucide-react";
import { Link } from "react-router-dom";
import {
  LIMITS,
  cleanPhone,
  normalise,
  suggestEmail,
  validateContact,
  validateField,
  type ContactErrors,
} from "@/lib/contact-validation";
import { sendEnquiry } from "@/lib/contact-send";
import ConnectSection, { WhatsAppIcon } from "@/components/contact/ConnectSection";
import Footer from "@/components/layout/Footer";
import { RollText } from "@/components/ui/roll-text";

type FormData = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

const inputClass =
  "w-full px-6 py-4 rounded-2xl bg-card border border-border/50 text-foreground " +
  "placeholder:text-muted-foreground focus:outline-none focus:border-foreground/30 transition-colors duration-300";


const EMPTY: FormData = { name: "", email: "", phone: "", message: "" };
const FIELD_ORDER: (keyof FormData)[] = ["name", "email", "phone", "message"];

/** Error text under a field, announced by screen readers. */
const FieldError = ({ id, children, className = "mt-2" }: { id: string; children?: React.ReactNode; className?: string }) =>
  children ? (
    <p id={id} role="alert" className={`${className} flex items-start gap-2 text-sm text-foreground/70`}>
      <Info size={14} className="mt-[3px] shrink-0 text-foreground/50" aria-hidden="true" />
      <span>{children}</span>
    </p>
  ) : null;

const Contact = () => {
  const [formData, setFormData] = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Spam protection: a hidden field people never see, and the time the form was opened
  const [trap, setTrap] = useState("");
  const openedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const field = e.target.name as keyof FormData;
    let value = e.target.value;
    if (field === "phone") {
      // Letters can't be typed: keep digits, spaces, dashes, brackets and a single leading +
      value = value.replace(/[^\d\s()+-]/g, "").replace(/(?!^)\+/g, "");
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Once a field has been visited, keep its error up to date while typing
    if (touched[field]) setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const field = e.target.name as keyof FormData;
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, e.target.value) }));
  };

  const applySuggestedEmail = (suggestion: string) => {
    setFormData((prev) => ({ ...prev, email: suggestion }));
    setErrors((prev) => ({ ...prev, email: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    const found = validateContact(formData);
    setErrors(found);
    setTouched({ name: true, email: true, phone: true, message: true });
    const firstInvalid = FIELD_ORDER.find((f) => found[f]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    // Bots fill hidden fields and submit instantly: pretend it worked and send nothing
    if (trap || Date.now() - openedAt.current < 2500) {
      setSubmitted(true);
      return;
    }

    setIsSubmitting(true);
    try {
      const clean = normalise(formData);
      const { confirmationSent: sent } = await sendEnquiry({ ...clean, phone: clean.phone ? cleanPhone(clean.phone) : "" });
      setFormData(clean);
      setConfirmationSent(sent);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setError(
        "We couldn't send your message just now. Please try again, or reach us on WhatsApp or at team.syncode@gmail.com."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const emailSuggestion = errors.email ? suggestEmail(formData.email) : null;
  const fieldClass = (field: keyof FormData) =>
    `${inputClass} ${errors[field] ? "border-foreground/40 bg-foreground/[0.03] focus:border-foreground/70" : ""}`;
  const describedBy = (field: keyof FormData) => (errors[field] ? `${field}-error` : undefined);

  return (
    <div className="min-h-screen bg-background">
      <main>
        {/* Hero */}
        <section className="pt-40 pb-24 md:pt-48 md:pb-32">
          <div className="container-wide">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-4xl"
            >
              <span className="text-sm font-medium text-muted-foreground tracking-widest uppercase mb-4 block">
                Get in Touch
              </span>
              <h1 className="text-display-xl mb-6">
                Let's Build Something
                <br />
                <span className="gradient-text">Remarkable</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
                Have a project in mind? We'd love to hear about it. Share your vision
                and let's explore how we can bring it to life together.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Form */}
        <section className="pb-24 md:pb-32">
          <div className="container-wide">
            <div className="mx-auto max-w-3xl">

              <motion.div
                initial={{ opacity: 0, y: 60, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                viewport={{ once: true }}
              >
                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="flex flex-col items-start gap-6 p-10 rounded-3xl bg-card border border-border/50"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-foreground/5 flex items-center justify-center">
                        <CheckCircle2 size={32} className="text-foreground" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold mb-2">Message Received</h2>
                        <p className="text-muted-foreground leading-relaxed">
                          Thank you,{" "}
                          <span className="text-foreground font-medium">{formData.name}</span>.{" "}
                          {confirmationSent ? (
                            <>
                              A confirmation has been sent to{" "}
                              <span className="text-foreground font-medium">{formData.email}</span>.{" "}
                            </>
                          ) : (
                            "Your message has reached our team. "
                          )}
                          Our team will respond within 24 hours.
                        </p>
                      </div>

                      <div className="w-full border-t border-border/50 pt-6 space-y-3">
                        <p className="text-xs text-muted-foreground font-semibold uppercase tracking-widest mb-4">
                          What happens next
                        </p>
                        {[
                          "We review your project brief",
                          "Our team prepares a tailored response",
                          "We schedule a discovery call at your convenience",
                        ].map((step, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-foreground/10 text-xs font-bold
                                             flex items-center justify-center text-foreground flex-shrink-0">
                              {i + 1}
                            </span>
                            <span className="text-sm text-muted-foreground">{step}</span>
                          </div>
                        ))}
                      </div>

                      <div className="w-full flex gap-3 pt-2">
                        <a
                          href="https://wa.me/94702911223"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl
                                     bg-foreground text-background border border-foreground
                                     hover:bg-foreground/90 transition-colors duration-300 text-sm font-medium"
                        >
                          <WhatsAppIcon size={16} />
                          WhatsApp Us
                        </a>
                        <a
                          href="tel:+94779214221"
                          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl
                                     bg-foreground/5 border border-border/50 text-foreground
                                     hover:bg-foreground/10 transition-colors duration-300 text-sm font-medium"
                        >
                          <Phone size={15} />
                          Call Us
                        </a>
                      </div>

                      <button
                        onClick={() => {
                          setSubmitted(false);
                          setFormData(EMPTY);
                          setErrors({});
                          setTouched({});
                          openedAt.current = Date.now();
                        }}
                        className="text-sm text-muted-foreground hover:text-foreground
                                   transition-colors duration-300 underline underline-offset-4"
                      >
                        Send another message
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      ref={formRef}
                      onSubmit={handleSubmit}
                      noValidate
                      className="stagger-in relative space-y-5 rounded-[2rem] border border-white/10 bg-white/[0.02] p-6 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] md:p-10"
                    >
                      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
                        <div>
                          <p className="text-xs uppercase tracking-widest text-muted-foreground">Start a project</p>
                          <h2 className="mt-2 text-3xl font-black tracking-tight md:text-4xl">Send us a message</h2>
                        </div>
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-foreground/60" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-foreground" />
                          </span>
                          We reply within 24 hours
                        </p>
                      </div>
                      {/* Hidden from people; bots that fill it in are ignored */}
                      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                        <label htmlFor="company_website">Leave this field empty</label>
                        <input
                          type="text"
                          id="company_website"
                          name="company_website"
                          tabIndex={-1}
                          autoComplete="off"
                          value={trap}
                          onChange={(e) => setTrap(e.target.value)}
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
                            Full Name <span className="text-foreground/40">*</span>
                          </label>
                          <input type="text" id="name" name="name" value={formData.name}
                            onChange={handleChange} onBlur={handleBlur} placeholder="Your full name"
                            autoComplete="name" maxLength={LIMITS.nameMax + 20}
                            aria-required="true" aria-invalid={!!errors.name} aria-describedby={describedBy("name")}
                            className={fieldClass("name")} />
                          <FieldError id="name-error">{errors.name}</FieldError>
                        </div>
                        <div>
                          <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                            Email <span className="text-foreground/40">*</span>
                          </label>
                          <input type="email" id="email" name="email" value={formData.email}
                            onChange={handleChange} onBlur={handleBlur} placeholder="your@email.com"
                            autoComplete="email" inputMode="email" maxLength={LIMITS.emailMax}
                            aria-required="true" aria-invalid={!!errors.email} aria-describedby={describedBy("email")}
                            className={fieldClass("email")} />
                          <FieldError id="email-error">
                            {emailSuggestion ? (
                              <>
                                Did you mean{" "}
                                <button
                                  type="button"
                                  onClick={() => applySuggestedEmail(emailSuggestion)}
                                  className="font-semibold text-foreground underline underline-offset-4"
                                >
                                  {emailSuggestion}
                                </button>
                                ?
                              </>
                            ) : (
                              errors.email
                            )}
                          </FieldError>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">
                          Phone / WhatsApp{" "}
                          <span className="text-muted-foreground font-normal">(optional)</span>
                        </label>
                        <input type="tel" id="phone" name="phone" value={formData.phone}
                          onChange={handleChange} onBlur={handleBlur} placeholder="+94 77 123 4567"
                          autoComplete="tel" inputMode="tel" maxLength={24}
                          aria-invalid={!!errors.phone} aria-describedby={describedBy("phone")}
                          className={fieldClass("phone")} />
                        <FieldError id="phone-error">{errors.phone}</FieldError>
                      </div>

                      <div>
                        <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
                          Message <span className="text-foreground/40">*</span>
                        </label>
                        <textarea id="message" name="message" value={formData.message}
                          onChange={handleChange} onBlur={handleBlur} rows={6}
                          maxLength={LIMITS.messageMax}
                          placeholder="Tell us about your project, goals, and timeline..."
                          aria-required="true" aria-invalid={!!errors.message}
                          aria-describedby={`message-count${errors.message ? " message-error" : ""}`}
                          className={`${fieldClass("message")} resize-none`} />
                        <div className="mt-2 flex items-start justify-between gap-4">
                          <FieldError id="message-error" className="">{errors.message}</FieldError>
                          <span
                            id="message-count"
                            className={`ml-auto shrink-0 text-xs ${
                              formData.message.trim().length > 0 && formData.message.trim().length < LIMITS.messageMin
                                ? "text-foreground/80"
                                : "text-muted-foreground"
                            }`}
                          >
                            {formData.message.trim().length} / {LIMITS.messageMax}
                          </span>
                        </div>
                      </div>

                      {error && (
                        <p className="text-sm text-foreground/80 bg-foreground/5 border border-foreground/15
                                       rounded-xl px-4 py-3">
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <span className="flex items-center justify-center gap-2">
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                              className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full"
                            />
                            Sending...
                          </span>
                        ) : (
                          <span className="flex items-center justify-center gap-2">
                            <RollText>Send Message</RollText> <Send size={18} />
                          </span>
                        )}
                      </button>

                      <p className="text-xs text-muted-foreground text-center">
                        A confirmation will be sent to your email. We only use your details to respond to
                        your enquiry. See our{" "}
                        <Link to="/privacy-policy" className="underline underline-offset-4 hover:text-foreground">
                          Privacy Policy
                        </Link>
                        .
                      </p>
                    </motion.form>
                  )}
                </AnimatePresence>
              </motion.div>

            </div>
          </div>
        </section>

        <ConnectSection />
      </main>
      <Footer />
    </div>
  );
};

export default Contact;
