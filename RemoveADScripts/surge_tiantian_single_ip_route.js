const address = /^https:\/\/117\.184\.40\.141(?=\/|$)/;
const allowedHost = /^(?:[a-z0-9-]+\.)+(?:eastmoney\.com|1234567\.com\.cn|tiantianfunds\.com)$/i;
const headers = $request.headers || {};
const hostKey = Object.keys(headers).find((key) => key.toLowerCase() === "host");
const host = hostKey && headers[hostKey];

if (address.test($request.url) && typeof host === "string" && allowedHost.test(host)) {
  $done({ url: $request.url.replace(address, `https://${host}`) });
} else {
  $done({});
}
