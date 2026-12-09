# Render + Supabase

Static Render frontend calls `amalfi-api` Supabase Edge Function. Render preview submissions are marked TEST and do not send mail. Production origins amalfi-dinkelsbuehl.de and www.amalfi-dinkelsbuehl.de send real requests only when AMALFI_LIVE=true is set as a Supabase Edge Function secret. Keep this disabled until final cutover. Keep Tilda and DNS unchanged until review.

Set RESEND_API_KEY in Supabase Edge Function Secrets (server only), optionally RESEND_FROM and RESTAURANT_EMAIL. Verify sender domain and production mail using E-Mail testen in the staff area. Test emails are sent only to the logged-in staff member. Add production password reset redirect URLs in Supabase Authentication. Review menu, legal notice, data processing agreements, and local video asset before switching domain. Catalog must be redeployed with menu changes.
