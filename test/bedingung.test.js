const { test } = require("node:test");
const assert = require("node:assert/strict");
const { trifftZu } = require("../bedingung");

test("Bedingungen", () => {
  assert.equal(trifftZu("OPEN", "OPEN"), true);
  assert.equal(trifftZu("OPEN", "CLOSED"), false);
  assert.equal(trifftZu("> 25", "26.5 °C"), true);
  assert.equal(trifftZu("> 25", "24 °C"), false);
  assert.equal(trifftZu("<= 20", "20"), true);
  assert.equal(trifftZu("!= Aus", "Kerze"), true);
  assert.equal(trifftZu("= 0", "0"), true);
  assert.equal(trifftZu("ON", "NULL"), false);
  assert.equal(trifftZu("> 5", "UNDEF"), false);
});
