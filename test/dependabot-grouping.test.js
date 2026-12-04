import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const configUrl = new URL("../.github/dependabot.yml", import.meta.url);

test("peer-coupled MCP dependencies are isolated from the blanket minor/patch group", async () => {
  const config = await readFile(configUrl, "utf8");
  assert.match(config, /mcp-peer-coupled:[\s\S]*patterns:[\s\S]*- "agents"[\s\S]*- "@modelcontextprotocol\/server"/);
  assert.match(config, /minor-and-patch:[\s\S]*exclude-patterns:[\s\S]*- "agents"[\s\S]*- "@modelcontextprotocol\/server"/);
});
test("Wrangler stays outside the routine grouped version updates", async () => {
  const config = await readFile(configUrl, "utf8");
  const routineGroup = config.match(/^      minor-and-patch:\n(?: {8,}[^\n]*\n)*/m)?.[0];
  assert.ok(routineGroup, "routine group must exist");
  assert.match(routineGroup, /^        exclude-patterns:\n(?: {10}- [^\n]*\n)* {10}- "wrangler"$/m);
  const peerGroup = config.match(/^      mcp-peer-coupled:\n(?: {8,}[^\n]*\n)*/m)?.[0];
  assert.ok(peerGroup, "MCP peer group must exist");
  assert.doesNotMatch(peerGroup, /"wrangler"/);
});
