import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");

test("shared header renders a Sign in link to the therapist sign-in page", async () => {
  const navbar = await read("src/components/Navbar.tsx");

  assert.match(
    navbar,
    /<Link href="\/therapists\/sign-in" onClick=\{closeNavigation\} className=\{itemClass\}>Sign in<\/Link>/,
  );
});

test("Sign in sits with the top nav items inside primary navigation, after Crisis Help", async () => {
  const navbar = await read("src/components/Navbar.tsx");

  const navStart = navbar.indexOf('id="primary-navigation"');
  const crisis = navbar.indexOf("Crisis Help");
  const signIn = navbar.indexOf('href="/therapists/sign-in"');
  assert.ok(navStart !== -1 && crisis > navStart, "Crisis Help is inside primary navigation");
  assert.ok(signIn > crisis, "Sign in renders after Crisis Help in the shared header");
});

test("Sign in is not added to embed routes", async () => {
  const [navbar, embedPage] = await Promise.all([
    read("src/components/Navbar.tsx"),
    read("src/app/embed/audit-c/page.tsx"),
  ]);

  assert.match(navbar, /\(pathname \?\? ""\)\.startsWith\("\/embed"\)/);
  assert.match(navbar, /\{showSignIn && \([\s\S]*href="\/therapists\/sign-in"/);
  assert.doesNotMatch(embedPage, /therapists\/sign-in/);
});
