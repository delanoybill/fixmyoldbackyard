// The signup box only shows once MailerLite is connected (MAILERLITE_API_KEY set in Vercel),
// so no one's email is lost before then. Adding the key needs a redeploy to take effect.
export const NEWSLETTER_ON = Boolean(process.env.MAILERLITE_API_KEY);

export const CHECKLIST_URL = "/backyard-project-planning-checklist.pdf";

export const NEWSLETTER_OFFER = {
  headline: "Free: The Backyard Project Planning Checklist",
  body: "The checklists from all five Fix My Old guides in one PDF, to fill in before you call a contractor. Plus 20% off any guide or the book.",
};
