import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// Dottie HALT, Ledger Handoffs row 99: the sign-in and set-password forms
// must be safe without client code. A native form submission defaults to
// GET against the page URL, which would put the password in the URL, in
// browser history, and in server logs. These tests pin the safe path:
// every auth form POSTs natively to its API route, and each route answers
// a native POST with a 303 redirect to a fixed path.

const signInForm = readFileSync(
  "src/app/therapists/sign-in/SignInForm.tsx",
  "utf8",
);
const setPasswordForm = readFileSync(
  "src/app/therapists/set-password/SetPasswordForm.tsx",
  "utf8",
);
const passwordRoute = readFileSync(
  "src/app/therapists/api/auth/password/route.ts",
  "utf8",
);
const signInRoute = readFileSync(
  "src/app/therapists/api/auth/sign-in/route.ts",
  "utf8",
);
const setPasswordRoute = readFileSync(
  "src/app/therapists/api/auth/set-password/route.ts",
  "utf8",
);

test("every auth form declares a native POST to its API route", () => {
  assert.match(
    signInForm,
    /<form[^>]*method="post"[^>]*action="\/therapists\/api\/auth\/password"/,
  );
  assert.match(
    signInForm,
    /<form[^>]*method="post"[^>]*action="\/therapists\/api\/auth\/sign-in"/,
  );
  assert.match(
    setPasswordForm,
    /<form[^>]*method="post"[^>]*action="\/therapists\/api\/auth\/set-password"/,
  );
  for (const source of [signInForm, setPasswordForm]) {
    const forms = source.match(/<form\b[^>]*>/g) ?? [];
    assert.ok(forms.length > 0, "expected at least one form");
    for (const form of forms) {
      assert.match(form, /method="post"/, `form without POST: ${form}`);
    }
    assert.doesNotMatch(source, /method="get"/i);
  }
});

test("auth routes accept form-encoded posts and answer with 303 redirects", () => {
  for (const route of [passwordRoute, signInRoute, setPasswordRoute]) {
    assert.match(route, /application\/x-www-form-urlencoded/);
    assert.match(route, /request\.formData\(\)/);
    assert.match(route, /status: 303/);
  }
  assert.match(passwordRoute, /redirectTo\("\/therapists\/sign-in\?error=form"\)|formFail/);
  assert.match(signInRoute, /redirectTo\("\/therapists\/sign-in\?sent=1"\)/);
  assert.match(setPasswordRoute, /redirectTo\("\/therapists\/dashboard"\)/);
});

test("redirect locations never carry submitted values", () => {
  for (const route of [passwordRoute, signInRoute, setPasswordRoute]) {
    // No redirect target may be built from the submitted email or
    // password, and no error string may echo them back into a URL.
    assert.doesNotMatch(route, /Location:[^,)]*\$\{/);
    assert.doesNotMatch(route, /redirectTo\(`[^`]*\$\{/);
    assert.doesNotMatch(route, /\?error=\$\{/);
  }
});

test("set-password route checks the confirm field on the native path", () => {
  assert.match(setPasswordRoute, /form\?\.get\("confirm"\)/);
  assert.match(setPasswordRoute, /password !== confirm/);
});

test("pages surface the native-path outcomes without echoing input", () => {
  const signInPage = readFileSync("src/app/therapists/sign-in/page.tsx", "utf8");
  assert.match(signInPage, /formError=\{params\.error === "form"\}/);
  assert.match(signInPage, /linkSent=\{params\.sent === "1"\}/);
  const setPasswordPage = readFileSync(
    "src/app/therapists/set-password/page.tsx",
    "utf8",
  );
  assert.match(setPasswordPage, /formError=\{params\.error === "form"\}/);
});
