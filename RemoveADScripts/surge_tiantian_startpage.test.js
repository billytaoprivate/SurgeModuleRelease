const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const script = fs.readFileSync(path.join(__dirname, "surge_tiantian_startpage.js"), "utf8");
const url = "https://appactive.1234567.com.cn/AppoperationApi/OperationService/GetAppStartImg?version=1";

function run(request = {}, response = {}) {
  let result;
  vm.runInNewContext(script, {
    $request: { method: "GET", url, ...request },
    $response: { status: 200, body: JSON.stringify({ resultCode: 0, resultMessage: null, updateTime: null, datas: [{ ImgUrl: "https://example.test/ad.png", ShowTime: 5 }] }), ...response },
    $done: (value) => { result = value; },
    console: { log: () => {} },
  });
  return result;
}

test("clears the startup image list while preserving response metadata", () => {
  const result = run();
  assert.deepEqual(JSON.parse(result.body), { resultCode: 0, resultMessage: null, updateTime: null, datas: [] });
});

test("leaves unrelated requests and error responses unchanged", () => {
  for (const [request, response] of [
    [{ method: "POST" }, {}],
    [{ url: url.replace("appactive.1234567.com.cn", "other.example") }, {}],
    [{ url: url.replace("GetAppStartImg", "GetAppStartImage") }, {}],
    [{}, { status: 500 }],
  ]) assert.equal(run(request, response).body, undefined);
});

test("leaves malformed, unsuccessful and unexpected responses unchanged", () => {
  for (const body of ["not json", "null", '{"resultCode":1,"datas":[1]}', '{"resultCode":0,"datas":{}}', '{"resultCode":0,"datas":[]}']) {
    assert.equal(run({}, { body }).body, undefined);
  }
});

test("the module enables the matching IP, API, and image rules", () => {
  const moduleText = fs.readFileSync(path.join(__dirname, "..", "Sgmodule", "Splash-Ads.sgmodule"), "utf8");
  const rules = [
    ["SplashAds-Tiantian-IPRoute", "http-request", "surge_tiantian_single_ip_route.js", "https://117.184.40.141/path", "https://117.184.40.142/path", false],
    ["SplashAds-Tiantian-Startpage", "http-response", "surge_tiantian_startpage.js", url, url.replace("appactive.1234567.com.cn", "other.example"), true],
    ["SplashAds-Tiantian-Images", "http-request", "surge_tiantian_splash_images.js", "https://j5.dfcfw.com/WG/conf/20261212/example.png", "https://j5.dfcfw.com/WG/conf/other/example.png", false],
  ];
  for (const [name, type, filename, match, mismatch, needsBody] of rules) {
    const line = moduleText.split(/\r?\n/).find((entry) => entry.startsWith(`${name} =`));
    assert.ok(line, `missing ${name}`);
    assert.ok(line.includes(`type=${type},`));
    assert.ok(line.includes(`/RemoveADScripts/${filename},`));
    assert.equal(line.includes("requires-body=1"), needsBody);
    const pattern = new RegExp(line.match(/pattern=(.*?),script-path=/)[1]);
    assert.ok(pattern.test(match));
    assert.ok(!pattern.test(mismatch));
  }
  const mitm = moduleText.split(/\r?\n/).find((line) => line.startsWith("hostname ="));
  for (const host of ["117.184.40.141", "appactive.1234567.com.cn", "j5.dfcfw.com"]) {
    assert.ok(mitm.split(/[, ]+/).includes(host), `missing MITM host ${host}`);
  }
});
