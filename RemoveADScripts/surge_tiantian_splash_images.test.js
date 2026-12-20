const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const script = fs.readFileSync(path.join(__dirname, "surge_tiantian_splash_images.js"), "utf8");
const url = "https://j5.dfcfw.com/WG/conf/20261212/example.png";

function png(width, height) {
  const data = Buffer.alloc(24);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]).copy(data);
  data.writeUInt32BE(width, 16);
  data.writeUInt32BE(height, 20);
  return data;
}

function run({ request = {}, error = null, probeResponse, data = png(834, 1005) } = {}) {
  let result;
  let calls = 0;
  vm.runInNewContext(script, {
    $request: { method: "GET", url, headers: {}, ...request },
    $httpClient: { get: (options, callback) => {
      calls++;
      assert.equal(options["binary-mode"], true);
      assert.equal(options.headers.Range, "bytes=0-23");
      callback(error, probeResponse || { status: 206, headers: { "Content-Range": "bytes 0-23/1000", ETag: '"v1"' } }, data);
    } },
    $done: (value) => { result = value; },
    console: { log: () => {} },
  });
  return { result, calls };
}

test("blocks the observed splash dimensions before the full download", () => {
  const { result, calls } = run();
  assert.equal(calls, 1);
  assert.equal(result.response.status, 404);
  assert.equal(run({ data: png(834, 1005).toString("latin1") }).result.response.status, 404);
  assert.equal(run({ data: png(1668, 2010) }).result.response.status, 404);
});

test("preserves other dimensions and invalid PNGs", () => {
  for (const data of [png(750, 200), png(144, 144), png(834, 1004), png(1668, 2009), Buffer.alloc(24), Buffer.alloc(10), png(834, 1005).toString("utf8")]) {
    assert.equal(run({ data }).result.response, undefined);
  }
});

test("does not probe unrelated or partial requests", () => {
  for (const options of [
    { request: { method: "POST" } },
    { request: { url: url.replace("j5.dfcfw.com", "other.example") } },
    { request: { url: url.replace(".png", ".webp") } },
    { request: { headers: { Range: "bytes=0-23" } } },
  ]) {
    assert.equal(run(options).calls, 0);
    assert.equal(run(options).result.response, undefined);
  }
});

test("preserves requests when the header probe fails", () => {
  for (const options of [
    { error: "timeout" },
    { probeResponse: { status: 200, headers: {} } },
    { probeResponse: { status: 206, headers: { "content-range": "bytes 1-24/1000" } } },
  ]) {
    assert.equal(run(options).result.response, undefined);
  }
});
