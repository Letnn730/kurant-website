// Everything under kurant.ca/prive/ is private: the launch calendar and anything added there later.
// Off unless PLAN_PASSWORD is set (Pages → Settings → Variables and secrets, type Secret): until then
// every /prive/ URL answers 404, as if it did not exist. With it, the browser asks for a password
// (HTTP Basic, over HTTPS only); any user name works, only the password is checked.
// Pages never index or cache these pages, and they are not in the sitemap or linked from the site.

import { sameSecret } from "../_lib/util.js";

const PRIVATE_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Cache-Control": "no-store",
};

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain", ...PRIVATE_HEADERS } });
}

function passwordOf(request) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Basic ")) return "";
  try {
    const decoded = atob(auth.slice(6).trim());
    const colon = decoded.indexOf(":");
    return colon >= 0 ? decoded.slice(colon + 1) : "";
  } catch {
    return "";
  }
}

export async function onRequest({ request, env, next }) {
  if (!env.PLAN_PASSWORD) return notFound();
  if (!sameSecret(passwordOf(request), env.PLAN_PASSWORD)) {
    return new Response("Password required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Kurant private", charset="UTF-8"', "Content-Type": "text/plain", ...PRIVATE_HEADERS },
    });
  }
  const res = await next();
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(PRIVATE_HEADERS)) out.headers.set(k, v);
  return out;
}
