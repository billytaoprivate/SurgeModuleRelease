const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const script = fs.readFileSync(path.join(__dirname, "surge_tiantian_single_ip_route.js"), "utf8");
const url = "https://117.184.40.141/AppoperationApi/OperationService/GetAppStartImg?version=1";

function run(request) {
  let result;
  vm.runInNewContext(script, { $request: request, $done: (value) => { result = value; } });
  return result;
}

test("routes the selected IP to its first-party host", () => {
  assert.equal(
    run({ url, headers: { Host: "appactive.1234567.com.cn" } }).url,
    "https://appactive.1234567.com.cn/AppoperationApi/OperationService/GetAppStartImg?version=1"
  );
  assert.equal(
    run({ url, headers: { host: "fundts.eastmoney.com" } }).url,
    "https://fundts.eastmoney.com/AppoperationApi/OperationService/GetAppStartImg?version=1"
  );
});

test("does not reroute other IPs or unrecognized hosts", () => {
  for (const request of [
    { url: url.replace("117.184.40.141", "117.184.40.142"), headers: { Host: "appactive.1234567.com.cn" } },
    { url: url.replace("117.184.40.141", "117.184.40.141.example"), headers: { Host: "appactive.1234567.com.cn" } },
    { url, headers: { Host: "eastmoney.com.example" } },
    { url, headers: { Host: 123 } },
    { url, headers: {} },
  ]) assert.equal(run(request).url, undefined);
});
