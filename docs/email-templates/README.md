# Contact form emails

The contact form (`src/pages/Contact.tsx`, sending in `src/lib/contact-send.ts`) sends two emails:

| Email | Goes to | Sent by | If it fails |
|---|---|---|---|
| New enquiry notification | team.syncode@gmail.com | EmailJS template `VITE_EMAILJS_TEMPLATE_TEAM_ID` | Falls back to Web3Forms (plain email), so the enquiry is never lost |
| "We received your message" | the visitor | EmailJS template `VITE_EMAILJS_TEMPLATE_USER_ID` | Visitor still sees success (the team already has the enquiry) |

Until `VITE_EMAILJS_TEMPLATE_TEAM_ID` is set, the team notification is sent by Web3Forms.

## Set up the branded team email

1. EmailJS → **Email Templates** → **Create New Template**.
2. **Content** → open the code editor and paste `team-notification.html`.
3. Settings on the right:
   - **Subject:** `New enquiry from {{client_name}} — SYNCODE Website`
   - **To Email:** `team.syncode@gmail.com`
   - **From Name:** `SYNCODE Website`
   - **Reply To:** `{{client_email}}` (so pressing Reply answers the client)
4. Save, and copy the new **Template ID** (looks like `template_xxxxxxx`).
5. Add it as an environment variable named `VITE_EMAILJS_TEMPLATE_TEAM_ID`:
   - **Vercel:** Project → Settings → Environment Variables (Production, Preview and Development), then redeploy.
   - **Local:** add the same line to `.env`.

## If emails stop sending

EmailJS → **Email History** shows the exact error. `Gmail_API: Invalid grant` means Google revoked access:
EmailJS → Email Services → Gmail → **Disconnect** → **Connect Account** (tick "Send email on your behalf") → **Update Service**.
