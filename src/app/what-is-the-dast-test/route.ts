// Retired 2026-12-04 (protective audit item A-1): this explainer page was
// removed under the standing permanent exclusion for the instrument it
// covered (its rights holder denied a public license on 2026-11-27).
// The route answers 410 Gone and must not redirect to a page that names
// the instrument. Do not restore a page here.
export function GET() {
  return new Response("This page has been retired.", {
    status: 410,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
