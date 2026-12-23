export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookie = request.headers.get("Cookie") || "";
  const saved = cookie.match(/(?:^|;\s*)decap_oauth_state=([^;]+)/)?.[1];

  if (!code || !state || !saved || state !== saved) {
    return new Response("درخواست نامعتبر", { status: 400 });
  }

  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });
  const data = await tokenRes.json();
  if (!data.access_token) {
    return new Response("دریافت توکن ناموفق بود", { status: 400 });
  }

  const payload = JSON.stringify({ token: data.access_token, provider: "github" });
  const html = `<!doctype html>
<html><body><script>
(function () {
  var origin = ${JSON.stringify(url.origin)};
  function receive(e) {
    if (e.origin !== origin) return;
    window.opener.postMessage("authorization:github:success:" + ${JSON.stringify(payload)}, e.origin);
    window.removeEventListener("message", receive, false);
    window.close();
  }
  window.addEventListener("message", receive, false);
  window.opener.postMessage("authorizing:github", "*");
})();
</script></body></html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'",
      "Set-Cookie": "decap_oauth_state=; Path=/api; Max-Age=0",
    },
  });
}
