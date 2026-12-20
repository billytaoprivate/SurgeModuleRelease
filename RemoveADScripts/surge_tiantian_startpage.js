const endpoint = /^https:\/\/appactive\.1234567\.com\.cn\/AppoperationApi\/OperationService\/GetAppStartImg(?:\?|$)/i;

if ($request.method !== "GET" || !endpoint.test($request.url) || $response.status !== 200) {
  $done({});
} else {
  let payload;
  try {
    payload = JSON.parse($response.body);
  } catch (error) {
    console.log("[Tiantian splash] Invalid startup response; unchanged.");
  }

  if (!payload || payload.resultCode !== 0 || !Array.isArray(payload.datas)) {
    console.log("[Tiantian splash] Unexpected startup response; unchanged.");
    $done({});
  } else if (payload.datas.length === 0) {
    $done({});
  } else {
    payload.datas = [];
    console.log("[Tiantian splash] Cleared startup image list.");
    $done({ body: JSON.stringify(payload) });
  }
}
