const endpoint = /^https:\/\/j5\.dfcfw\.com\/WG\/conf\/\d{8}\/[^/?#]+\.png(?:\?|$)/;

function header(headers, name) {
  const key = Object.keys(headers || {}).find((item) => item.toLowerCase() === name);
  return key ? headers[key] : undefined;
}

function pngSize(body) {
  if (!body || body.length < 24) return null;
  if (typeof body === "string") {
    // Some Surge versions return binary-mode HTTP client data as a byte-valued string.
    body = Array.from(body, (character) => character.charCodeAt(0));
  }
  const prefix = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52];
  if (prefix.some((byte, index) => body[index] !== byte)) return null;
  const read = (offset) => ((body[offset] << 24) | (body[offset + 1] << 16) | (body[offset + 2] << 8) | body[offset + 3]) >>> 0;
  return { width: read(16), height: read(20) };
}

if ($request.method !== "GET" || !endpoint.test($request.url) || header($request.headers, "range")) {
  $done({});
} else {
  $httpClient.get({
    url: $request.url,
    headers: { Range: "bytes=0-23", "Accept-Encoding": "identity" },
    "binary-mode": true,
    "auto-cookie": false,
    "auto-redirect": false,
    timeout: 3,
  }, (error, response, data) => {
    const range = response && header(response.headers, "content-range");
    if (error || !response || response.status !== 206 || !/^bytes 0-23\/\d+$/i.test(range || "")) {
      console.log("[Tiantian splash] PNG header probe failed; request unchanged.");
      $done({});
      return;
    }

    const size = pngSize(data);
    if (!size) {
      console.log("[Tiantian splash] Invalid PNG header; request unchanged.");
      $done({});
    } else if ((size.width === 834 && size.height === 1005) ||
               (size.width === 1668 && size.height === 2010)) {
      console.log("[Tiantian splash] Blocked an observed splash image size.");
      $done({ response: { status: 404, headers: { "Content-Type": "text/plain" }, body: "" } });
    } else {
      $done({});
    }
  });
}
