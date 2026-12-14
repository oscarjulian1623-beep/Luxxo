const SCRIPT_URL =
  process.env.APPS_SCRIPT_URL ||
  "https://script.google.com/macros/s/AKfycbx-nxQahCNZCVFjhdgr_AT7OMb9GjtBbeoT1qjnqHc-qqcT3MhRIpnWcR6QvYHnF4j4/exec";

exports.handler = async function (event) {
  const method = event.httpMethod;
  if (method !== "GET" && method !== "POST") {
    return {
      statusCode: 405,
      headers: { Allow: "GET, POST", "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ ok: false, error: "Método no permitido" })
    };
  }

  try {
    const url = new URL(SCRIPT_URL);
    Object.keys(event.queryStringParameters || {}).forEach(function (key) {
      url.searchParams.set(key, event.queryStringParameters[key]);
    });

    const options = { method: method, redirect: "follow" };
    if (method === "POST") {
      options.headers = { "Content-Type": "application/json" };
      options.body = event.isBase64Encoded
        ? Buffer.from(event.body || "", "base64")
        : (event.body || "");
    }

    const upstream = await fetch(url.toString(), options);
    const body = await upstream.text();
    return {
      statusCode: upstream.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      },
      body: body
    };
  } catch (error) {
    console.error("Apps Script proxy error:", error);
    return {
      statusCode: 502,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      },
      body: JSON.stringify({ ok: false, error: "No se pudo contactar Apps Script." })
    };
  }
};
