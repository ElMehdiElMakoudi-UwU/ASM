import assert from "node:assert/strict";
import { test } from "node:test";
import { contactErrors } from "./contact.ts";

test("a brief needs one valid way to answer", () => {
  assert.deepEqual(contactErrors("", ""), ["phone", "email"]);
  assert.deepEqual(contactErrors("a@b.ma", ""), []);
  assert.deepEqual(contactErrors("", "06 12 34 56 78"), []);
  assert.deepEqual(contactErrors("", "+212 (0)612-345.678"), []);
  assert.deepEqual(contactErrors("", "1234"), ["phone"]);
  assert.deepEqual(contactErrors("", "appelez-moi"), ["phone"]);
  assert.deepEqual(contactErrors("a@b", "0612345678"), ["email"]);
});
