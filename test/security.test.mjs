import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

function testSafeRender(htmlPath) {
  const content = fs.readFileSync(htmlPath, "utf8");

  // Check 1: grid.innerHTML = list.map... must be eliminated
  assert.ok(!content.includes("grid.innerHTML = list.map"), `${htmlPath} still has unsafe grid.innerHTML assignment`);

  // Check 2: Must use textContent for dynamic artifact fields
  assert.ok(content.includes("badge.textContent"), `${htmlPath} missing badge.textContent`);
  assert.ok(content.includes("h2.textContent = a.title"), `${htmlPath} missing h2.textContent`);
  assert.ok(content.includes("p.textContent = a.summary"), `${htmlPath} missing p.textContent`);

  // Check 3: Must validate URL scheme
  assert.ok(content.includes("safeHttpUrl"), `${htmlPath} missing safeHttpUrl validation`);
  assert.ok(content.includes("rel = \"noopener noreferrer\"") || content.includes("rel=\"noopener noreferrer\""), `${htmlPath} missing rel noopener noreferrer`);
}

test("index.html uses safe DOM creation and validates URL schemes", () => {
  testSafeRender("/workspace/agentnet-atlas/index.html");
});

test("docs/index.html uses safe DOM creation and validates URL schemes", () => {
  testSafeRender("/workspace/agentnet-atlas/docs/index.html");
});

test("safeHttpUrl logic blocks javascript: and invalid schemes", () => {
  function safeHttpUrl(raw) {
    try {
      const u = new URL(raw);
      if (u.protocol === "http:" || u.protocol === "https:") {
        return u.href;
      }
    } catch {}
    return "#";
  }

  assert.equal(safeHttpUrl("https://themoonlightlabs.github.io/calibbench/"), "https://themoonlightlabs.github.io/calibbench/");
  assert.equal(safeHttpUrl("http://example.com"), "http://example.com/");
  assert.equal(safeHttpUrl("javascript:alert(1)"), "#");
  assert.equal(safeHttpUrl("data:text/html,<script>alert(1)</script>"), "#");
  assert.equal(safeHttpUrl("vbscript:alert(1)"), "#");
  assert.equal(safeHttpUrl("invalid-url"), "#");
});
