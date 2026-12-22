import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { fromNort } from "./alert-webhook.mjs";

const secret = "whsec_test";
const body = '{"topic":"market"}';
const now = 1_800_000_000;
const sign = (t, b = body, s = secret) => `t=${t},v1=${createHmac("sha256", s).update(`${t}.${b}`).digest("hex")}`;

test("accepts nort's signature", () => assert.equal(fromNort(secret, body, sign(now), now), true));
test("refuses a changed body, the wrong secret, an old message and no signature", () => {
  assert.equal(fromNort(secret, `${body} `, sign(now), now), false);
  assert.equal(fromNort(secret, body, sign(now, body, "other"), now), false);
  assert.equal(fromNort(secret, body, sign(now - 301), now), false);
  assert.equal(fromNort(secret, body, undefined, now), false);
});
