import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const binPath = join(dirname(fileURLToPath(import.meta.url)), "..", "bin", "zentinel-mcp.mjs");

function rpcSession(requests) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [binPath], {
      env: { ...process.env, ZENTINEL_API_KEY: "" },
      stdio: ["pipe", "pipe", "pipe"],
    });
    const responses = [];
    let buffer = "";

    child.stdout.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (line.trim()) responses.push(JSON.parse(line));
      }
      if (responses.length >= requests.length) {
        child.kill();
        resolve(responses);
      }
    });

    child.on("error", reject);
    for (const req of requests) {
      child.stdin.write(`${JSON.stringify(req)}\n`);
    }
  });
}

test("stdio server handles initialize, tools/list, prompts/list, and unauthenticated tools/call safely", async () => {
  const replies = await rpcSession([
    { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "test", version: "1.0" } } },
    { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} },
    { jsonrpc: "2.0", id: 3, method: "prompts/list", params: {} },
    { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "whoami", arguments: {} } },
  ]);

  assert.equal(replies[0].result.serverInfo.name, "zentinel-mcp");
  assert.equal(replies[1].result.tools.length, 5);
  assert.deepEqual(
    replies[1].result.tools.map((t) => t.name),
    ["whoami", "list_findings", "get_finding", "request_retest", "get_retest"],
  );
  assert.equal(replies[2].result.prompts[0].name, "fix_open_findings");
  assert.equal(replies[3].result.isError, true);
  assert.match(replies[3].result.content[0].text, /ZENTINEL_API_KEY/);
});
