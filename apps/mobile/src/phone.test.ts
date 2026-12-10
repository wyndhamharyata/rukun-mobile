import assert from "node:assert/strict";
import { test } from "node:test";
import { parseLoginLink, toE164, toInternational, toLocal } from "./phone.ts";

test("given the ways people type a number, all become one +62 number", () => {
  for (const typed of ["0812 3456 7890", "081234567890", "6281234567890", "+62 812-3456-7890"])
    assert.equal(toE164(typed), "+6281234567890");

  for (const typed of ["", "0212345678", "+6591234567", "08123", "0812345678901234"])
    assert.equal(toE164(typed), undefined);
});

test("given a stored number, it reads back in local groups of four", () => {
  assert.equal(toLocal("+6281234567890"), "0812 3456 7890");
});

test("given a stored number, it reads back in international groups", () => {
  assert.equal(toInternational("+6281234567890"), "+62 812 3456 7890");
});

test("given a login link, the phone and code come from the fragment", () => {
  assert.deepEqual(parseLoginLink("https://rukun.mwyndham.dev/m#6281234567890-481902"), {
    phoneNumber: "+6281234567890",
    code: "481902",
  });
  assert.equal(parseLoginLink("https://rukun.mwyndham.dev/m"), undefined);
  assert.equal(parseLoginLink("https://rukun.mwyndham.dev/m#6281234567890-48190"), undefined);
});
