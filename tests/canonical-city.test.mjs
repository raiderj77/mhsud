import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalizeCity } from "../src/lib/caCities.mjs";
import { normalizeProvider } from "../src/lib/therapistsCore.mjs";

test("an exact Census place name passes through unchanged", () => {
  assert.equal(canonicalizeCity("Los Angeles", "90012"), "Los Angeles");
  assert.equal(canonicalizeCity("Castroville", "95012"), "Castroville");
  assert.equal(canonicalizeCity("San Buenaventura (Ventura)", "93001"), "San Buenaventura (Ventura)");
});

test("variants resolve to the canonical Census name", () => {
  assert.equal(canonicalizeCity("Carmel By The Sea", "93921"), "Carmel-by-the-Sea");
  assert.equal(canonicalizeCity("Carmel", "93923"), "Carmel-by-the-Sea");
  assert.equal(canonicalizeCity("Mt Shasta", "96067"), "Mount Shasta");
  assert.equal(canonicalizeCity("City Of Industry", "91748"), "Industry");
  assert.equal(canonicalizeCity("29 Palms", "92277"), "Twentynine Palms");
  assert.equal(canonicalizeCity("Ventura", "93003"), "San Buenaventura (Ventura)");
  assert.equal(canonicalizeCity("Paso Robles", "93446"), "El Paso de Robles (Paso Robles)");
  assert.equal(canonicalizeCity("W Sacramento", "95605"), "West Sacramento");
  assert.equal(canonicalizeCity("; San Rafael", "94901"), "San Rafael");
});

test("neighborhood mailing names resolve to the canonical city by ZIP", () => {
  assert.equal(canonicalizeCity("Van Nuys", "91401"), "Los Angeles");
  assert.equal(canonicalizeCity("Hollywood", "90028"), "Los Angeles");
  assert.equal(canonicalizeCity("Encino", "91316"), "Los Angeles");
  assert.equal(canonicalizeCity("La Jolla", "92037"), "San Diego");
  assert.equal(canonicalizeCity("Valencia", "91355"), "Santa Clarita");
  assert.equal(canonicalizeCity("Capistrano Beach", "92624"), "Dana Point");
});

test("a place name used as a neighborhood elsewhere is disambiguated by ZIP", () => {
  assert.equal(canonicalizeCity("Brentwood", "94513"), "Brentwood");
  assert.equal(canonicalizeCity("Brentwood", "90049"), "Los Angeles");
  assert.equal(canonicalizeCity("San Carlos", "94070"), "San Carlos");
  assert.equal(canonicalizeCity("San Carlos", "92119"), "San Diego");
});

test("a stated canonical city inside its own metro is kept", () => {
  assert.equal(canonicalizeCity("Sacramento", "95828"), "Sacramento");
  assert.equal(canonicalizeCity("Torrance", "90502"), "Torrance");
  assert.equal(canonicalizeCity("Los Angeles", "90022"), "Los Angeles");
});

test("typos and fragments resolve by ZIP, never to a dropped listing", () => {
  assert.equal(canonicalizeCity("Los Angles", "90044"), "Los Angeles");
  assert.equal(canonicalizeCity("San Bernadino", "92404"), "San Bernardino");
  assert.equal(canonicalizeCity("302 Cherry Lane", "95337"), "Manteca");
});

test("PO box ZIPs without their own ZCTA use the sectional fallback", () => {
  assert.equal(canonicalizeCity("Canoga Park", "91305"), "Los Angeles");
});

test("an out-of-state record keeps its stated city rather than being dropped", () => {
  assert.equal(canonicalizeCity("Denver", "80210"), "Denver");
  assert.equal(canonicalizeCity("Pasco", "99301"), "Pasco");
});

test("normalizeProvider canonicalizes the registry city at ingest", () => {
  const row = {
    enumeration_type: "NPI-1",
    number: "1234567893",
    basic: { first_name: "Test", last_name: "Provider", credential: "LMFT" },
    addresses: [{ address_purpose: "LOCATION", city: "VAN NUYS", state: "CA", postal_code: "91401", telephone_number: "8185550100" }],
    taxonomies: [{ code: "106H00000X", license: "", state: "CA" }],
  };
  const provider = normalizeProvider(row);
  assert.equal(provider.city, "Los Angeles");
  assert.equal(provider.zip, "91401");
});
