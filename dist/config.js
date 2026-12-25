/* Cygnus Software Solutions — site configuration.
   ONLY change this file to connect the contact form.

   Option A — direct n8n webhook (simplest to set up):
     webhookUrl: "https://n8n.cygnussoftwaresolutions.com/webhook/cygnus-contact"
     Use the PRODUCTION webhook URL (/webhook/...), not the test URL
     (/webhook-test/...). Test URLs only fire while the workflow is open
     in the n8n editor in "Execute workflow" / listening mode.

   Option B — same-origin Nginx proxy (recommended if you hit CORS errors):
     1. In nginx.conf, uncomment the /api/contact/ location block and point
        proxy_pass at your n8n webhook.
     2. Set webhookUrl to "/api/contact/" below.
     The browser then posts to your own domain, so no cross-origin issue.

   While webhookUrl is empty, the form will NOT fake a success message.
   It will tell the visitor the form is not connected yet.
*/
window.CYGNUS_CONFIG = {
  webhookUrl: "https://n8n.patshomeip.freeddns.org/webhook/cygnus-lead",
  // Optional: change the button text / success message here.
  successMessage: "Thanks — your answers are in. Your one-page audit will be back within 48 hours."
};
