// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

// Expect secrets set via: supabase secrets set STRIPE_SECRET_KEY=... STRIPE_PRICE_ID=... SITE_URL=...
const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
const STRIPE_PRICE_ID = Deno.env.get("STRIPE_PRICE_ID");
const SITE_URL = Deno.env.get("SITE_URL") || "http://localhost:3000";

if (!STRIPE_SECRET_KEY || !STRIPE_PRICE_ID) {
  console.warn("Stripe secrets not configured: STRIPE_SECRET_KEY/STRIPE_PRICE_ID");
}

serve(async (req: Request) => {
  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { "Content-Type": "application/json" } });
    }

    if (!STRIPE_SECRET_KEY || !STRIPE_PRICE_ID) {
      return new Response(JSON.stringify({ error: "Stripe not configured" }), { status: 500, headers: { "Content-Type": "application/json" } });
    }

    const successUrl = `${SITE_URL}/onboarding?paid=true&session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${SITE_URL}/`;

    const body = new URLSearchParams();
    body.append("mode", "payment");
    body.append("success_url", successUrl);
    body.append("cancel_url", cancelUrl);
    body.append("line_items[0][price]", STRIPE_PRICE_ID);
    body.append("line_items[0][quantity]", "1");

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${STRIPE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });

    const data = await stripeRes.json();
    if (!stripeRes.ok) {
      console.error("Stripe error", data);
      return new Response(JSON.stringify({ error: data.error?.message || "Stripe error" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ url: data.url }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (e: any) {
    console.error(e);
    return new Response(JSON.stringify({ error: e.message || "Internal error" }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});



