var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/pages-KRoyBe/functionsWorker-0.49703961119393614.mjs
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
var MODEL_DEFAULT = "claude-haiku-5-5";
function json(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json, "json");
__name2(json, "json");
function clean(s3, n) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
}
__name(clean, "clean");
__name2(clean, "clean");
async function sha(s3) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha, "sha");
__name2(sha, "sha");
function kstDay() {
  return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
}
__name(kstDay, "kstDay");
__name2(kstDay, "kstDay");
async function overLimit(db, keys) {
  const day = kstDay();
  await db.prepare("CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))").run();
  for (const [k, lim] of keys) {
    const r = await db.prepare("SELECT n FROM blog_use WHERE k = ? AND day = ?").bind(k, day).first();
    if (r && r.n >= lim) return k === "rsall" ? "busy" : "limit";
  }
  for (const [k] of keys) await db.prepare("INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1").bind(k, day).run();
  return "";
}
__name(overLimit, "overLimit");
__name2(overLimit, "overLimit");
var RULES = `\uB108\uB294 '\uC2F8\uBC14' \uC571\uC758 \uC20F\uCE20(\uC138\uB85C \uC9E7\uC740 \uC601\uC0C1) \uB098\uB808\uC774\uC158 \uC791\uAC00\uB2E4. \uBC1B\uC740 \uC815\uBCF4\uB85C 15\uCD08 \uC548\uD30E\uC5D0 \uC77D\uC744 \uB098\uB808\uC774\uC158 \uB300\uBCF8\uC744 \uC4F4\uB2E4.
- 4~5\uC904. \uD55C \uC904\uC740 \uD55C \uD638\uD761(12~22\uC790). \uC804\uCCB4 \uD569\uCCD0 70~90\uC790.
- \uCCAB \uC904\uC740 \uADC0\uB97C \uC7A1\uB294 \uD55C\uB9C8\uB514, \uAC00\uC6B4\uB370\uB294 \uBC1B\uC740 \uC815\uBCF4(\uB300\uD45C \uBA54\uB274\xB7\uD2B9\uC9D5), \uB9C8\uC9C0\uB9C9 \uC904\uC740 \uC624\uB77C\uB294 \uB9D0\uC774\uB098 \uC0C1\uD638\uB85C \uB9FA\uB294\uB2E4.
- \uBC1B\uC740 \uC815\uBCF4\uC5D0 \uC5C6\uB294 \uAC00\uACA9\xB7\uBA54\uB274\xB7\uC218\uC0C1\xB7\uC5ED\uC0AC\xB7\uC22B\uC790\uB294 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4.
- \uC190\uB2D8 \uD6C4\uAE30\uCC98\uB7FC \uC4F0\uC9C0 \uC54A\uB294\uB2E4("\uBA39\uC5B4 \uBCF4\uB2C8 \uB9DB\uC788\uC5B4\uC694" \uAC19\uC740 \uAC00\uC9DC \uC190\uB2D8 \uB9D0 \uAE08\uC9C0). \uC601\uC5C5\uC7A5\uC774 \uC9C1\uC811 \uAC74\uB124\uB294 \uB9D0\uD22C(\uC874\uB313\uB9D0, \uB530\uB73B\uD558\uACE0 \uB610\uB837\uD558\uAC8C).
- \uBCC4\uD45C\xB7\uB530\uC634\uD45C\xB7\uC774\uBAA8\uD2F0\uCF58\xB7\uD574\uC2DC\uD0DC\uADF8 \uAE08\uC9C0. \uC18C\uB9AC \uB0B4\uC5B4 \uC77D\uAE30 \uC88B\uAC8C \uC22B\uC790\uB294 \uC77D\uAE30 \uC26C\uC6B4 \uAF34\uB85C.
\uB2F5\uC740 JSON \uD558\uB098\uB9CC, \uCF54\uB4DC\uBE14\uB85D \uC5C6\uC774: {"lines":["\uCCAB \uC904","\uB458\uC9F8 \uC904","..."]}`;
async function onRequestPost({ request, env }) {
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key) return json({ error: "nokey" }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return json({ error: "bad" }, 400);
  }
  const title = clean(b.title, 30), sub = clean(b.subtitle, 60), addr = clean(b.addr, 60);
  const lines = (Array.isArray(b.lines) ? b.lines : []).slice(0, 10).map((x) => clean(x, 40)).filter(Boolean);
  const tone = clean(b.tone, 10);
  if (!title && !sub && !lines.length) return json({ error: "short" }, 400);
  if (env.DB) {
    const ip = request.headers.get("cf-connecting-ip") || "";
    const e = await overLimit(env.DB, [["rsall", +(env.REEL_SCRIPT_CAP || 1e3)], ["rsip:" + await sha(ip), 60], ["rsdev:" + clean(b.dev, 40), 30]]);
    if (e) return json({ error: e }, 429);
  }
  const info = [
    "\uC0C1\uD638\xB7\uC81C\uBAA9: " + (title || "(\uC5C6\uC74C)"),
    "\uD55C \uC904 \uC18C\uAC1C: " + (sub || "(\uC5C6\uC74C)"),
    "\uC0AC\uC9C4\uB9C8\uB2E4 \uB098\uC62C \uAE00(\uBA54\uB274\xB7\uD2B9\uC9D5): " + (lines.join(" / ") || "(\uC5C6\uC74C)"),
    "\uC8FC\uC18C: " + (addr || "(\uC5C6\uC74C)"),
    "\uBD84\uC704\uAE30: " + ({ calm: "\uCC28\uBD84\uD558\uACE0 \uB530\uB73B\uD558\uAC8C", bright: "\uBC1D\uACE0 \uACBD\uCF8C\uD558\uAC8C" }[tone] || "\uBC1D\uACE0 \uB530\uB73B\uD558\uAC8C")
  ].join("\n");
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: env.REEL_MODEL || env.VOICE_MODEL || MODEL_DEFAULT, max_tokens: 400, system: RULES, messages: [{ role: "user", content: info }] })
  });
  if (!r.ok) return json({ error: "ai", status: r.status }, 502);
  const j = await r.json();
  const txt = (j.content || []).map((c) => c.text || "").join("").trim();
  let o;
  try {
    o = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
  } catch (e) {
    return json({ error: "parse" }, 502);
  }
  const out2 = (Array.isArray(o.lines) ? o.lines : []).map((x) => clean(String(x).replace(/[*"“”#]/g, ""), 40)).filter(Boolean).slice(0, 6);
  if (!out2.length) return json({ error: "empty" }, 502);
  return json({ lines: out2 });
}
__name(onRequestPost, "onRequestPost");
__name2(onRequestPost, "onRequestPost");
var VOICES = { nara: 1, nminsang: 1, nyejin: 1, njinho: 1 };
function json2(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json2, "json2");
__name2(json2, "json");
function clean2(s3, n) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
}
__name(clean2, "clean2");
__name2(clean2, "clean");
async function sha2(s3) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha2, "sha2");
__name2(sha2, "sha");
function kstDay2() {
  return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
}
__name(kstDay2, "kstDay2");
__name2(kstDay2, "kstDay");
async function overLimit2(db, keys) {
  const day = kstDay2();
  await db.prepare("CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))").run();
  for (const [k, lim] of keys) {
    const r = await db.prepare("SELECT n FROM blog_use WHERE k = ? AND day = ?").bind(k, day).first();
    if (r && r.n >= lim) return k === "ttsall" ? "busy" : "limit";
  }
  for (const [k] of keys) await db.prepare("INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1").bind(k, day).run();
  return "";
}
__name(overLimit2, "overLimit2");
__name2(overLimit2, "overLimit");
async function onRequestGet({ env }) {
  return json2({ key: !!(env.CLOVA_ID && env.CLOVA_SECRET) });
}
__name(onRequestGet, "onRequestGet");
__name2(onRequestGet, "onRequestGet");
async function onRequestPost2({ request, env }) {
  if (!(env.CLOVA_ID && env.CLOVA_SECRET)) return json2({ error: "nokey" }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return json2({ error: "bad" }, 400);
  }
  const text = clean2(b.text, 300), speaker = VOICES[b.voice] ? b.voice : "nara";
  if (text.length < 2) return json2({ error: "short" }, 400);
  if (env.DB) {
    const ip = request.headers.get("cf-connecting-ip") || "";
    const e = await overLimit2(env.DB, [["ttsall", +(env.CLOVA_DAILY_CAP || 300)], ["ttsip:" + await sha2(ip), 40], ["ttsdev:" + clean2(b.dev, 40), 20]]);
    if (e) return json2({ error: e }, 429);
  }
  const form = new URLSearchParams({ speaker, text, format: "mp3", speed: "0", volume: "0", pitch: "0" });
  const r = await fetch(env.CLOVA_URL || "https://naveropenapi.apigw.ntruss.com/tts-premium/v1/tts", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "X-NCP-APIGW-API-KEY-ID": env.CLOVA_ID, "X-NCP-APIGW-API-KEY": env.CLOVA_SECRET },
    body: form.toString()
  });
  if (!r.ok) {
    let d = "";
    try {
      d = (await r.text()).slice(0, 200);
    } catch (e) {
    }
    return json2({ error: "tts", status: r.status, detail: d }, 502);
  }
  return new Response(r.body, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
}
__name(onRequestPost2, "onRequestPost2");
__name2(onRequestPost2, "onRequestPost");
var DAY = 864e5;
var SESSION_DAYS = 60;
var OPEN_AT = Date.UTC(2026, 10, 16, 15, 0, 0);
function isOpen(env) {
  return Date.now() >= OPEN_AT || env.AUTH_EARLY === "1";
}
__name(isOpen, "isOpen");
__name2(isOpen, "isOpen");
function json3(o, status, headers) {
  const h = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  if (headers) for (const [k, v] of headers) h.append(k, v);
  return new Response(JSON.stringify(o), { status: status || 200, headers: h });
}
__name(json3, "json3");
__name2(json3, "json");
function redirect(url2, cookies) {
  const h = new Headers({ location: url2, "cache-control": "no-store" });
  (cookies || []).forEach((c) => h.append("set-cookie", c));
  return new Response(null, { status: 302, headers: h });
}
__name(redirect, "redirect");
__name2(redirect, "redirect");
function rand(n) {
  return [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(rand, "rand");
__name2(rand, "rand");
async function sha3(s3) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3)))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(sha3, "sha3");
__name2(sha3, "sha");
function cookie(req, name) {
  const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : "";
}
__name(cookie, "cookie");
__name2(cookie, "cookie");
function setCookie(name, val, maxAge) {
  return `${name}=${encodeURIComponent(val)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
__name(setCookie, "setCookie");
__name2(setCookie, "setCookie");
function safeNext(n) {
  n = String(n || "/app/");
  return /^\/(?!\/)[\w\-./?=&%#]*$/.test(n) ? n : "/app/";
}
__name(safeNext, "safeNext");
__name2(safeNext, "safeNext");
function clean3(s3, n) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
}
__name(clean3, "clean3");
__name2(clean3, "clean");
async function encPhone(env, phone) {
  if (!phone || !env.PHONE_KEY) return null;
  const raw = Uint8Array.from(atob(env.PHONE_KEY), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(phone)));
  const all2 = new Uint8Array(12 + ct.length);
  all2.set(iv);
  all2.set(ct, 12);
  return "enc:" + btoa(String.fromCharCode(...all2));
}
__name(encPhone, "encPhone");
__name2(encPhone, "encPhone");
function cleanAlias(s3) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u001f<>"'`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 10);
}
__name(cleanAlias, "cleanAlias");
__name2(cleanAlias, "cleanAlias");
async function ensure(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, kakao_id TEXT UNIQUE NOT NULL, nick TEXT, alias TEXT, phone TEXT, marketing INTEGER DEFAULT 0, agreed_at INTEGER, created INTEGER NOT NULL, last INTEGER)").run();
  try {
    await db.prepare("ALTER TABLE users ADD COLUMN alias TEXT").run();
  } catch (e) {
  }
  await db.prepare("CREATE TABLE IF NOT EXISTS sessions (th TEXT PRIMARY KEY, uid INTEGER NOT NULL, expires INTEGER NOT NULL)").run();
  await db.prepare("DELETE FROM sessions WHERE expires < ?").bind(Date.now()).run();
}
__name(ensure, "ensure");
__name2(ensure, "ensure");
async function currentUser(request, db) {
  const t = cookie(request, "sava_sid");
  if (!t) return null;
  const s3 = await db.prepare("SELECT uid FROM sessions WHERE th = ? AND expires > ?").bind(await sha3(t), Date.now()).first();
  if (!s3) return null;
  return await db.prepare("SELECT id, nick, alias, phone, marketing, agreed_at FROM users WHERE id = ?").bind(s3.uid).first();
}
__name(currentUser, "currentUser");
__name2(currentUser, "currentUser");
function pub(u) {
  return u ? { id: u.id, nick: u.alias || u.nick || "\uC2F8\uBC14 \uCE5C\uAD6C", kakaoNick: u.nick || "", agreed: !!u.agreed_at, marketing: !!u.marketing, phone: !!u.phone } : null;
}
__name(pub, "pub");
__name2(pub, "pub");
var KAKAO_REST_DEFAULT = "8465121e9de2649dac7f2ecb7360f4d2";
async function onRequest({ request, env, params }) {
  const db = env.DB;
  if (!db) return json3({ error: "no-db" }, 503);
  await ensure(db);
  const url2 = new URL(request.url);
  const path = (params.path || []).join("/");
  const origin = url2.origin;
  const redirectUri = origin + "/api/auth/kakao/callback";
  if (path === "kakao" && request.method === "GET") {
    if (!(env.KAKAO_REST_KEY || KAKAO_REST_DEFAULT)) return redirect("/join/?err=setup");
    if (!isOpen(env)) return redirect("/join/?err=soon");
    const st = rand(16), next = safeNext(url2.searchParams.get("next"));
    const hand = /^[a-f0-9]{32,64}$/.test(url2.searchParams.get("h") || "") ? url2.searchParams.get("h") : "";
    const q = new URLSearchParams({ response_type: "code", client_id: env.KAKAO_REST_KEY || KAKAO_REST_DEFAULT, redirect_uri: redirectUri, state: st });
    if (url2.searchParams.get("scope")) q.set("scope", clean3(url2.searchParams.get("scope"), 80));
    return redirect("https://kauth.kakao.com/oauth/authorize?" + q, [setCookie("sava_st", st + "|" + next + "|" + hand, 600)]);
  }
  if (path === "kakao/callback" && request.method === "GET") {
    const [st, next, hand] = cookie(request, "sava_st").split("|");
    const clear = setCookie("sava_st", "", 0);
    if (url2.searchParams.get("error")) return redirect("/join/?err=cancel", [clear]);
    if (!st || st !== url2.searchParams.get("state")) return redirect("/join/?err=state", [clear]);
    const body4 = new URLSearchParams({ grant_type: "authorization_code", client_id: env.KAKAO_REST_KEY || KAKAO_REST_DEFAULT, redirect_uri: redirectUri, code: url2.searchParams.get("code") || "" });
    if (env.KAKAO_CLIENT_SECRET) body4.set("client_secret", env.KAKAO_CLIENT_SECRET);
    const tr = await fetch("https://kauth.kakao.com/oauth/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded;charset=utf-8" }, body: body4 });
    if (!tr.ok) return redirect("/join/?err=token", [clear]);
    const tok = await tr.json();
    const mr = await fetch("https://kapi.kakao.com/v2/user/me", { headers: { authorization: "Bearer " + tok.access_token } });
    if (!mr.ok) return redirect("/join/?err=me", [clear]);
    const me = await mr.json();
    const kid = String(me.id || "");
    if (!kid) return redirect("/join/?err=me", [clear]);
    const acc = me.kakao_account || {};
    const nick = clean3(acc.profile && acc.profile.nickname || me.properties && me.properties.nickname, 20);
    const phone = await encPhone(env, clean3(acc.phone_number, 20));
    const now = Date.now();
    await db.prepare("INSERT INTO users (kakao_id, nick, phone, created, last) VALUES (?, ?, ?, ?, ?) ON CONFLICT(kakao_id) DO UPDATE SET nick = COALESCE(NULLIF(excluded.nick, ''), users.nick), phone = COALESCE(excluded.phone, users.phone), last = excluded.last").bind(kid, nick, phone, now, now).run();
    const u = await db.prepare("SELECT id, agreed_at FROM users WHERE kakao_id = ?").bind(kid).first();
    const t = rand(32);
    await db.prepare("INSERT INTO sessions (th, uid, expires) VALUES (?, ?, ?)").bind(await sha3(t), u.id, now + SESSION_DAYS * DAY).run();
    if (hand && /^[a-f0-9]{32,64}$/.test(hand)) {
      await db.prepare("CREATE TABLE IF NOT EXISTS auth_hand (hh TEXT PRIMARY KEY, uid INTEGER NOT NULL, expires INTEGER NOT NULL)").run();
      await db.prepare("INSERT OR REPLACE INTO auth_hand (hh, uid, expires) VALUES (?, ?, ?)").bind(await sha3(hand), u.id, now + 15 * 60 * 1e3).run();
    }
    const go = safeNext(next);
    const sid = setCookie("sava_sid", t, SESSION_DAYS * 86400);
    return redirect(u.agreed_at ? go : "/join/?next=" + encodeURIComponent(go), [clear, sid]);
  }
  if (path === "claim" && request.method === "POST") {
    let b = {};
    try {
      b = await request.json();
    } catch (e) {
    }
    const h = String(b.h || "");
    if (!/^[a-f0-9]{32,64}$/.test(h)) return json3({ ok: 0 }, 400);
    await db.prepare("CREATE TABLE IF NOT EXISTS auth_hand (hh TEXT PRIMARY KEY, uid INTEGER NOT NULL, expires INTEGER NOT NULL)").run();
    const hh = await sha3(h), r = await db.prepare("SELECT uid, expires FROM auth_hand WHERE hh = ?").bind(hh).first();
    if (!r || r.expires < Date.now()) return json3({ ok: 0, wait: r ? 0 : 1 });
    await db.prepare("DELETE FROM auth_hand WHERE hh = ?").bind(hh).run();
    const t = rand(32);
    await db.prepare("INSERT INTO sessions (th, uid, expires) VALUES (?, ?, ?)").bind(await sha3(t), r.uid, Date.now() + SESSION_DAYS * DAY).run();
    return json3({ ok: 1 }, 200, [["set-cookie", setCookie("sava_sid", t, SESSION_DAYS * 86400)]]);
  }
  if (path === "code" && request.method === "POST") {
    const me = await currentUser(request, db);
    if (!me) return json3({ error: "login" }, 401);
    await db.prepare("CREATE TABLE IF NOT EXISTS auth_hand (hh TEXT PRIMARY KEY, uid INTEGER NOT NULL, expires INTEGER NOT NULL)").run();
    const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1e6, code = String(n).padStart(6, "0");
    await db.prepare("INSERT OR REPLACE INTO auth_hand (hh, uid, expires) VALUES (?, ?, ?)").bind(await sha3("code:" + code), me.id, Date.now() + 5 * 60 * 1e3).run();
    return json3({ code, minutes: 5 });
  }
  if (path === "code/use" && request.method === "POST") {
    let b = {};
    try {
      b = await request.json();
    } catch (e) {
    }
    const code = String(b.code || "").replace(/\D/g, "");
    if (code.length !== 6) return json3({ ok: 0, error: "bad" }, 400);
    await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
    const rk = "code:" + (await sha3(request.headers.get("cf-connecting-ip") || "x")).slice(0, 16), now = Date.now();
    const rr = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(rk).first();
    if (rr && rr.until > now && rr.n >= 5) return json3({ ok: 0, error: "slow" }, 429);
    if (!rr || rr.until < now) await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(rk, now + 6e5).run();
    else await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(rk).run();
    await db.prepare("CREATE TABLE IF NOT EXISTS auth_hand (hh TEXT PRIMARY KEY, uid INTEGER NOT NULL, expires INTEGER NOT NULL)").run();
    const hh = await sha3("code:" + code), r = await db.prepare("SELECT uid, expires FROM auth_hand WHERE hh = ?").bind(hh).first();
    if (!r || r.expires < now) return json3({ ok: 0, error: "wrong" });
    await db.prepare("DELETE FROM auth_hand WHERE hh = ?").bind(hh).run();
    const t = rand(32);
    await db.prepare("INSERT INTO sessions (th, uid, expires) VALUES (?, ?, ?)").bind(await sha3(t), r.uid, now + SESSION_DAYS * DAY).run();
    return json3({ ok: 1 }, 200, [["set-cookie", setCookie("sava_sid", t, SESSION_DAYS * 86400)]]);
  }
  if (path === "me") {
    const cu = await currentUser(request, db);
    return json3({ user: pub(cu), admin: !!cu && String(env.SAVA_ADMIN_UID || "").replace(/["'\s]/g, "").split(",").map((x) => x.trim()).filter(Boolean).includes(String(cu.id)), ready: !!(env.KAKAO_REST_KEY || KAKAO_REST_DEFAULT) && isOpen(env), soon: !isOpen(env) });
  }
  if (path === "agree" && request.method === "POST") {
    const u = await currentUser(request, db);
    if (!u) return json3({ error: "login" }, 401);
    let b = {};
    try {
      b = await request.json();
    } catch (e) {
    }
    if (!b.age14 || !b.privacy) return json3({ error: "need" }, 400);
    const alias = cleanAlias(b.alias) || null;
    await db.prepare("UPDATE users SET agreed_at = ?, marketing = ?, alias = COALESCE(?, alias) WHERE id = ?").bind(Date.now(), b.marketing ? 1 : 0, alias, u.id).run();
    return json3({ ok: true });
  }
  if (path === "alias" && request.method === "POST") {
    const u = await currentUser(request, db);
    if (!u) return json3({ error: "login" }, 401);
    let b = {};
    try {
      b = await request.json();
    } catch (e) {
    }
    const alias = cleanAlias(b.alias);
    if (!alias) return json3({ error: "empty" }, 400);
    await db.prepare("UPDATE users SET alias = ? WHERE id = ?").bind(alias, u.id).run();
    return json3({ ok: true, nick: alias });
  }
  if (path === "marketing" && request.method === "POST") {
    const u = await currentUser(request, db);
    if (!u) return json3({ error: "login" }, 401);
    let b = {};
    try {
      b = await request.json();
    } catch (e) {
    }
    await db.prepare("UPDATE users SET marketing = ? WHERE id = ?").bind(b.on ? 1 : 0, u.id).run();
    return json3({ ok: true });
  }
  if (path === "logout" && request.method === "POST") {
    const t = cookie(request, "sava_sid");
    if (t) await db.prepare("DELETE FROM sessions WHERE th = ?").bind(await sha3(t)).run();
    return json3({ ok: true }, 200, [["set-cookie", setCookie("sava_sid", "", 0)]]);
  }
  if (path === "delete" && request.method === "POST") {
    const u = await currentUser(request, db);
    if (!u) return json3({ error: "login" }, 401);
    const row = await db.prepare("SELECT kakao_id FROM users WHERE id = ?").bind(u.id).first();
    if (env.KAKAO_ADMIN_KEY && row) {
      try {
        await fetch("https://kapi.kakao.com/v1/user/unlink", { method: "POST", headers: { authorization: "KakaoAK " + env.KAKAO_ADMIN_KEY, "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ target_id_type: "user_id", target_id: row.kakao_id }) });
      } catch (e) {
      }
    }
    await db.prepare("DELETE FROM sessions WHERE uid = ?").bind(u.id).run();
    await db.prepare("DELETE FROM users WHERE id = ?").bind(u.id).run();
    for (const q of ["DELETE FROM blog_posts WHERE uid = ?", "UPDATE card_owner SET uid = NULL WHERE uid = ?", "UPDATE roster_meta SET uid = NULL WHERE uid = ?", "DELETE FROM ledger WHERE uid = ?", "DELETE FROM star_apps WHERE uid = ?", "DELETE FROM star_profiles WHERE uid = ?"]) {
      try {
        await db.prepare(q).bind(String(u.id)).run();
      } catch (e) {
      }
    }
    return json3({ ok: true }, 200, [["set-cookie", setCookie("sava_sid", "", 0)]]);
  }
  return json3({ error: "bad" }, 404);
}
__name(onRequest, "onRequest");
__name2(onRequest, "onRequest");
var BASE = "https://api-singapore.klingai.com";
var MAX_B64 = 7 * 1024 * 1024;
var MOTION = {
  steam: "Gentle steam and heat rising from the hot food, subtle shimmer, very slow camera push-in. Keep the food, dishes and table exactly as in the photo.",
  sizzle: "The food sizzles softly with small bubbles and a glossy sheen, light steam, slow cinematic camera move. Keep every item exactly as in the photo.",
  pour: "A slow appetizing moment: light reflections move across the food, a soft breeze of steam, slow dolly-in. Keep everything exactly as in the photo.",
  orbit: "Slow smooth camera orbit around the subject with natural parallax and soft light changes. Keep the subject exactly as in the photo.",
  push: "Slow cinematic camera push-in toward the center of the photo, natural depth and subtle light movement.",
  life: "The scene comes alive naturally: soft light flicker, gentle movement in the background, calm and warm mood, slow camera drift.",
  people: "The people already in the photo move naturally: they smile, talk quietly to each other and enjoy the moment. Natural body motion, stable faces, slow camera drift. Do not add new people."
};
var STORY = {
  rain: "Cinematic short story in this exact place: on a rainy evening a tired office worker steps in, folds an umbrella, sees the warm food and relaxes with a gentle smile. Warm light, slow camera.",
  family: "Cinematic short story in this exact place: a family of three generations sits together, the grandmother serves food to the grandchild, everyone laughs warmly. Slow camera.",
  friends: "Cinematic short story in this exact place: old friends reunite, hug and raise their glasses together in a toast, cheerful and nostalgic mood. Slow camera.",
  chef: "Cinematic short story in this exact place: the hands of a chef carefully plate the food and gently set the dish on the table, steam rising. Close, slow camera.",
  date: "Cinematic short story in this exact place: a couple sits by the table, shares food and laughs softly, a warm and romantic evening. Slow camera.",
  open: "Cinematic short story in this exact place: early morning, the owner opens the shop, turns on the lights and prepares for the day with care. Slow camera."
};
var STORY_NEG = "Nobody speaks to the camera, nobody gives a review or recommendation, no thumbs up. No text, no letters, no subtitles, no logos, no watermark. Keep the place exactly as in the photo, natural faces and hands.";
var NEG = "No text, no letters, no subtitles, no logos, no watermark, no new objects, no extra people, no distortion of faces or food.";
function json4(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json4, "json4");
__name2(json4, "json");
function same(a, b) {
  a = String(a || "");
  b = String(b || "");
  if (!a || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
__name(same, "same");
__name2(same, "same");
function kday() {
  return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
}
__name(kday, "kday");
__name2(kday, "kday");
function rand2(n) {
  return [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(rand2, "rand2");
__name2(rand2, "rand");
function b64url(bytes) {
  let s3 = "";
  bytes.forEach((b) => {
    s3 += String.fromCharCode(b);
  });
  return btoa(s3).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}
__name(b64url, "b64url");
__name2(b64url, "b64url");
async function jwt(ak, sk) {
  const enc = new TextEncoder(), now = Math.floor(Date.now() / 1e3);
  const head = b64url(enc.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const body4 = b64url(enc.encode(JSON.stringify({ iss: ak, exp: now + 1800, nbf: now - 5 })));
  const key = await crypto.subtle.importKey("raw", enc.encode(sk), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(head + "." + body4)));
  return head + "." + body4 + "." + b64url(sig);
}
__name(jwt, "jwt");
__name2(jwt, "jwt");
function mode(env) {
  return env.KLING_API_KEY ? "new" : env.KLING_ACCESS_KEY && env.KLING_SECRET_KEY ? "old" : "";
}
__name(mode, "mode");
__name2(mode, "mode");
async function auth(env) {
  return "Bearer " + (env.KLING_API_KEY || await jwt(env.KLING_ACCESS_KEY, env.KLING_SECRET_KEY));
}
__name(auth, "auth");
__name2(auth, "auth");
async function who(request, env) {
  let me = null;
  if (env.DB) {
    try {
      me = await currentUser(request, env.DB);
    } catch (e) {
    }
  }
  const key = request.headers.get("x-admin-key");
  const admin = key && env.ADMIN_KEY && same(key, env.ADMIN_KEY) || me && env.SAVA_ADMIN_UID && String(env.SAVA_ADMIN_UID || "").replace(/["'\s]/g, "").split(",").map((x) => x.trim()).filter(Boolean).includes(String(me.id));
  return { me, admin: !!admin };
}
__name(who, "who");
__name2(who, "who");
async function ensure2(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS kling_jobs (id TEXT PRIMARY KEY, uid INTEGER, day TEXT, status TEXT, vid TEXT, at INTEGER)").run();
}
__name(ensure2, "ensure2");
__name2(ensure2, "ensure");
async function left(env, u) {
  const day = kday();
  const all2 = await env.DB.prepare("SELECT COUNT(*) AS n FROM kling_jobs WHERE day = ?").bind(day).first();
  const cap = +env.KLING_DAILY || 30;
  if (all2 && all2.n >= cap) return 0;
  if (u.admin) return cap - (all2 && all2.n || 0);
  const mine = await env.DB.prepare("SELECT COUNT(*) AS n FROM kling_jobs WHERE day = ? AND uid = ?").bind(day, u.me.id).first();
  return Math.max(0, (+env.KLING_PER_DAY || 2) - (mine && mine.n || 0));
}
__name(left, "left");
__name2(left, "left");
async function onRequest2({ request, env }) {
  const url2 = new URL(request.url);
  const m = mode(env);
  if (!env.DB) return json4({ error: "\uAE30\uB85D \uC800\uC7A5\uC18C\uAC00 \uC5F0\uACB0\uB418\uC9C0 \uC54A\uC558\uC5B4\uC694" }, 503);
  await ensure2(env.DB);
  const u = await who(request, env);
  const open = env.KLING_OPEN === "1";
  const allowed = !!m && !!env.VIDEO && (u.admin || open && !!u.me);
  if (request.method === "GET" && url2.searchParams.has("check")) {
    return json4({ ok: true, ready: !!m && !!env.VIDEO, can: allowed, open, admin: u.admin, member: !!u.me, left: allowed ? await left(env, u) : 0 });
  }
  if (request.method === "GET") {
    const id2 = (url2.searchParams.get("id") || "").replace(/[^0-9a-zA-Z_-]/g, "").slice(0, 64);
    if (!id2) return json4({ error: "\uC791\uC5C5 \uBC88\uD638\uAC00 \uC5C6\uC5B4\uC694" }, 400);
    const job = await env.DB.prepare("SELECT * FROM kling_jobs WHERE id = ?").bind(id2).first();
    if (!job) return json4({ error: "\uC5C6\uB294 \uC791\uC5C5\uC774\uC5D0\uC694" }, 404);
    if (job.vid) return json4({ ok: true, status: "done", url: "/api/video/" + job.vid });
    if (job.status === "fail") return json4({ ok: true, status: "fail" });
    if (!m) return json4({ error: "\uD074\uB9C1 \uD0A4\uAC00 \uC544\uC9C1 \uC5C6\uC5B4\uC694" }, 503);
    let st = "", vurl = "", msg = "";
    try {
      const r = await fetch(m === "new" ? BASE + "/tasks?task_ids=" + encodeURIComponent(id2) : BASE + "/v1/videos/image2video/" + encodeURIComponent(id2), { headers: { authorization: await auth(env) } });
      const o = await r.json();
      if (m === "new") {
        const t = Array.isArray(o.data) ? o.data[0] : o.data;
        st = t && t.status;
        msg = t && t.message || o.message || "";
        const out2 = t && (t.outputs || []).find((x) => x.type === "video");
        vurl = out2 && out2.url;
      } else {
        const t = o.data || {};
        st = t.task_status === "succeed" ? "succeeded" : t.task_status;
        msg = t.task_status_msg || o.message || "";
        vurl = t.task_result && t.task_result.videos && t.task_result.videos[0] && t.task_result.videos[0].url;
      }
    } catch (e) {
      return json4({ ok: true, status: "wait" });
    }
    if (st === "failed") {
      await env.DB.prepare("UPDATE kling_jobs SET status = ? WHERE id = ?").bind("fail", id2).run();
      return json4({ ok: true, status: "fail", why: String(msg).slice(0, 120) });
    }
    if (st !== "succeeded" || !vurl) return json4({ ok: true, status: "wait" });
    const v = await fetch(vurl);
    if (!v.ok) return json4({ ok: true, status: "wait" });
    const key = rand2(12) + ".mp4";
    await env.VIDEO.put("v/" + key, v.body, { httpMetadata: { contentType: "video/mp4" } });
    await env.DB.prepare("UPDATE kling_jobs SET status = ?, vid = ? WHERE id = ?").bind("done", key, id2).run();
    return json4({ ok: true, status: "done", url: "/api/video/" + key });
  }
  if (request.method !== "POST") return json4({ error: "\uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uC694\uCCAD\uC774\uC5D0\uC694" }, 405);
  if (!m) return json4({ error: "\uD074\uB9C1 \uD0A4\uAC00 \uC544\uC9C1 \uB4E4\uC5B4 \uC788\uC9C0 \uC54A\uC544\uC694 (\uC900\uBE44 \uC911)" }, 503);
  if (!env.VIDEO) return json4({ error: "\uC601\uC0C1 \uC800\uC7A5\uC18C\uAC00 \uC5F0\uACB0\uB418\uC9C0 \uC54A\uC558\uC5B4\uC694" }, 503);
  if (!u.admin && !open) return json4({ error: "AI \uC6C0\uC9C1\uC774\uAE30\uB294 \uC9C0\uAE08 \uC2DC\uD5D8 \uC911\uC774\uB77C \uB300\uD45C\uB9CC \uC4F8 \uC218 \uC788\uC5B4\uC694" }, 403);
  if (!u.admin && !u.me) return json4({ error: "\uCE74\uCE74\uC624 \uB85C\uADF8\uC778 \uD6C4\uC5D0 \uC4F8 \uC218 \uC788\uC5B4\uC694" }, 401);
  if (await left(env, u) <= 0) return json4({ error: "\uC624\uB298\uC740 AI \uC6C0\uC9C1\uC774\uAE30\uB97C \uB2E4 \uC37C\uC5B4\uC694. \uB0B4\uC77C \uB2E4\uC2DC \uD574 \uC8FC\uC138\uC694" }, 429);
  if (+request.headers.get("content-length") > MAX_B64 + 4096) return json4({ error: "\uC0AC\uC9C4\uC774 \uB108\uBB34 \uCEE4\uC694" }, 413);
  let body4;
  try {
    body4 = await request.json();
  } catch (e) {
    return json4({ error: "\uC798\uBABB\uB41C \uC694\uCCAD\uC774\uC5D0\uC694" }, 400);
  }
  let img = String(body4.image || "");
  if (/^https:\/\//.test(img)) {
    img = img.slice(0, 1e3);
  } else {
    img = img.replace(/^data:image\/(jpeg|jpg|png);base64,/i, "").replace(/\s/g, "");
    if (!img || img.length > MAX_B64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(img)) return json4({ error: "JPG\xB7PNG \uC0AC\uC9C4\uB9CC \uB3FC\uC694" }, 400);
  }
  const note = String(body4.note || "").replace(/[\u0000-\u001f]/g, " ").slice(0, 200);
  const story = STORY[body4.motion];
  const prompt = story ? story + (note ? " Story: " + note + "." : "") + " " + STORY_NEG : (MOTION[body4.motion] || MOTION.push) + (note ? " Mood: " + note + "." : "") + " " + NEG;
  let id = "";
  try {
    const req = m === "new" ? { path: "/image-to-video/" + (env.KLING_MODEL || "kling-2.5-turbo"), body: { contents: [{ type: "prompt", text: prompt }, { type: "first_frame", url: img }], settings: { resolution: "720p", duration: 5 }, options: { watermark_info: { enabled: false } } } } : { path: "/v1/videos/image2video", body: { model_name: env.KLING_MODEL || "kling-v2-1", image: img, prompt, negative_prompt: "text, letters, logo, watermark, distortion", mode: "std", duration: "5" } };
    const r = await fetch(BASE + req.path, { method: "POST", headers: { "content-type": "application/json", authorization: await auth(env) }, body: JSON.stringify(req.body) });
    const o = await r.json().catch(() => ({}));
    id = o && o.data && (o.data.id || o.data.task_id);
    if (!r.ok || !id) return json4({ error: "\uD074\uB9C1\uC774 \uBC1B\uC9C0 \uC54A\uC558\uC5B4\uC694" + (o && o.message ? ": " + String(o.message).slice(0, 100) : ""), code: o && o.code }, 502);
  } catch (e) {
    return json4({ error: "\uD074\uB9C1\uC5D0 \uC5F0\uACB0\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694" }, 502);
  }
  await env.DB.prepare("INSERT INTO kling_jobs (id, uid, day, status, vid, at) VALUES (?, ?, ?, ?, NULL, ?)").bind(String(id), u.me ? u.me.id : 0, kday(), "wait", Date.now()).run();
  return json4({ ok: true, id: String(id) });
}
__name(onRequest2, "onRequest2");
__name2(onRequest2, "onRequest");
var KEEP = 180 * 24 * 3600 * 1e3;
var MAX = 300;
var PER = 40;
var BIG = 11e5;
function json5(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json5, "json5");
__name2(json5, "json");
function clean4(s3, n) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
}
__name(clean4, "clean4");
__name2(clean4, "clean");
function rnd(n) {
  return [...crypto.getRandomValues(new Uint8Array(n))].map((x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
}
__name(rnd, "rnd");
__name2(rnd, "rnd");
async function isHost(db, request, id, hk) {
  const me = await currentUser(request, db).catch(() => null);
  const get2 = /* @__PURE__ */ __name2(async (q) => {
    try {
      return await db.prepare(q).bind(id).first();
    } catch (e) {
      return null;
    }
  }, "get");
  const rm = await get2("SELECT hk, uid FROM roster_meta WHERE rid = ?");
  const am = await get2("SELECT hk, uid FROM album_meta WHERE rid = ?");
  return [rm, am].some((m) => m && (hk && m.hk === hk || me && m.uid && String(me.id) === String(m.uid)));
}
__name(isHost, "isHost");
__name2(isHost, "isHost");
async function list(db, request, id, tok, hk) {
  const r = await db.prepare("SELECT k, tok, n, c, t FROM album WHERE rid = ? ORDER BY t DESC LIMIT ?").bind(id, MAX).all();
  const owner = await isHost(db, request, id, hk);
  return { owner: owner ? 1 : void 0, max: MAX, list: (r.results || []).map((x) => ({ k: x.k, n: x.n || void 0, c: x.c || void 0, t: x.t, me: tok && x.tok === tok ? 1 : void 0 })) };
}
__name(list, "list");
__name2(list, "list");
async function sweep(db, env) {
  const old = await db.prepare("SELECT rid, k FROM album WHERE t < ? LIMIT 50").bind(Date.now() - KEEP).all();
  for (const x of old.results || []) {
    try {
      await env.VIDEO.delete("album/" + x.rid + "/" + x.k + ".jpg");
    } catch (e) {
    }
    await db.prepare("DELETE FROM album WHERE rid = ? AND k = ?").bind(x.rid, x.k).run();
  }
}
__name(sweep, "sweep");
__name2(sweep, "sweep");
async function onRequest3({ request, env, params }) {
  const db = env.DB;
  if (!db || !env.VIDEO) return json5({ error: "no-db" }, 503);
  try {
    const parts = params.id || [];
    const id = clean4(parts[0], 16);
    if (!/^[a-z0-9]{8,16}$/.test(id)) return json5({ error: "bad" }, 400);
    if (request.method === "GET" && parts[1] === "p") {
      const m = /^([a-z0-9]{12})\.jpg$/.exec(parts[2] || "");
      if (!m) return new Response("bad", { status: 400 });
      const o = await env.VIDEO.get("album/" + id + "/" + m[1] + ".jpg");
      if (!o) return new Response("not found", { status: 404 });
      return new Response(o.body, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=86400" } });
    }
    await db.prepare("CREATE TABLE IF NOT EXISTS album (rid TEXT NOT NULL, k TEXT NOT NULL, tok TEXT NOT NULL, n TEXT, c TEXT, t INTEGER NOT NULL, PRIMARY KEY (rid, k))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS album_meta (rid TEXT PRIMARY KEY, hk TEXT NOT NULL, uid TEXT, t INTEGER NOT NULL)").run();
    if (Math.random() < 0.03) await sweep(db, env);
    const url2 = new URL(request.url);
    if (request.method === "GET") return json5(await list(db, request, id, clean4(url2.searchParams.get("tok"), 24), clean4(url2.searchParams.get("hk"), 32)));
    if (request.method !== "POST") return json5({ error: "bad" }, 400);
    const txt = await request.text();
    if (txt.length > BIG + 2e3) return json5({ error: "big" }, 413);
    let b;
    try {
      b = JSON.parse(txt || "{}");
    } catch (e) {
      return json5({ error: "bad" }, 400);
    }
    const hk = clean4(b.hk, 32), tok = clean4(b.tok, 24);
    if (b.op === "claim") {
      if (!/^[a-z0-9]{16,32}$/.test(hk)) return json5({ error: "bad" }, 400);
      const m = await db.prepare("SELECT hk FROM album_meta WHERE rid = ?").bind(id).first();
      const me = await currentUser(request, db).catch(() => null);
      if (!m) await db.prepare("INSERT INTO album_meta (rid, hk, uid, t) VALUES (?, ?, ?, ?)").bind(id, hk, me ? String(me.id) : null, Date.now()).run();
      else if (m.hk !== hk) return json5({ error: "taken" }, 403);
      else if (me) await db.prepare("UPDATE album_meta SET uid = ? WHERE rid = ? AND uid IS NULL").bind(String(me.id), id).run();
      return json5(await list(db, request, id, tok, hk));
    }
    if (!/^[a-z0-9]{12,24}$/.test(tok)) return json5({ error: "bad" }, 400);
    if (b.op === "del") {
      const k = clean4(b.k, 12);
      if (!/^[a-z0-9]{12}$/.test(k)) return json5({ error: "bad" }, 400);
      const row = await db.prepare("SELECT tok FROM album WHERE rid = ? AND k = ?").bind(id, k).first();
      if (!row) return json5(await list(db, request, id, tok, hk));
      if (row.tok !== tok && !await isHost(db, request, id, hk)) return json5({ error: "host" }, 403);
      try {
        await env.VIDEO.delete("album/" + id + "/" + k + ".jpg");
      } catch (e) {
      }
      await db.prepare("DELETE FROM album WHERE rid = ? AND k = ?").bind(id, k).run();
      return json5(await list(db, request, id, tok, hk));
    }
    if (b.op === "add") {
      const img = String(b.img || "").replace(/^data:image\/jpeg;base64,/, "");
      if (!img || img.length > BIG || !/^[A-Za-z0-9+/=]+$/.test(img)) return json5({ error: "img" }, 400);
      let bin;
      try {
        bin = Uint8Array.from(atob(img), (ch) => ch.charCodeAt(0));
      } catch (e) {
        return json5({ error: "img" }, 400);
      }
      if (bin.length < 2e3 || bin[0] !== 255 || bin[1] !== 216) return json5({ error: "img" }, 400);
      const all2 = await db.prepare("SELECT COUNT(*) AS c, SUM(CASE WHEN tok = ? THEN 1 ELSE 0 END) AS m FROM album WHERE rid = ?").bind(tok, id).first();
      if (all2 && all2.c >= MAX) return json5({ error: "full" }, 409);
      if (all2 && all2.m >= PER) return json5({ error: "mine" }, 409);
      const k = rnd(12);
      await env.VIDEO.put("album/" + id + "/" + k + ".jpg", bin, { httpMetadata: { contentType: "image/jpeg" } });
      await db.prepare("INSERT INTO album (rid, k, tok, n, c, t) VALUES (?, ?, ?, ?, ?, ?)").bind(id, k, tok, clean4(b.n, 12) || null, clean4(b.c, 40) || null, Date.now()).run();
      return json5(await list(db, request, id, tok, hk));
    }
    return json5({ error: "bad" }, 400);
  } catch (e) {
    return json5({ error: "server" }, 500);
  }
}
__name(onRequest3, "onRequest3");
__name2(onRequest3, "onRequest");
var MODEL = "@cf/black-forest-labs/flux-1-schnell";
function json6(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json6, "json6");
__name2(json6, "json");
async function sha4(s3) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha4, "sha4");
__name2(sha4, "sha");
function kstDay3() {
  return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
}
__name(kstDay3, "kstDay3");
__name2(kstDay3, "kstDay");
var BAD = /\b(nude|naked|nsfw|sex|gore|blood|weapon|gun|celebrity|logo|brand|trademark|child|kid|minor)\b/i;
async function onRequest4({ request, env, params }) {
  const url2 = new URL(request.url);
  const id = String((params.id || [])[0] || "");
  if (request.method === "GET" && id) {
    const m = /^([a-f0-9]{24})\.jpg$/.exec(id);
    if (!m || !env.VIDEO) return new Response("not found", { status: 404 });
    const o = await env.VIDEO.get("img/" + m[1] + ".jpg");
    if (!o) return new Response("not found", { status: 404 });
    return new Response(o.body, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable", "content-disposition": 'inline; filename="sava-' + m[1].slice(0, 8) + '.jpg"' } });
  }
  if (request.method === "GET") return json6({ ai: !!env.AI, store: !!env.VIDEO, db: !!env.DB });
  if (request.method !== "POST") return json6({ error: "bad" }, 400);
  if (!env.AI) return json6({ error: "no-ai" }, 503);
  if (!env.VIDEO) return json6({ error: "no-store" }, 503);
  let b;
  try {
    b = JSON.parse(await request.text());
  } catch (e) {
    return json6({ error: "bad" }, 400);
  }
  let prompt = String(b.prompt || "").replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, 400);
  if (prompt.length < 4) return json6({ error: "few" }, 400);
  if (BAD.test(prompt)) return json6({ error: "bad-content" }, 422);
  if (env.DB) {
    const db = env.DB, day = kstDay3(), ip = request.headers.get("cf-connecting-ip") || "x";
    await db.prepare("CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))").run();
    const keys = [["img:all", +(env.IMG_DAILY_CAP || 600)], ["img:ip:" + await sha4(ip), 40], ["img:dev:" + String(b.dev || "").slice(0, 40), 30]];
    for (const [k, lim] of keys) {
      const r = await db.prepare("SELECT n FROM blog_use WHERE k = ? AND day = ?").bind(k, day).first();
      if (r && r.n >= lim) return json6({ error: k === "img:all" ? "busy" : "limit" }, 429);
    }
    for (const [k] of keys) await db.prepare("INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1").bind(k, day).run();
  }
  const full = prompt + ", realistic photograph, natural light, high detail, warm and inviting, no text, no letters, no watermark";
  let out2;
  try {
    out2 = await env.AI.run(MODEL, { prompt: full, steps: 6 });
  } catch (e) {
    return json6({ error: "ai", why: String(e && e.message || e).slice(0, 120) }, 502);
  }
  const b64 = out2 && out2.image;
  if (!b64) return json6({ error: "ai" }, 502);
  const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const key = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
  await env.VIDEO.put("img/" + key + ".jpg", bin, { httpMetadata: { contentType: "image/jpeg" } });
  return json6({ id: key, url: url2.origin + "/api/blogimg/" + key + ".jpg" });
}
__name(onRequest4, "onRequest4");
__name2(onRequest4, "onRequest");
function json7(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json7, "json7");
__name2(json7, "json");
async function sha5(s3) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha5, "sha5");
__name2(sha5, "sha");
var ABC = "0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
function rnd2(n) {
  const a = crypto.getRandomValues(new Uint8Array(n));
  let s3 = "";
  for (let i = 0; i < n; i++) s3 += ABC[a[i] % ABC.length];
  return s3;
}
__name(rnd2, "rnd2");
__name2(rnd2, "rnd");
async function tooMany(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany, "tooMany");
__name2(tooMany, "tooMany");
var MAX2 = 6e4;
var KEEP2 = 180 * 864e5;
var ind = /* @__PURE__ */ __name2((s3) => String(s3 || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 24), "ind");
function body(b) {
  const p = b && b.post;
  if (!p || typeof p !== "object" || !Array.isArray(p.blocks)) return null;
  const post = { title: String(p.title || "").slice(0, 120), blocks: p.blocks.slice(0, 120), tags: (Array.isArray(p.tags) ? p.tags : []).slice(0, 20), link: String(b.link || "").slice(0, 300) };
  const d = JSON.stringify({ ind: ind(b.ind), n: b.n | 0 || 0, post });
  return d.length > MAX2 ? null : d;
}
__name(body, "body");
__name2(body, "body");
async function onRequest5({ request, env, params }) {
  const db = env.DB;
  if (!db) return json7({ error: "no-db" }, 503);
  await db.prepare("CREATE TABLE IF NOT EXISTS bview (id TEXT PRIMARY KEY, hk TEXT NOT NULL, d TEXT NOT NULL, created INTEGER NOT NULL, at INTEGER NOT NULL)").run();
  const id = String((params.id || [])[0] || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 16);
  const key = String(request.headers.get("x-key") || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 40);
  const now = Date.now();
  if (request.method === "GET" && id) {
    const r = await db.prepare("SELECT d, at FROM bview WHERE id = ?").bind(id).first();
    if (!r || r.at < now - KEEP2) return json7({ error: "gone" }, 404);
    return json7(Object.assign(JSON.parse(r.d), { at: r.at }));
  }
  let b;
  try {
    b = JSON.parse(await request.text());
  } catch (e) {
    return json7({ error: "bad" }, 400);
  }
  const d = body(b);
  if (!d) return json7({ error: "bad" }, 400);
  if (request.method === "POST" && !id) {
    const ip = request.headers.get("cf-connecting-ip") || "x";
    if (await tooMany(db, "bv:" + (await sha5(ip)).slice(0, 24), 60, 3600)) return json7({ error: "limit" }, 429);
    await db.prepare("DELETE FROM bview WHERE at < ?").bind(now - KEEP2).run();
    const nid = rnd2(10), nkey = rnd2(24);
    await db.prepare("INSERT INTO bview (id, hk, d, created, at) VALUES (?, ?, ?, ?, ?)").bind(nid, await sha5(nkey), d, now, now).run();
    return json7({ id: nid, key: nkey });
  }
  if (request.method === "PUT" && id && key) {
    const r = await db.prepare("SELECT hk FROM bview WHERE id = ?").bind(id).first();
    if (!r) return json7({ error: "gone" }, 404);
    if (r.hk !== await sha5(key)) return json7({ error: "key" }, 403);
    await db.prepare("UPDATE bview SET d = ?, at = ? WHERE id = ?").bind(d, now, id).run();
    return json7({ ok: 1 });
  }
  return json7({ error: "bad" }, 400);
}
__name(onRequest5, "onRequest5");
__name2(onRequest5, "onRequest");
var BAD2 = [/카지노/, /바카라/, /슬롯\s*머신/, /온라인\s*슬롯/, /토토\s*사이트/, /먹튀/, /사설\s*토토/, /도박/, /베팅|배팅/, /급전/, /작업\s*대출/, /무직자\s*대출/, /당일\s*대출/, /신불자\s*대출/, /조건\s*만남/, /출장\s*(안마|마사지)/, /오피\s*(걸|방)/, /비아그라|시알리스/, /필로폰|대마초|마약\s*판매/, /리딩\s*방/, /(수익|원금)\s*보장/, /불법\s*(자금|환전)/, /t\.me\//i, /bit\.ly|tinyurl|han\.gl|me2\.kr|url\.kr|t\.ly\//i];
function textOf(o, out2) {
  out2 = out2 || [];
  if (typeof o === "string") out2.push(o);
  else if (Array.isArray(o)) o.forEach((x) => textOf(x, out2));
  else if (o && typeof o === "object") Object.keys(o).forEach((k) => textOf(o[k], out2));
  return out2;
}
__name(textOf, "textOf");
__name2(textOf, "textOf");
function isBad(obj) {
  const t = textOf(obj).join(" ").replace(/\s+/g, " ");
  return BAD2.some((r) => r.test(t));
}
__name(isBad, "isBad");
__name2(isBad, "isBad");
async function tooMany2(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    if (Math.random() < 0.02) await db.prepare("DELETE FROM rate WHERE until < ?").bind(now).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany2, "tooMany2");
__name2(tooMany2, "tooMany");
async function ipKey(request, tag3) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + tag3)));
  return tag3 + ":" + [...h].slice(0, 10).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(ipKey, "ipKey");
__name2(ipKey, "ipKey");
async function isBlocked(db, cid) {
  try {
    await db.prepare("CREATE TABLE IF NOT EXISTS blocked (cid TEXT PRIMARY KEY, why TEXT, at INTEGER)").run();
    return !!await db.prepare("SELECT 1 AS x FROM blocked WHERE cid = ?").bind(cid).first();
  } catch (e) {
    return false;
  }
}
__name(isBlocked, "isBlocked");
__name2(isBlocked, "isBlocked");
function json8(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": status && status !== 200 ? "no-store" : "public, max-age=300" } });
}
__name(json8, "json8");
__name2(json8, "json");
async function keyHash(k) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("sava-owner|" + k)));
  return [...h].map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(keyHash, "keyHash");
__name2(keyHash, "keyHash");
var ownerReady = false;
async function ensureOwner(db) {
  if (ownerReady) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS card_owner (id TEXT PRIMARY KEY, kh TEXT NOT NULL)").run();
  try {
    await db.prepare("ALTER TABLE card_owner ADD COLUMN uid TEXT").run();
  } catch (e) {
  }
  ownerReady = true;
}
__name(ensureOwner, "ensureOwner");
__name2(ensureOwner, "ensureOwner");
async function ownerOf(db, request, id, k, me) {
  await ensureOwner(db);
  const own = await db.prepare("SELECT kh, uid FROM card_owner WHERE id = ?").bind(id).first();
  if (!own) return { ok: false };
  if (me === void 0) me = await currentUser(request, db).catch(() => null);
  const kok = /^[a-f0-9]{24,64}$/.test(String(k || "")) && own.kh === await keyHash(String(k));
  const uok = !!(me && own.uid && String(me.id) === String(own.uid));
  if (kok && me && !own.uid) await db.prepare("UPDATE card_owner SET uid = ? WHERE id = ?").bind(String(me.id), id).run();
  return { ok: kok || uok, by: uok ? "login" : kok ? "device" : "" };
}
__name(ownerOf, "ownerOf");
__name2(ownerOf, "ownerOf");
var ABC2 = "0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
async function idOf(d) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(d)));
  let s3 = "";
  for (let i = 0; i < 9; i++) s3 += ABC2[h[i] % ABC2.length];
  return s3;
}
__name(idOf, "idOf");
__name2(idOf, "idOf");
async function onRequest6({ request, env, params }) {
  const db = env.DB;
  if (!db) return json8({ error: "no-db" }, 503);
  await db.prepare("CREATE TABLE IF NOT EXISTS cards (id TEXT PRIMARY KEY, d TEXT NOT NULL, created INTEGER NOT NULL)").run();
  const id = String((params.id || [])[0] || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 16);
  if (request.method === "GET") {
    if (!id && new URL(request.url).searchParams.get("mine")) {
      const me2 = await currentUser(request, db).catch(() => null);
      const nc = { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store" };
      if (!me2) return new Response(JSON.stringify({ login: 0, items: [] }), { headers: nc });
      await ensureOwner(db);
      const rs = await db.prepare("SELECT c.id, c.d, c.created FROM card_owner o JOIN cards c ON c.id = o.id WHERE o.uid = ? ORDER BY c.created DESC LIMIT 60").bind(String(me2.id)).all();
      const items2 = [];
      for (const r of rs.results || []) {
        try {
          let b64 = r.d.replace(/-/g, "+").replace(/_/g, "/");
          while (b64.length % 4) b64 += "=";
          const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0))));
          items2.push({ id: r.id, title: String(o.title || "").slice(0, 60), subtitle: String(o.subtitle || "").slice(0, 80), image: String(o.image || "").slice(0, 300), design: String(o.design || "").slice(0, 40), at: r.created });
        } catch (e) {
        }
      }
      return new Response(JSON.stringify({ login: 1, items: items2 }), { headers: nc });
    }
    if (!id) return json8({ error: "bad" }, 400);
    if (new URL(request.url).searchParams.get("own")) {
      const r = await ownerOf(db, request, id, request.headers.get("x-sava-k"));
      return new Response(JSON.stringify({ mine: r.ok ? 1 : 0, by: r.by || "" }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store" } });
    }
    if (await isBlocked(db, id)) return json8({ error: "blocked" }, 451);
    const row = await db.prepare("SELECT d FROM cards WHERE id = ?").bind(id).first();
    return row ? new Response(JSON.stringify({ d: row.d }), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=15" } }) : json8({ error: "gone" }, 404);
  }
  if (request.method !== "POST") return json8({ error: "bad" }, 400);
  let b;
  try {
    const t = await request.text();
    if (t.length > 4e4) return json8({ error: "big" }, 413);
    b = JSON.parse(t);
  } catch (e) {
    return json8({ error: "bad" }, 400);
  }
  const d = String(b.d || "");
  if (!d || !/^[A-Za-z0-9_-]+$/.test(d)) return json8({ error: "bad" }, 400);
  if (await tooMany2(db, await ipKey(request, "card"), 300, 86400)) return json8({ error: "slow" }, 429);
  try {
    let b64 = d.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))));
    if (isBad(o)) return json8({ error: "bad-content" }, 422);
  } catch (e) {
    return json8({ error: "bad" }, 400);
  }
  await ensureOwner(db);
  const k = /^[a-f0-9]{24,64}$/.test(String(b.k || "")) ? String(b.k) : "";
  const kh = k ? await keyHash(k) : "";
  if (b.op === "update") {
    const id2 = String(b.id || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 16);
    if (!id2) return json8({ error: "bad" }, 400);
    const ow = await ownerOf(db, request, id2, k);
    if (!ow.ok) return json8({ error: "not-owner" }, 403);
    if (await isBlocked(db, id2)) return json8({ error: "blocked" }, 451);
    if (await tooMany2(db, await ipKey(request, "cardup"), 100, 86400)) return json8({ error: "slow" }, 429);
    await db.prepare("UPDATE cards SET d = ? WHERE id = ?").bind(d, id2).run();
    return json8({ id: id2, updated: 1 });
  }
  const nid = await idOf(d);
  if (await isBlocked(db, nid)) return json8({ error: "blocked" }, 451);
  const ins = await db.prepare("INSERT OR IGNORE INTO cards (id, d, created) VALUES (?, ?, ?)").bind(nid, d, Date.now()).run();
  let owner = 0;
  const me = await currentUser(request, db).catch(() => null);
  if (kh || me) {
    if (ins.meta && ins.meta.changes) {
      await db.prepare("INSERT OR IGNORE INTO card_owner (id, kh, uid) VALUES (?, ?, ?)").bind(nid, kh || "-", me ? String(me.id) : null).run();
      owner = 1;
    } else owner = (await ownerOf(db, request, nid, k, me)).ok ? 1 : 0;
  }
  return json8({ id: nid, owner });
}
__name(onRequest6, "onRequest6");
__name2(onRequest6, "onRequest");
var RESERVED = "admin ai-studio alkkagi app b baduk bv c call chosung css demo docs emo eodiya eye fly fonts functions grow idea img join joo jopjipgetoefl js kimchi letter lucky make match mole my omok ottae pack pang pics pool privacy promo radio react reel rps savabien shoot sound star story survey terms today tools updown api hp mig what www mail help home index sava saba ssaka login logout auth site sites shop store pay order cdn static assets manifest robots sitemap favicon sw new edit 33".split(" ");
function slugOk(s3) {
  return /^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/.test(s3) && !/--/.test(s3) && RESERVED.indexOf(s3) < 0;
}
__name(slugOk, "slugOk");
__name2(slugOk, "slugOk");
var BAD3 = [/카지노/, /바카라/, /슬롯\s*머신/, /온라인\s*슬롯/, /토토\s*사이트/, /먹튀/, /사설\s*토토/, /도박/, /베팅|배팅/, /급전/, /작업\s*대출/, /무직자\s*대출/, /당일\s*대출/, /신불자\s*대출/, /조건\s*만남/, /출장\s*(안마|마사지)/, /오피\s*(걸|방)/, /비아그라|시알리스/, /필로폰|대마초|마약\s*판매/, /리딩\s*방/, /(수익|원금)\s*보장/, /불법\s*(자금|환전)/, /t\.me\//i, /bit\.ly|tinyurl|han\.gl|me2\.kr|url\.kr|t\.ly\//i];
function textOf2(o, out2) {
  out2 = out2 || [];
  if (typeof o === "string") out2.push(o);
  else if (Array.isArray(o)) o.forEach((x) => textOf2(x, out2));
  else if (o && typeof o === "object") Object.keys(o).forEach((k) => textOf2(o[k], out2));
  return out2;
}
__name(textOf2, "textOf2");
__name2(textOf2, "textOf");
function json9(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json9, "json9");
__name2(json9, "json");
async function sha6(s3) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha6, "sha6");
__name2(sha6, "sha");
var ABC3 = "0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
function rnd3(n) {
  const a = crypto.getRandomValues(new Uint8Array(n));
  let s3 = "";
  for (let i = 0; i < n; i++) s3 += ABC3[a[i] % ABC3.length];
  return s3;
}
__name(rnd3, "rnd3");
__name2(rnd3, "rnd");
async function tooMany3(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany3, "tooMany3");
__name2(tooMany3, "tooMany");
var s = /* @__PURE__ */ __name2((v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, n), "s");
function url(v) {
  let u = s(v, 400);
  if (!u) return "";
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  try {
    const x = new URL(u);
    return /^https?:$/.test(x.protocol) ? x.href : "";
  } catch (e) {
    return "";
  }
}
__name(url, "url");
__name2(url, "url");
var TEXT = {
  name: 40,
  en: 40,
  phone: 30,
  addr: 80,
  addr2: 60,
  way: 80,
  hours: 60,
  ann: 80,
  kick: 60,
  title: 80,
  sub: 160,
  tileBig: 30,
  tileSmall: 50,
  stat1n: 12,
  stat1t: 30,
  stat2n: 12,
  stat2t: 30,
  bossTitle: 40,
  bossSub: 100,
  band: 100,
  bandSub: 160,
  subjTitle: 40,
  galTitle: 40,
  galSub: 60,
  promo: 120,
  askSub: 120,
  off: 40,
  sigTitle: 30,
  menuTitle: 30,
  vt: 12,
  sigSub: 120,
  lead: 80,
  stat3n: 12,
  stat3t: 30,
  svcTitle: 30
};
var LISTS = {
  boss: [2, 8, [20, 100]],
  subj: [3, 10, [30, 80, 12]],
  teach: [3, 10, [20, 30, 100]],
  faq: [2, 10, [80, 300]],
  sig: [3, 6, [30, 60, 20]],
  menu: [3, 30, [20, 40, 20]],
  times: [2, 8, [20, 40]],
  svc: [4, 10, [20, 30, 60, 20]],
  staff: [3, 6, [20, 20, 60]],
  rv: [2, 6, [120, 20]]
};
function cleanD(b) {
  b = b || {};
  const ind3 = b.ind === "food" ? "food" : b.ind === "beauty" ? "beauty" : "academy";
  const d = { v: 1, ind: ind3, skin: ind3 === "food" ? /^f[abcde]$/.test(b.skin) ? b.skin : "fc" : ind3 === "beauty" ? /^b[abcd]$/.test(b.skin) ? b.skin : "ba" : /^[abcd]$/.test(b.skin) ? b.skin : "a" };
  for (const k in TEXT) d[k] = s(b[k], TEXT[k]);
  d.mt = /^(photo|classic|bakery|salon|member)$/.test(b.mt) ? b.mt : "";
  for (const k in LISTS) {
    const [w, max, lens] = LISTS[k];
    d[k] = (Array.isArray(b[k]) ? b[k] : []).slice(0, max).map((r) => {
      r = Array.isArray(r) ? r : [];
      const o = [];
      for (let i = 0; i < w; i++) o.push(s(r[i], lens[i]));
      return o;
    }).filter((r) => r.some((x) => x));
  }
  d.photos = (Array.isArray(b.photos) ? b.photos : []).slice(0, 6).map((p) => {
    p = p || {};
    let u = s(p.u, 300);
    if (!/^\/(img\/ex\/[a-z0-9-]+\.jpg|api\/hp\/[a-z0-9-]+\/p\/[0-9a-zA-Z]+\.jpg)$/.test(u)) u = "";
    return { u, c: s(p.c, 30) };
  });
  while (d.photos.length < 6) d.photos.push({ u: "", c: "" });
  const L = b.links || {};
  d.links = {};
  for (const k of ["home", "youtube", "blog", "insta", "cafe", "kakao"]) d.links[k] = url(L[k]);
  const P = b.pay || {};
  d.pay = { link: url(P.link), store: url(P.store), book: url(P.book), bank: s(P.bank, 80) };
  d.ex = (Array.isArray(b.ex) ? b.ex : []).slice(0, 80).map((x) => s(x, 20)).filter((x) => /^[a-zA-Z0-9.]+$/.test(x));
  return d;
}
__name(cleanD, "cleanD");
__name2(cleanD, "cleanD");
async function table(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS hp (id TEXT PRIMARY KEY, hk TEXT NOT NULL, d TEXT NOT NULL, at INTEGER NOT NULL, made INTEGER NOT NULL)").run();
}
__name(table, "table");
__name2(table, "table");
async function getSite(db, id) {
  try {
    return await db.prepare("SELECT d, at FROM hp WHERE id = ?").bind(id).first();
  } catch (e) {
    return null;
  }
}
__name(getSite, "getSite");
__name2(getSite, "getSite");
async function onRequest7({ request, env, params }) {
  const db = env.DB;
  if (!db) return json9({ error: "no-db" }, 503);
  const parts = params.id || [];
  const id = String(parts[0] || "").toLowerCase();
  if (!/^[a-z0-9-]{3,30}$/.test(id)) return json9({ error: "bad" }, 400);
  if (parts[1] === "p" && request.method === "GET") {
    const m = /^([0-9a-zA-Z]{6,30})\.jpg$/.exec(parts[2] || "");
    if (!m || !env.VIDEO) return new Response("not found", { status: 404 });
    const o = await env.VIDEO.get("hp/" + id + "/" + m[1] + ".jpg");
    if (!o) return new Response("not found", { status: 404 });
    return new Response(o.body, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
  }
  await table(db);
  const row = await db.prepare("SELECT hk, d, at FROM hp WHERE id = ?").bind(id).first();
  if (request.method === "GET") {
    if (!row) return json9({ none: 1, free: slugOk(id) });
    return json9({ ok: 1, d: JSON.parse(row.d), at: row.at });
  }
  if (request.method !== "PUT") return json9({ error: "bad" }, 400);
  const ip = request.headers.get("cf-connecting-ip") || "x";
  if (await tooMany3(db, "hp:" + (await sha6(ip)).slice(0, 24), 40, 3600)) return json9({ error: "limit" }, 429);
  let b;
  try {
    b = JSON.parse(await request.text());
  } catch (e) {
    return json9({ error: "bad" }, 400);
  }
  const key = String(request.headers.get("x-key") || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 40);
  if (!row && !slugOk(id)) return json9({ error: "taken" }, 409);
  if (row && (!key || row.hk !== await sha6(key))) return json9({ error: "key" }, 403);
  const d = cleanD(b.d);
  if (BAD3.some((r) => r.test(textOf2(d).join(" ")))) return json9({ error: "bad-words" }, 400);
  const ph = b.photos || {};
  for (const i of Object.keys(ph)) {
    const n = +i;
    if (!(n >= 0 && n < 6)) continue;
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(ph[i] || ""));
    if (!m || m[1].length > 14e5 || !env.VIDEO) continue;
    const bin = Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0));
    const k = rnd3(12);
    await env.VIDEO.put("hp/" + id + "/" + k + ".jpg", bin, { httpMetadata: { contentType: "image/jpeg" } });
    d.photos[n].u = "/api/hp/" + id + "/p/" + k + ".jpg";
  }
  if (row && env.VIDEO) {
    try {
      const keep = new Set(d.photos.map((p) => p.u));
      for (const p of JSON.parse(row.d).photos || []) if (p && p.u && p.u.indexOf("/api/hp/" + id + "/p/") === 0 && !keep.has(p.u)) await env.VIDEO.delete("hp/" + id + "/" + p.u.split("/").pop());
    } catch (e) {
    }
  }
  const now = Date.now(), ds = JSON.stringify(d);
  if (!row) {
    const nkey = key && key.length >= 20 ? key : rnd3(24);
    try {
      await db.prepare("INSERT INTO hp (id, hk, d, at, made) VALUES (?, ?, ?, ?, ?)").bind(id, await sha6(nkey), ds, now, now).run();
    } catch (e) {
      return json9({ error: "taken" }, 409);
    }
    return json9({ ok: 1, key: nkey, d });
  }
  await db.prepare("UPDATE hp SET d = ?, at = ? WHERE id = ?").bind(ds, now, id).run();
  return json9({ ok: 1, d });
}
__name(onRequest7, "onRequest7");
__name2(onRequest7, "onRequest");
var BAD22 = [/섹스|야동|19\s*금|성인\s*(용품|사이트|방송)/, /텔레\s*그램|텔레\s*@|tg\s*@/i, /(코인|주식)\s*리딩/, /대출\s*(문의|상담|가능)/, /https?:\/\/[^\s]+[\s\S]*https?:\/\//i];
function json10(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json10, "json10");
__name2(json10, "json");
async function sha7(s3) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha7, "sha7");
__name2(sha7, "sha");
var ABC4 = "0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
function rnd4(n) {
  const a = crypto.getRandomValues(new Uint8Array(n));
  let s3 = "";
  for (let i = 0; i < n; i++) s3 += ABC4[a[i] % ABC4.length];
  return s3;
}
__name(rnd4, "rnd4");
__name2(rnd4, "rnd");
async function tooMany4(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany4, "tooMany4");
__name2(tooMany4, "tooMany");
var s2 = /* @__PURE__ */ __name2((v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, n), "s");
var hdr = /* @__PURE__ */ __name2((req, k, n) => String(req.headers.get(k) || "").replace(/[^0-9A-Za-z]/g, "").slice(0, n || 40), "hdr");
var bad = /* @__PURE__ */ __name2((t) => BAD3.some((r) => r.test(t)) || BAD22.some((r) => r.test(t)), "bad");
async function tables(db) {
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS hpask (id TEXT NOT NULL, k TEXT NOT NULL, n TEXT, p TEXT, c TEXT, m TEXT, at INTEGER NOT NULL, done INTEGER DEFAULT 0, seen INTEGER DEFAULT 0, PRIMARY KEY (id, k))"),
    db.prepare("CREATE TABLE IF NOT EXISTS hpbd (id TEXT NOT NULL, k TEXT NOT NULL, nm TEXT, tx TEXT, sec INTEGER DEFAULT 0, wk TEXT, pin TEXT, rp TEXT, rat INTEGER, at INTEGER NOT NULL, up INTEGER, PRIMARY KEY (id, k))"),
    db.prepare("CREATE TABLE IF NOT EXISTS hpopt (id TEXT PRIMARY KEY, board INTEGER DEFAULT 1, lastb INTEGER DEFAULT 0)")
  ]);
}
__name(tables, "tables");
__name2(tables, "tables");
async function isOwner(db, id, key) {
  if (!key || key.length < 20) return false;
  const h = await sha7(key);
  for (const t of ["hp", "site"]) {
    try {
      const r = await db.prepare("SELECT hk FROM " + t + " WHERE id = ?").bind(id).first();
      if (r && r.hk === h) return true;
    } catch (e) {
    }
  }
  return false;
}
__name(isOwner, "isOwner");
__name2(isOwner, "isOwner");
var HAND = ["jopjipgetoefl"];
async function exists(db, id) {
  if (HAND.indexOf(id) > -1) return true;
  for (const t of ["hp", "site"]) {
    try {
      if (await db.prepare("SELECT 1 AS x FROM " + t + " WHERE id = ?").bind(id).first()) return true;
    } catch (e) {
    }
  }
  return false;
}
__name(exists, "exists");
__name2(exists, "exists");
async function opt(db, id) {
  return await db.prepare("SELECT board, lastb FROM hpopt WHERE id = ?").bind(id).first() || { board: 1, lastb: 0 };
}
__name(opt, "opt");
__name2(opt, "opt");
async function onRequest8({ request, env, params }) {
  const db = env.DB;
  if (!db) return json10({ error: "no-db" }, 503);
  const parts = params.id || [];
  const id = String(parts[0] || "").toLowerCase();
  if (!/^[a-z0-9_-]{3,40}$/.test(id)) return json10({ error: "bad" }, 400);
  const what = parts[1] || "", k = String(parts[2] || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 20), sub = parts[3] || "";
  const M = request.method;
  await tables(db);
  const key = hdr(request, "x-key"), own = await isOwner(db, id, key);
  const ipH = (await sha7(request.headers.get("cf-connecting-ip") || "x")).slice(0, 24);
  let b = {};
  if (M === "POST" || M === "PUT") {
    try {
      b = JSON.parse(await request.text() || "{}") || {};
    } catch (e) {
      return json10({ error: "bad" }, 400);
    }
  }
  const now = Date.now();
  if (what === "ask") {
    if (M === "POST" && !k) {
      if (!await exists(db, id)) return json10({ error: "none" }, 404);
      const n = s2(b.n, 30), p = s2(b.p, 30), c = s2(b.c, 60), m = s2(b.m, 1e3);
      if (!n || !/[0-9]{3,}/.test(p.replace(/[^0-9]/g, ""))) return json10({ error: "need" }, 400);
      if (bad(n + " " + c + " " + m)) return json10({ error: "bad-words" }, 400);
      if (await tooMany4(db, "hpask:" + ipH, 8, 3600)) return json10({ error: "limit" }, 429);
      const nk = rnd4(10);
      await db.prepare("INSERT INTO hpask (id, k, n, p, c, m, at) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(id, nk, n, p, c, m, now).run();
      return json10({ ok: 1 });
    }
    if (!own) return json10({ error: "key" }, 403);
    if (M === "GET") {
      const r = await db.prepare("SELECT k, n, p, c, m, at, done, seen FROM hpask WHERE id = ? ORDER BY at DESC LIMIT 300").bind(id).all();
      await db.prepare("UPDATE hpask SET seen = 1 WHERE id = ? AND seen = 0").bind(id).run();
      return json10({ ok: 1, list: r.results || [] });
    }
    if (M === "POST" && k && sub === "done") {
      await db.prepare("UPDATE hpask SET done = ? WHERE id = ? AND k = ?").bind(b.done ? 1 : 0, id, k).run();
      return json10({ ok: 1 });
    }
    if (M === "DELETE" && k) {
      await db.prepare("DELETE FROM hpask WHERE id = ? AND k = ?").bind(id, k).run();
      return json10({ ok: 1 });
    }
    return json10({ error: "bad" }, 400);
  }
  if (what === "stat") {
    if (!own) return json10({ error: "key" }, 403);
    const o = await opt(db, id);
    const a = await db.prepare("SELECT COUNT(*) AS n FROM hpask WHERE id = ? AND seen = 0").bind(id).first();
    const p = await db.prepare("SELECT COUNT(*) AS n FROM hpbd WHERE id = ? AND at > ?").bind(id, o.lastb || 0).first();
    return json10({ ok: 1, ask: a ? a.n : 0, bd: p ? p.n : 0, board: o.board ? 1 : 0 });
  }
  if (what === "seen" && M === "POST") {
    if (!own) return json10({ error: "key" }, 403);
    await db.prepare("INSERT INTO hpopt (id, board, lastb) VALUES (?, 1, ?) ON CONFLICT(id) DO UPDATE SET lastb = excluded.lastb").bind(id, now).run();
    return json10({ ok: 1 });
  }
  if (what === "opt" && M === "PUT") {
    if (!own) return json10({ error: "key" }, 403);
    const on = b.board ? 1 : 0;
    await db.prepare("INSERT INTO hpopt (id, board, lastb) VALUES (?, ?, 0) ON CONFLICT(id) DO UPDATE SET board = excluded.board").bind(id, on).run();
    return json10({ ok: 1, board: on });
  }
  if (what === "bd") {
    const o = await opt(db, id);
    const wk = hdr(request, "x-wk"), wkh = wk.length >= 20 ? await sha7(id + ":" + wk) : "";
    const pin = String(request.headers.get("x-pin") || "").replace(/[^0-9]/g, "").slice(0, 4);
    if (M === "GET" && !k) {
      if (!o.board && !own) return json10({ ok: 1, off: 1, list: [] });
      const r = await db.prepare("SELECT k, nm, tx, sec, wk, rp, rat, at, up FROM hpbd WHERE id = ? ORDER BY at DESC LIMIT 200").bind(id).all();
      const list3 = (r.results || []).map((x) => {
        const mine = !!(wkh && x.wk === wkh), see = !x.sec || mine || own;
        return { k: x.k, nm: x.nm, tx: see ? x.tx : "", sec: x.sec ? 1 : 0, mine: mine ? 1 : 0, rp: see ? x.rp || "" : x.rp ? 1 : "", rat: x.rat || 0, at: x.at, up: x.up || 0 };
      });
      return json10({ ok: 1, off: o.board ? 0 : 1, own: own ? 1 : 0, list: list3 });
    }
    if (M === "POST" && !k) {
      if (!o.board) return json10({ error: "off" }, 403);
      if (!await exists(db, id)) return json10({ error: "none" }, 404);
      const nm = s2(b.nm, 20), tx = s2(b.tx, 1e3), p4 = String(b.pin || "").replace(/[^0-9]/g, "");
      if (!nm || !tx) return json10({ error: "need" }, 400);
      if (!/^[0-9]{4}$/.test(p4)) return json10({ error: "pin" }, 400);
      if (!wkh) return json10({ error: "wk" }, 400);
      if (bad(nm + " " + tx)) return json10({ error: "bad-words" }, 400);
      if (await tooMany4(db, "hpbd:" + ipH, 6, 600) || await tooMany4(db, "hpbdd:" + ipH, 30, 86400)) return json10({ error: "limit" }, 429);
      const nk = rnd4(10);
      await db.prepare("INSERT INTO hpbd (id, k, nm, tx, sec, wk, pin, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(id, nk, nm, tx, b.sec ? 1 : 0, wkh, await sha7(id + ":" + nk + ":" + p4), now).run();
      return json10({ ok: 1, k: nk });
    }
    if (!k) return json10({ error: "bad" }, 400);
    const row = await db.prepare("SELECT wk, pin FROM hpbd WHERE id = ? AND k = ?").bind(id, k).first();
    if (!row) return json10({ error: "gone" }, 404);
    let writer = !!(wkh && row.wk === wkh);
    if (!writer && pin) {
      if (await tooMany4(db, "hppin:" + ipH, 10, 3600)) return json10({ error: "limit" }, 429);
      writer = row.pin === await sha7(id + ":" + k + ":" + pin);
      if (!writer) return json10({ error: "pin" }, 403);
    }
    if (M === "GET") {
      if (!writer && !own) return json10({ error: "writer" }, 403);
      const x = await db.prepare("SELECT k, nm, tx, sec, rp, rat, at, up FROM hpbd WHERE id = ? AND k = ?").bind(id, k).first();
      return json10({ ok: 1, post: Object.assign(x, { mine: 1 }) });
    }
    if (M === "POST" && sub === "rp") {
      if (!own) return json10({ error: "key" }, 403);
      const rp2 = s2(b.rp, 1e3);
      if (bad(rp2)) return json10({ error: "bad-words" }, 400);
      await db.prepare("UPDATE hpbd SET rp = ?, rat = ? WHERE id = ? AND k = ?").bind(rp2 || null, rp2 ? now : null, id, k).run();
      return json10({ ok: 1 });
    }
    if (M === "PUT") {
      if (!writer) return json10({ error: "writer" }, 403);
      const tx = s2(b.tx, 1e3);
      if (!tx) return json10({ error: "need" }, 400);
      if (bad(tx)) return json10({ error: "bad-words" }, 400);
      await db.prepare("UPDATE hpbd SET tx = ?, sec = ?, up = ? WHERE id = ? AND k = ?").bind(tx, b.sec ? 1 : 0, now, id, k).run();
      return json10({ ok: 1, mine: wkh && row.wk === wkh ? 1 : 0 });
    }
    if (M === "DELETE") {
      if (!writer && !own) return json10({ error: "writer" }, 403);
      await db.prepare("DELETE FROM hpbd WHERE id = ? AND k = ?").bind(id, k).run();
      return json10({ ok: 1 });
    }
  }
  return json10({ error: "bad" }, 400);
}
__name(onRequest8, "onRequest8");
__name2(onRequest8, "onRequest");
var BAD4 = [/카지노/, /바카라/, /슬롯\s*머신/, /온라인\s*슬롯/, /토토\s*사이트/, /먹튀/, /사설\s*토토/, /도박/, /베팅|배팅/, /급전/, /작업\s*대출/, /무직자\s*대출/, /당일\s*대출/, /신불자\s*대출/, /조건\s*만남/, /출장\s*(안마|마사지)/, /오피\s*(걸|방)/, /비아그라|시알리스/, /필로폰|대마초|마약\s*판매/, /리딩\s*방/, /(수익|원금)\s*보장/, /불법\s*(자금|환전)/, /t\.me\//i, /bit\.ly|tinyurl|han\.gl|me2\.kr|url\.kr|t\.ly\//i];
function textOf3(o, out2) {
  out2 = out2 || [];
  if (typeof o === "string") out2.push(o);
  else if (Array.isArray(o)) o.forEach((x) => textOf3(x, out2));
  else if (o && typeof o === "object") Object.keys(o).forEach((k) => textOf3(o[k], out2));
  return out2;
}
__name(textOf3, "textOf3");
__name2(textOf3, "textOf");
function isBad2(obj) {
  const t = textOf3(obj).join(" ").replace(/\s+/g, " ");
  return BAD4.some((r) => r.test(t));
}
__name(isBad2, "isBad2");
__name2(isBad2, "isBad");
async function tooMany5(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    if (Math.random() < 0.02) await db.prepare("DELETE FROM rate WHERE until < ?").bind(now).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany5, "tooMany5");
__name2(tooMany5, "tooMany");
async function ipKey2(request, tag3) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + tag3)));
  return tag3 + ":" + [...h].slice(0, 10).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(ipKey2, "ipKey2");
__name2(ipKey2, "ipKey");
var MAXP = 4;
var CHAT_MAX = 100;
var SKIP_AFTER = 12e4;
function json11(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json11, "json11");
__name2(json11, "json");
async function sha8(s3) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s3))))].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(sha8, "sha8");
__name2(sha8, "sha");
function rid() {
  const a = "23456789abcdefghjkmnpqrstuvwxyz";
  let s3 = "";
  const r = crypto.getRandomValues(new Uint8Array(7));
  for (const x of r) s3 += a[x % a.length];
  return s3;
}
__name(rid, "rid");
__name2(rid, "rid");
function rkey() {
  return [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(rkey, "rkey");
__name2(rkey, "rkey");
function nickOf(s3) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u001f<>"'`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 10);
}
__name(nickOf, "nickOf");
__name2(nickOf, "nickOf");
function num(v, lo, hi) {
  v = +v;
  return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo;
}
__name(num, "num");
__name2(num, "num");
var W = 1.422;
var H = 2.844;
function startBalls() {
  return [[W / 2 - 0.1524, H * 0.75], [W / 2, H * 0.75], [W / 2, H * 0.25]];
}
__name(startBalls, "startBalls");
__name2(startBalls, "startBalls");
async function ensure3(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS pool_rooms (id TEXT PRIMARY KEY, seq INTEGER NOT NULL, st TEXT NOT NULL, keys TEXT NOT NULL, updated INTEGER NOT NULL, created INTEGER NOT NULL)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS pool_chat (n INTEGER PRIMARY KEY AUTOINCREMENT, room TEXT NOT NULL, nick TEXT, t TEXT, ts INTEGER)").run();
  const now = Date.now();
  if (Math.random() < 0.1) {
    const old = await db.prepare(`SELECT id FROM pool_rooms WHERE created < ? OR (st LIKE '%"status":"over"%' AND updated < ?)`).bind(now - 864e5, now - 18e5).all();
    for (const r of old.results || []) {
      await db.prepare("DELETE FROM pool_chat WHERE room = ?").bind(r.id).run();
      await db.prepare("DELETE FROM pool_rooms WHERE id = ?").bind(r.id).run();
    }
  }
}
__name(ensure3, "ensure3");
__name2(ensure3, "ensure");
async function load(db, id) {
  const r = await db.prepare("SELECT seq, st, keys FROM pool_rooms WHERE id = ?").bind(id).first();
  if (!r) return null;
  return { seq: r.seq, st: JSON.parse(r.st), keys: JSON.parse(r.keys) };
}
__name(load, "load");
__name2(load, "load");
async function save(db, id, room, prevSeq) {
  room.st.seq = room.seq = prevSeq + 1;
  room.st.at = Date.now();
  const r = await db.prepare("UPDATE pool_rooms SET seq = ?, st = ?, keys = ?, updated = ? WHERE id = ? AND seq = ?").bind(room.seq, JSON.stringify(room.st), JSON.stringify(room.keys), Date.now(), id, prevSeq).run();
  return !r.meta || r.meta.changes !== 0;
}
__name(save, "save");
__name2(save, "save");
async function who2(room, pk) {
  if (!pk) return -1;
  const h = await sha8(pk);
  return room.keys.indexOf(h);
}
__name(who2, "who2");
__name2(who2, "who");
function active(st) {
  return st.players.map((p, i) => i).filter((i) => !st.players[i].gone);
}
__name(active, "active");
__name2(active, "active");
function nextTurn(st) {
  const n = st.players.length;
  let t = st.turn;
  for (let k = 0; k < n; k++) {
    t = (t + 1) % n;
    if (t === 0) st.inning++;
    if (!st.players[t].gone) break;
  }
  st.turn = t;
  st.ball = 1 - st.ball;
  st.run = 0;
  st.turnAt = Date.now();
}
__name(nextTurn, "nextTurn");
__name2(nextTurn, "nextTurn");
async function say(db, id, nick, t) {
  await db.prepare("INSERT INTO pool_chat (room, nick, t, ts) VALUES (?, ?, ?, ?)").bind(id, nick, t, Date.now()).run();
}
__name(say, "say");
__name2(say, "say");
async function onRequest9({ request, env, params }) {
  const db = env.DB;
  if (!db) return json11({ error: "no-db" }, 503);
  await ensure3(db);
  const id = String((params.id || [])[0] || "").replace(/[^0-9a-z]/g, "").slice(0, 12);
  const url2 = new URL(request.url);
  if (request.method === "GET") {
    if (!id) return json11({ error: "bad" }, 400);
    const room2 = await load(db, id);
    if (!room2) return json11({ error: "gone" }, 404);
    const since = +url2.searchParams.get("c") || 0;
    const ch = await db.prepare("SELECT n, nick, t, ts FROM pool_chat WHERE room = ? AND n > ? ORDER BY n DESC LIMIT 40").bind(id, since).all();
    const me2 = await who2(room2, url2.searchParams.get("pk"));
    return json11({ s: room2.st, me: me2, chat: (ch.results || []).reverse() });
  }
  if (request.method !== "POST") return json11({ error: "bad" }, 400);
  let b = {};
  try {
    const t = await request.text();
    if (t.length > 4e3) return json11({ error: "big" }, 413);
    b = JSON.parse(t);
  } catch (e) {
    return json11({ error: "bad" }, 400);
  }
  if (!id) {
    if (await tooMany5(db, await ipKey2(request, "pool"), 40, 86400)) return json11({ error: "slow" }, 429);
    if (!b.ok) return json11({ error: "consent" }, 400);
    const nick = nickOf(b.nick);
    if (!nick) return json11({ error: "nick" }, 400);
    const nid = rid(), pk = rkey();
    const st2 = { v: 1, mode: b.mode === "team" ? "team" : "solo", goal: num(b.goal | 0, 3, 50), status: "lobby", players: [{ nick, team: 0 }], turn: 0, ball: 0, inning: 1, run: 0, pts: [0], team: [0, 0], hi: [0], balls: startBalls(), seq: 0, last: null, turnAt: 0, at: Date.now() };
    await db.prepare("INSERT INTO pool_rooms (id, seq, st, keys, updated, created) VALUES (?, 0, ?, ?, ?, ?)").bind(nid, JSON.stringify(st2), JSON.stringify([await sha8(pk)]), Date.now(), Date.now()).run();
    return json11({ id: nid, pk, me: 0 });
  }
  const room = await load(db, id);
  if (!room) return json11({ error: "gone" }, 404);
  const st = room.st, prev = room.seq;
  const me = await who2(room, b.pk);
  const a = String(b.a || "");
  if (a === "join") {
    if (me >= 0) return json11({ me });
    if (st.status !== "lobby") return json11({ error: "started" }, 409);
    if (!b.ok) return json11({ error: "consent" }, 400);
    if (st.players.length >= MAXP) return json11({ error: "full" }, 409);
    const nick = nickOf(b.nick);
    if (!nick) return json11({ error: "nick" }, 400);
    const pk = rkey();
    st.players.push({ nick, team: st.players.length % 2 });
    st.pts.push(0);
    st.hi.push(0);
    room.keys.push(await sha8(pk));
    if (!await save(db, id, room, prev)) return json11({ error: "busy" }, 409);
    await say(db, id, "", nick + " \uB4E4\uC5B4\uC654\uC5B4\uC694 \u{1F3B1}");
    return json11({ pk, me: st.players.length - 1 });
  }
  if (a === "chat") {
    if (me < 0) return json11({ error: "who" }, 403);
    const t = String(b.t || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, CHAT_MAX);
    if (!t) return json11({ error: "empty" }, 400);
    if (isBad2(t)) return json11({ error: "bad-content" }, 422);
    if (await tooMany5(db, await ipKey2(request, "chat"), 20, 60)) return json11({ error: "slow" }, 429);
    await say(db, id, st.players[me].nick, t);
    return json11({ ok: true });
  }
  if (me < 0) return json11({ error: "who" }, 403);
  if (a === "start") {
    if (me !== 0 || st.status !== "lobby") return json11({ error: "bad" }, 400);
    const n = st.players.length;
    if (n < 2) return json11({ error: "few" }, 400);
    if (st.mode === "team" && n !== 4 && n !== 2) return json11({ error: "team4" }, 400);
    st.status = "play";
    st.turn = 0;
    st.ball = 0;
    st.inning = 1;
    st.run = 0;
    st.turnAt = Date.now();
    st.balls = startBalls();
    st.last = null;
    if (!await save(db, id, room, prev)) return json11({ error: "busy" }, 409);
    await say(db, id, "", "\uAC8C\uC784 \uC2DC\uC791! \uCCAB \uCC28\uB840: " + st.players[0].nick);
    return json11({ ok: true });
  }
  if (a === "shot") {
    if (st.status !== "play" || me !== st.turn) return json11({ error: "turn" }, 409);
    if ((b.seq | 0) !== prev) return json11({ error: "seq" }, 409);
    const p = b.p || {}, to = Array.isArray(b.to) ? b.to : [];
    if (to.length !== 3) return json11({ error: "bad" }, 400);
    const shot = { ax: num(p.ax, -1, 1), ay: num(p.ay, -1, 1), pow: num(p.pow, 5, 100), sx: num(p.sx, -1, 1), sy: num(p.sy, -1, 1), st: num(p.st, 0, 2) | 0 };
    const from = st.balls;
    st.balls = to.map((q) => [num(q[0], 0, W), num(q[1], 0, H)]);
    const ok = !!b.ok;
    st.last = { by: me, ball: st.ball, from, p: shot, ok, why: String(b.why || "").slice(0, 40) };
    if (ok) {
      st.run++;
      st.pts[me]++;
      st.hi[me] = Math.max(st.hi[me], st.run);
      const total = st.mode === "team" ? st.team[st.players[me].team] += 1 : st.pts[me];
      if (total >= st.goal) {
        st.status = "over";
        st.winner = st.mode === "team" ? "team" + st.players[me].team : me;
      }
      st.turnAt = Date.now();
    } else nextTurn(st);
    if (!await save(db, id, room, prev)) return json11({ error: "busy" }, 409);
    return json11({ ok: true, seq: room.seq });
  }
  if (a === "skip") {
    if (st.status !== "play" || Date.now() - st.turnAt < SKIP_AFTER) return json11({ error: "wait" }, 409);
    const was = st.players[st.turn].nick;
    st.last = null;
    nextTurn(st);
    if (!await save(db, id, room, prev)) return json11({ error: "busy" }, 409);
    await say(db, id, "", was + " \uCC28\uB840\uB97C \uB118\uACBC\uC5B4\uC694");
    return json11({ ok: true });
  }
  if (a === "leave") {
    if (st.status === "lobby") {
      if (me === 0) {
        await db.prepare("DELETE FROM pool_chat WHERE room = ?").bind(id).run();
        await db.prepare("DELETE FROM pool_rooms WHERE id = ?").bind(id).run();
        return json11({ ok: true, closed: true });
      }
      const nick = st.players[me].nick;
      st.players.splice(me, 1);
      st.pts.splice(me, 1);
      st.hi.splice(me, 1);
      room.keys.splice(me, 1);
      st.players.forEach((p, i) => {
        p.team = i % 2;
      });
      if (!await save(db, id, room, prev)) return json11({ error: "busy" }, 409);
      await say(db, id, "", nick + " \uB098\uAC14\uC5B4\uC694");
      return json11({ ok: true });
    }
    st.players[me].gone = 1;
    if (active(st).length < 2 && st.status === "play") {
      st.status = "over";
      st.winner = active(st)[0];
    } else if (st.turn === me && st.status === "play") nextTurn(st);
    if (!await save(db, id, room, prev)) return json11({ error: "busy" }, 409);
    await say(db, id, "", st.players[me].nick + " \uB098\uAC14\uC5B4\uC694");
    return json11({ ok: true });
  }
  if (a === "again") {
    if (st.status !== "over" || me !== 0) return json11({ error: "bad" }, 400);
    st.status = "lobby";
    st.pts = st.players.map(() => 0);
    st.hi = st.players.map(() => 0);
    st.team = [0, 0];
    st.winner = void 0;
    st.last = null;
    st.balls = startBalls();
    if (!await save(db, id, room, prev)) return json11({ error: "busy" }, 409);
    return json11({ ok: true });
  }
  return json11({ error: "bad" }, 400);
}
__name(onRequest9, "onRequest9");
__name2(onRequest9, "onRequest");
var DAY2 = 24 * 3600 * 1e3;
var MAX3 = 12;
var OPEN_KEEP = 10 * 60 * 1e3;
function seed() {
  return crypto.getRandomValues(new Uint32Array(1))[0];
}
__name(seed, "seed");
__name2(seed, "seed");
function rowsOf(n) {
  return Math.max(10, n * 2 + 2);
}
__name(rowsOf, "rowsOf");
__name2(rowsOf, "rowsOf");
function pub2(info) {
  const o = Object.assign({}, info);
  if (o.d) {
    o.d = Object.assign({}, o.d);
    if (!o.d.open) delete o.d.sg;
  }
  return o;
}
__name(pub2, "pub2");
__name2(pub2, "pub");
function json12(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json12, "json12");
__name2(json12, "json");
function rid2(n) {
  const a = "abcdefghjkmnpqrstuvwxyz23456789";
  const b = crypto.getRandomValues(new Uint8Array(n));
  let s3 = "";
  for (const x of b) s3 += a[x % a.length];
  return s3;
}
__name(rid2, "rid2");
__name2(rid2, "rid");
function clean5(s3, n) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
}
__name(clean5, "clean5");
__name2(clean5, "clean");
async function body2(request) {
  const t = await request.text();
  if (t.length > 2e3) throw new Error("big");
  return t ? JSON.parse(t) : {};
}
__name(body2, "body2");
__name2(body2, "body");
async function onRequest10({ request, env, params }) {
  const db = env.DB;
  if (!db) return json12({ error: "no-db" }, 503);
  try {
    await db.prepare("CREATE TABLE IF NOT EXISTS rooms (id TEXT PRIMARY KEY, hk TEXT NOT NULL, info TEXT NOT NULL, names TEXT NOT NULL, created INTEGER NOT NULL)").run();
    await db.prepare("DELETE FROM rooms WHERE created < ?").bind(Date.now() - DAY2).run();
    const id = clean5((params.id || [])[0], 12);
    if (!id) {
      if (request.method !== "POST") return json12({ error: "bad" }, 400);
      const b2 = await body2(request);
      const i = b2.info || {};
      const info2 = { k: clean5(i.k, 16) || "\u{1F642} \uADF8\uB0E5 \uB180\uC790", w: clean5(i.w, 24), t: clean5(i.t, 12), g: i.g === "wheel" ? "wheel" : "ladder", p: Math.max(1, Math.min(11, i.p | 0 || 1)) };
      const names2 = [];
      (Array.isArray(b2.names) ? b2.names : []).forEach(function(n) {
        n = clean5(n, 8);
        if (n && names2.indexOf(n) < 0 && names2.length < MAX3) names2.push(n);
      });
      const nid = rid2(8), hk = rid2(16);
      await db.prepare("INSERT INTO rooms (id, hk, info, names, created) VALUES (?, ?, ?, ?, ?)").bind(nid, hk, JSON.stringify(info2), JSON.stringify(names2), Date.now()).run();
      return json12({ id: nid, hk });
    }
    const row = await db.prepare("SELECT * FROM rooms WHERE id = ?").bind(id).first();
    if (!row) return json12({ error: "gone" }, 404);
    const info = JSON.parse(row.info), names = JSON.parse(row.names);
    if (info.d && info.d.open && Date.now() - info.d.open > OPEN_KEEP) {
      await db.prepare("DELETE FROM rooms WHERE id = ?").bind(id).run();
      return json12({ error: "gone" }, 404);
    }
    const save2 = /* @__PURE__ */ __name2(() => db.prepare("UPDATE rooms SET info = ? WHERE id = ?").bind(JSON.stringify(info), id).run(), "save");
    if (request.method === "GET") return json12({ info: pub2(info), names });
    if (request.method !== "POST") return json12({ error: "bad" }, 400);
    const b = await body2(request);
    if (info.d && (b.a === "join" || b.a === "leave")) return json12({ info: pub2(info), names });
    if (b.a === "join") {
      const n = clean5(b.name, 8);
      if (!n) return json12({ error: "name" }, 400);
      if (names.indexOf(n) < 0) {
        if (names.length >= MAX3) return json12({ error: "full", names }, 409);
        names.push(n);
        await db.prepare("UPDATE rooms SET names = ? WHERE id = ?").bind(JSON.stringify(names), id).run();
      }
      return json12({ info, names });
    }
    if (b.a === "leave") {
      const n = clean5(b.name, 8), k = names.indexOf(n);
      if (k >= 0) {
        names.splice(k, 1);
        await db.prepare("UPDATE rooms SET names = ? WHERE id = ?").bind(JSON.stringify(names), id).run();
      }
      return json12({ info, names });
    }
    if (b.a === "go" && info.g === "ladder") {
      if (b.hk !== row.hk) return json12({ error: "host" }, 403);
      if (names.length < 2) return json12({ error: "few" }, 400);
      if (!info.d) {
        info.d = { s: seed(), sg: seed(), x: [] };
        await save2();
      }
      return json12({ info: pub2(info), names });
    }
    if (b.a === "line") {
      const d = info.d;
      if (!d || d.open) return json12({ error: "state", info: pub2(info), names }, 409);
      const who3 = names.indexOf(clean5(b.name, 8));
      if (who3 < 0) return json12({ error: "who" }, 403);
      const n = names.length, R2 = rowsOf(n) * 2, r = b.r | 0, g = b.g | 0;
      if (r < 1 || r >= R2 || r % 2 !== 1 || g < 0 || g > n - 2) return json12({ error: "bad" }, 400);
      if (d.x.filter(function(q) {
        return q[2] === who3;
      }).length >= 2) return json12({ error: "max", info: pub2(info), names }, 409);
      if (d.x.length >= 30) return json12({ error: "max", info: pub2(info), names }, 409);
      if (d.x.some(function(q) {
        return q[0] === r && Math.abs(q[1] - g) <= 1;
      })) return json12({ error: "near", info: pub2(info), names }, 409);
      d.x.push([r, g, who3]);
      await save2();
      return json12({ info: pub2(info), names });
    }
    if (b.a === "open") {
      if (b.hk !== row.hk) return json12({ error: "host" }, 403);
      if (!info.d) return json12({ error: "state" }, 409);
      if (!info.d.open) {
        info.d.open = Date.now();
        await save2();
      }
      return json12({ info: pub2(info), names });
    }
    if (b.a === "go") {
      if (b.hk !== row.hk) return json12({ error: "host" }, 403);
      await db.prepare("DELETE FROM rooms WHERE id = ?").bind(id).run();
      return json12({ info, names });
    }
    if (b.a === "drop") {
      if (b.hk !== row.hk) return json12({ error: "host" }, 403);
      await db.prepare("DELETE FROM rooms WHERE id = ?").bind(id).run();
      return json12({ ok: true });
    }
    return json12({ error: "bad" }, 400);
  } catch (e) {
    return json12({ error: "server" }, 500);
  }
}
__name(onRequest10, "onRequest10");
__name2(onRequest10, "onRequest");
var KEEP3 = 120 * 24 * 3600 * 1e3;
var MAX4 = 400;
function json13(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json13, "json13");
__name2(json13, "json");
function clean6(s3, n) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
}
__name(clean6, "clean6");
__name2(clean6, "clean");
async function body3(request) {
  const t = await request.text();
  if (t.length > 3e3) throw new Error("big");
  return t ? JSON.parse(t) : {};
}
__name(body3, "body3");
__name2(body3, "body");
async function isHost2(db, request, id, hk) {
  const meta3 = await db.prepare("SELECT hk, uid, pub, cap, dl FROM roster_meta WHERE rid = ?").bind(id).first();
  if (!meta3) return { meta: null, host: false, pub: 0 };
  const me = await currentUser(request, db).catch(() => null);
  const byKey = !!hk && meta3.hk === hk, byLogin = !!(me && meta3.uid && String(me.id) === String(meta3.uid));
  if (byKey && me && !meta3.uid) await db.prepare("UPDATE roster_meta SET uid = ? WHERE rid = ?").bind(String(me.id), id).run();
  return { meta: meta3, host: byKey || byLogin, pub: meta3.pub | 0 };
}
__name(isHost2, "isHost2");
__name2(isHost2, "isHost");
async function list2(db, request, id, tok, hk) {
  const r = await db.prepare("SELECT tok, n, ph, g, s, p, t, a, w, d, adr, em, rc FROM roster WHERE rid = ? ORDER BY t ASC LIMIT ?").bind(id, MAX4).all();
  const all2 = (r.results || []).map(function(x) {
    return { n: x.n, ph: x.ph || void 0, g: x.g, s: x.s, p: x.a === "n" || x.a === "m" ? 0 : x.p, t: x.t, a: x.a === "n" || x.a === "m" ? x.a : "y", w: x.w || void 0, d: x.d | 0 || void 0, adr: x.adr || void 0, em: x.em || void 0, rc: x.rc || void 0, me: tok && x.tok === tok ? 1 : void 0 };
  });
  const yes = all2.filter((x) => x.a === "y");
  const stat = { count: yes.length, people: yes.reduce(function(a, x) {
    return a + 1 + (x.p || 0);
  }, 0), no: all2.filter((x) => x.a === "n").length, maybe: all2.filter((x) => x.a === "m").length };
  const h = await isHost2(db, request, id, hk);
  if (h.meta) {
    if (h.meta.cap) stat.cap = h.meta.cap;
    if (h.meta.dl) {
      stat.dl = h.meta.dl;
      if (Date.now() > h.meta.dl) stat.closed = 1;
    }
  }
  if (h.host) return Object.assign({ pub: h.pub, owner: 1, list: all2.map(function(x, i) {
    return Object.assign({ k: r.results[i].tok }, x);
  }) }, stat);
  const mine = all2.filter(function(x) {
    return x.me;
  });
  if (!h.meta) return Object.assign({ fresh: 1, list: mine }, stat);
  if (h.pub === 2) return Object.assign({ pub: 2, list: all2.map(function(x) {
    return { n: x.n, g: x.g, s: x.s, p: x.p, t: x.t, a: x.a, w: x.w, me: x.me, d: x.me ? x.d : void 0 };
  }) }, stat);
  if (h.pub === 1) return Object.assign({ pub: 1, list: mine }, stat);
  return { pub: 0, priv: 1, list: mine };
}
__name(list2, "list2");
__name2(list2, "list");
async function onRequest11({ request, env, params }) {
  const db = env.DB;
  if (!db) return json13({ error: "no-db" }, 503);
  try {
    await db.prepare("CREATE TABLE IF NOT EXISTS roster_meta (rid TEXT PRIMARY KEY, hk TEXT NOT NULL, t INTEGER NOT NULL)").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS roster (rid TEXT NOT NULL, tok TEXT NOT NULL, n TEXT NOT NULL, g TEXT, s TEXT, p INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL, PRIMARY KEY (rid, tok))").run();
    try {
      await db.prepare("ALTER TABLE roster_meta ADD COLUMN uid TEXT").run();
    } catch (e) {
    }
    try {
      await db.prepare("ALTER TABLE roster ADD COLUMN ph TEXT").run();
    } catch (e) {
    }
    try {
      await db.prepare("ALTER TABLE roster_meta ADD COLUMN pub INTEGER").run();
    } catch (e) {
    }
    try {
      await db.prepare("ALTER TABLE roster_meta ADD COLUMN cap INTEGER").run();
    } catch (e) {
    }
    try {
      await db.prepare("ALTER TABLE roster_meta ADD COLUMN dl INTEGER").run();
    } catch (e) {
    }
    try {
      await db.prepare("ALTER TABLE roster ADD COLUMN a TEXT").run();
    } catch (e) {
    }
    try {
      await db.prepare("ALTER TABLE roster ADD COLUMN w TEXT").run();
    } catch (e) {
    }
    try {
      await db.prepare("ALTER TABLE roster ADD COLUMN d INTEGER").run();
    } catch (e) {
    }
    try {
      await db.prepare("ALTER TABLE roster ADD COLUMN adr TEXT").run();
    } catch (e) {
    }
    try {
      await db.prepare("ALTER TABLE roster ADD COLUMN em TEXT").run();
    } catch (e) {
    }
    try {
      await db.prepare("ALTER TABLE roster ADD COLUMN rc TEXT").run();
    } catch (e) {
    }
    if (Math.random() < 0.05) await db.prepare("DELETE FROM roster WHERE t < ?").bind(Date.now() - KEEP3).run();
    const id = clean6((params.id || [])[0], 16);
    if (!/^[a-z0-9]{8,16}$/.test(id)) return json13({ error: "bad" }, 400);
    const url2 = new URL(request.url);
    if (request.method === "GET") return json13(await list2(db, request, id, clean6(url2.searchParams.get("tok"), 24), clean6(url2.searchParams.get("hk"), 32)));
    if (request.method !== "POST") return json13({ error: "bad" }, 400);
    const b = await body3(request);
    const hk = clean6(b.hk, 32);
    if (b.op === "claim") {
      if (!/^[a-z0-9]{16,32}$/.test(hk)) return json13({ error: "bad" }, 400);
      const m = await db.prepare("SELECT hk FROM roster_meta WHERE rid = ?").bind(id).first();
      if (m && m.hk !== hk) return json13({ error: "taken" }, 403);
      const me = await currentUser(request, db).catch(() => null);
      const pub3 = b.pub === 0 || b.pub === 1 || b.pub === 2 ? b.pub : null;
      if (!m) await db.prepare("INSERT INTO roster_meta (rid, hk, t, uid, pub, cap, dl) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(id, hk, Date.now(), me ? String(me.id) : null, pub3 == null ? 0 : pub3, Math.max(0, Math.min(5e3, b.cap | 0)) || null, +b.dl > 0 ? +b.dl : null).run();
      else {
        if (me) await db.prepare("UPDATE roster_meta SET uid = ? WHERE rid = ? AND uid IS NULL").bind(String(me.id), id).run();
        if (pub3 != null && b.set) await db.prepare("UPDATE roster_meta SET pub = ? WHERE rid = ?").bind(pub3, id).run();
        if (b.set && "cap" in b) await db.prepare("UPDATE roster_meta SET cap = ? WHERE rid = ?").bind(Math.max(0, Math.min(5e3, b.cap | 0)) || null, id).run();
        if (b.set && "dl" in b) await db.prepare("UPDATE roster_meta SET dl = ? WHERE rid = ?").bind(+b.dl > 0 ? +b.dl : null, id).run();
      }
      return json13(await list2(db, request, id, clean6(b.tok, 24), hk));
    }
    if (b.op === "hostpaid") {
      const h = await isHost2(db, request, id, hk);
      if (!h.host) return json13({ error: "host" }, 403);
      const k = clean6(b.k, 24);
      if (!/^[a-z0-9]{12,24}$/.test(k)) return json13({ error: "bad" }, 400);
      await db.prepare("UPDATE roster SET d = ? WHERE rid = ? AND tok = ?").bind(b.v ? 2 : 0, id, k).run();
      return json13(await list2(db, request, id, "", hk));
    }
    if (/^host(add|set|del)$/.test(b.op)) {
      const h = await isHost2(db, request, id, hk);
      if (!h.host) return json13({ error: "host" }, 403);
      const a = b.a === "n" || b.a === "m" ? b.a : "y";
      if (b.op === "hostadd") {
        const n = clean6(b.n, 12);
        if (!n) return json13({ error: "name" }, 400);
        const cnt = await db.prepare("SELECT COUNT(*) AS c FROM roster WHERE rid = ?").bind(id).first();
        if (cnt && cnt.c >= MAX4) return json13({ error: "full" }, 409);
        const rk = "h" + [...crypto.getRandomValues(new Uint8Array(12))].map((x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
        const ph = clean6(b.ph, 20).replace(/[^\d+\-\s]/g, "").trim();
        await db.prepare("INSERT INTO roster (rid, tok, n, ph, g, s, p, t, a, w, adr, em, rc) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(id, rk, n, ph || null, clean6(b.g, 6) || null, a === "y" ? clean6(b.s, 24) || null : null, a === "y" ? Math.max(0, Math.min(9, b.p | 0)) : 0, Date.now(), a, clean6(b.w, 40) || null, clean6(b.adr, 80) || null, clean6(b.em, 60) || null, clean6(b.rc, 12) || null).run();
      } else {
        const k = clean6(b.k, 24);
        if (!/^[a-z0-9]{12,24}$/.test(k)) return json13({ error: "bad" }, 400);
        if (b.op === "hostdel") await db.prepare("DELETE FROM roster WHERE rid = ? AND tok = ?").bind(id, k).run();
        else await db.prepare("UPDATE roster SET a = ?, p = CASE WHEN ? = 'y' THEN p ELSE 0 END WHERE rid = ? AND tok = ?").bind(a, a, id, k).run();
      }
      return json13(await list2(db, request, id, "", hk));
    }
    const tok = clean6(b.tok, 24);
    if (!/^[a-z0-9]{12,24}$/.test(tok)) return json13({ error: "bad" }, 400);
    if (b.op === "del") {
      const hd = await isHost2(db, request, id, hk);
      if (!hd.host && hd.meta && hd.meta.dl && Date.now() > hd.meta.dl) return json13({ error: "closed" }, 409);
      await db.prepare("UPDATE roster SET a = 'n', p = 0 WHERE rid = ? AND tok = ?").bind(id, tok).run();
      return json13(await list2(db, request, id, tok, hk));
    }
    if (b.op === "paid") {
      await db.prepare("UPDATE roster SET d = ? WHERE rid = ? AND tok = ? AND COALESCE(d, 0) < 2").bind(b.v ? 1 : 0, id, tok).run();
      return json13(await list2(db, request, id, tok, hk));
    }
    if (b.op === "add") {
      const n = clean6(b.n, 12);
      if (!n) return json13({ error: "name" }, 400);
      const cnt = await db.prepare("SELECT COUNT(*) AS c FROM roster WHERE rid = ?").bind(id).first();
      const mine = await db.prepare("SELECT t FROM roster WHERE rid = ? AND tok = ?").bind(id, tok).first();
      if (!mine && cnt && cnt.c >= MAX4) return json13({ error: "full" }, 409);
      const a = b.a === "n" || b.a === "m" ? b.a : "y", w = clean6(b.w, 40);
      const hh = await isHost2(db, request, id, hk);
      if (!hh.host && hh.meta && hh.meta.dl && Date.now() > hh.meta.dl) return json13({ error: "closed" }, 409);
      if (!hh.host && hh.meta && hh.meta.cap && a === "y") {
        const was = await db.prepare("SELECT a, p FROM roster WHERE rid = ? AND tok = ?").bind(id, tok).first();
        const yes = await db.prepare("SELECT COALESCE(SUM(1 + p), 0) AS n FROM roster WHERE rid = ? AND (a IS NULL OR a = 'y') AND tok <> ?").bind(id, tok).first();
        const want = 1 + Math.max(0, Math.min(9, b.p | 0));
        if ((yes ? yes.n : 0) + want > hh.meta.cap && !(was && (was.a == null || was.a === "y") && want <= 1 + (was.p | 0))) return json13({ error: "cap" }, 409);
      }
      const g = clean6(b.g, 6), s3 = a === "y" ? clean6(b.s, 24) : "", p = a === "y" ? Math.max(0, Math.min(9, b.p | 0)) : 0;
      const ph0 = clean6(b.ph, 20).replace(/[^\d+\-\s]/g, "").trim();
      await db.prepare("INSERT INTO roster (rid, tok, n, ph, g, s, p, t, a, w, adr, em, rc) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(rid, tok) DO UPDATE SET n = excluded.n, ph = COALESCE(excluded.ph, roster.ph), g = COALESCE(excluded.g, roster.g), s = excluded.s, p = excluded.p, a = excluded.a, w = excluded.w, adr = COALESCE(excluded.adr, roster.adr), em = COALESCE(excluded.em, roster.em), rc = COALESCE(excluded.rc, roster.rc)").bind(id, tok, n, ph0 || null, g || null, s3 || null, p, Date.now(), a, w || null, clean6(b.adr, 80) || null, clean6(b.em, 60) || null, clean6(b.rc, 12) || null).run();
      return json13(await list2(db, request, id, tok, hk));
    }
    return json13({ error: "bad" }, 400);
  } catch (e) {
    return json13({ error: "server" }, 500);
  }
}
__name(onRequest11, "onRequest11");
__name2(onRequest11, "onRequest");
function json14(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json14, "json14");
__name2(json14, "json");
async function sha9(s3) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha9, "sha9");
__name2(sha9, "sha");
var ABC5 = "0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
function rnd5(n) {
  const a = crypto.getRandomValues(new Uint8Array(n));
  let s3 = "";
  for (let i = 0; i < n; i++) s3 += ABC5[a[i] % ABC5.length];
  return s3;
}
__name(rnd5, "rnd5");
__name2(rnd5, "rnd");
async function tooMany6(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany6, "tooMany6");
__name2(tooMany6, "tooMany");
var KEYS = ["home", "youtube", "blog", "insta", "cafe", "kakao"];
function clean7(b) {
  const l = b && b.links || {}, out2 = {};
  for (const k of KEYS) {
    let u = String(l[k] || "").trim().slice(0, 300);
    if (u && !/^https?:\/\//i.test(u)) u = "https://" + u;
    if (u) {
      try {
        const x = new URL(u);
        if (!/^https?:$/.test(x.protocol)) u = "";
        else u = x.href;
      } catch (e) {
        u = "";
      }
    }
    out2[k] = u;
  }
  return out2;
}
__name(clean7, "clean7");
__name2(clean7, "clean");
async function onRequest12({ request, env, params }) {
  const db = env.DB;
  if (!db) return json14({ error: "no-db" }, 503);
  await db.prepare("CREATE TABLE IF NOT EXISTS site (id TEXT PRIMARY KEY, hk TEXT NOT NULL, d TEXT NOT NULL, at INTEGER NOT NULL)").run();
  const id = String((params.id || [])[0] || "").toLowerCase().replace(/[^0-9a-z_-]/g, "").slice(0, 40);
  if (!id) return json14({ error: "bad" }, 400);
  const key = String(request.headers.get("x-key") || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 40);
  const now = Date.now();
  const row = await db.prepare("SELECT hk, d, at FROM site WHERE id = ?").bind(id).first();
  if (request.method === "GET") {
    if (!row) return json14({ links: {}, at: 0 });
    return json14({ links: JSON.parse(row.d), at: row.at });
  }
  if (request.method !== "PUT") return json14({ error: "bad" }, 400);
  const ip = request.headers.get("cf-connecting-ip") || "x";
  if (await tooMany6(db, "site:" + (await sha9(ip)).slice(0, 24), 30, 3600)) return json14({ error: "limit" }, 429);
  let b;
  try {
    b = JSON.parse(await request.text());
  } catch (e) {
    return json14({ error: "bad" }, 400);
  }
  const d = JSON.stringify(clean7(b));
  if (!row) {
    const nkey = key && key.length >= 20 ? key : rnd5(24);
    await db.prepare("INSERT INTO site (id, hk, d, at) VALUES (?, ?, ?, ?)").bind(id, await sha9(nkey), d, now).run();
    return json14({ ok: 1, key: nkey, links: JSON.parse(d) });
  }
  if (!key || row.hk !== await sha9(key)) return json14({ error: "key" }, 403);
  await db.prepare("UPDATE site SET d = ?, at = ? WHERE id = ?").bind(d, now, id).run();
  return json14({ ok: 1, links: JSON.parse(d) });
}
__name(onRequest12, "onRequest12");
__name2(onRequest12, "onRequest");
function json15(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store" } });
}
__name(json15, "json15");
__name2(json15, "json");
var ST = ["\uC811\uC218", "1\uCC28 \uD569\uACA9", "2\uCC28 \uD569\uACA9", "\uCD5C\uC885 \uD569\uACA9", "\uBD88\uD569\uACA9"];
var S = /* @__PURE__ */ __name2((v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/g, "").trim().slice(0, n), "S");
var KEY = /^[a-f0-9]{24}$/;
var photoUrl = /* @__PURE__ */ __name2((k) => "/api/star/photo/" + k + ".jpg", "photoUrl");
var FILE_T = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png" };
var fileUrl = /* @__PURE__ */ __name2((f) => "/api/star/file/" + f.k + "." + f.x, "fileUrl");
function cleanFile(f) {
  return f && KEY.test(f.k || "") && FILE_T[f.x] ? { k: f.k, x: f.x, n: S(f.n, 60) || "\uD504\uB85C\uD544 \uD30C\uC77C" } : null;
}
__name(cleanFile, "cleanFile");
__name2(cleanFile, "cleanFile");
var shown = /* @__PURE__ */ __name2((my, ast) => my === "\uCD5C\uC885 \uD569\uACA9" && ast !== "announced" ? "\uC2EC\uC0AC \uC911" : my, "shown");
function cleanProfile(d) {
  d = d || {};
  return {
    name: S(d.name, 20),
    sex: S(d.sex, 6),
    born: S(d.born, 4).replace(/\D/g, ""),
    height: S(d.height, 3).replace(/\D/g, ""),
    weight: S(d.weight, 3).replace(/\D/g, ""),
    area: S(d.area, 20),
    fields: (Array.isArray(d.fields) ? d.fields : []).map((x) => S(x, 10)).filter(Boolean).slice(0, 8),
    skill: S(d.skill, 120),
    career: S(d.career, 2e3),
    intro: S(d.intro, 600),
    agency: S(d.agency, 40),
    video: okVideo(d.video) ? S(d.video, 300) : "",
    photos: (Array.isArray(d.photos) ? d.photos : []).filter((k) => KEY.test(k)).slice(0, 6),
    file: cleanFile(d.file)
  };
}
__name(cleanProfile, "cleanProfile");
__name2(cleanProfile, "cleanProfile");
var ROLE_T = ["\uC8FC\uC5F0", "\uC870\uC5F0", "\uB2E8\uC5ED", "\uC559\uC0C1\uBE14", "\uBCF4\uC870\uCD9C\uC5F0", "\uAE30\uD0C0"];
var NEED = ["\uD504\uB85C\uD544 \uC0AC\uC9C4", "\uC5F0\uAE30 \uC601\uC0C1", "\uC790\uC720 \uC5F0\uAE30", "\uC9C0\uC815 \uB300\uBCF8", "\uB178\uB798", "\uCDA4", "\uC0AC\uD22C\uB9AC", "\uD3EC\uD2B8\uD3F4\uB9AC\uC624"];
var okVideo = /* @__PURE__ */ __name2((v) => /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|vimeo\.com|tv\.naver\.com|naver\.me)\//.test(String(v || "")), "okVideo");
var BOARD_T = ["\uC790\uC720", "\uC9C8\uBB38", "\uC815\uBCF4", "\uAD6C\uC778\xB7\uAD6C\uC9C1", "\uD6C4\uAE30"];
var hideContact = /* @__PURE__ */ __name2((t) => String(t || "").replace(/(01[016-9]|0\d{1,2})[\s.\-)]*\d{3,4}[\s.\-]*\d{4}/g, "\u260E (\uBC88\uD638 \uAC00\uB9BC)").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "\u2709 (\uC774\uBA54\uC77C \uAC00\uB9BC)"), "hideContact");
var boardText = /* @__PURE__ */ __name2((v, n) => hideContact(String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n)), "boardText");
async function boardNick(db, uid, me) {
  const r = await db.prepare("SELECT d FROM star_profiles WHERE uid = ?").bind(uid).first();
  let n = "";
  try {
    n = r ? JSON.parse(r.d).name : "";
  } catch (e) {
  }
  return S(n || me && (me.alias || me.nick) || "\uC2F8\uBC14 \uCE5C\uAD6C", 20);
}
__name(boardNick, "boardNick");
__name2(boardNick, "boardNick");
function cleanRoles(rl) {
  return (Array.isArray(rl) ? rl : []).map((r) => ({ n: S(r && r.n, 30), t: ROLE_T.includes(r && r.t) ? r.t : "", s: ["\uBB34\uAD00", "\uC5EC", "\uB0A8"].includes(r && r.s) ? r.s : "", a: S(r && r.a, 20), d: S(r && r.d, 200) })).filter((r) => r.n || r.d).slice(0, 10);
}
__name(cleanRoles, "cleanRoles");
__name2(cleanRoles, "cleanRoles");
function cleanAudition(d) {
  d = d || {};
  const rl = cleanRoles(d.rl);
  const rolesTxt = rl.length ? rl.map((r) => [r.t, r.n].filter(Boolean).join(" ") + (r.s || r.a ? " (" + [r.a, r.s && r.s !== "\uBB34\uAD00" ? r.s + "\uC131" : ""].filter(Boolean).join(" ") + ")" : "") + (r.d ? " \u2014 " + r.d : "")).join("\n") : "";
  return {
    rl,
    qual: S(d.qual, 300),
    plus: S(d.plus, 300),
    payt: S(d.payt, 10),
    dir: S(d.dir, 40),
    syn: S(d.syn, 1e3),
    need: (Array.isArray(d.need) ? d.need : []).filter((x) => NEED.includes(x)).slice(0, 8),
    adate: S(d.adate, 60),
    aplace: S(d.aplace, 60),
    urgent: !!d.urgent,
    title: S(d.title, 60),
    kind: S(d.kind, 10),
    org: S(d.org, 40),
    roles: rolesTxt || S(d.roles, 600),
    who: S(d.who, 120),
    when: S(d.when, 60),
    where: S(d.where, 60),
    pay: S(d.pay, 60),
    deadline: /^\d{4}-\d{2}-\d{2}$/.test(d.deadline || "") ? d.deadline : "",
    steps: S(d.steps, 300),
    detail: S(d.detail, 3e3),
    contact: S(d.contact, 80)
    // 최종 합격자에게만 보임
  };
}
__name(cleanAudition, "cleanAudition");
__name2(cleanAudition, "cleanAudition");
function pubAudition(r, withContact) {
  let d = {};
  try {
    d = JSON.parse(r.d);
  } catch (e) {
  }
  if (!withContact) delete d.contact;
  return Object.assign(d, { id: r.id, st: r.st, at: r.at, n: r.n || 0, v: r.v || 0, vf: !!r.vf });
}
__name(pubAudition, "pubAudition");
__name2(pubAudition, "pubAudition");
function pubProfile(r) {
  let d = {};
  try {
    d = JSON.parse(r.d);
  } catch (e) {
  }
  d.photos = (d.photos || []).map(photoUrl);
  if (d.file && d.file.k) d.file.url = fileUrl(d.file);
  return Object.assign(d, { uid: r.uid, pub: !!r.pub, at: r.at });
}
__name(pubProfile, "pubProfile");
__name2(pubProfile, "pubProfile");
var altered = false;
async function ensure4(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS star_profiles (uid INTEGER PRIMARY KEY, d TEXT NOT NULL, pub INTEGER DEFAULT 0, at INTEGER NOT NULL)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS star_auditions (id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER NOT NULL, d TEXT NOT NULL, deadline TEXT, st TEXT NOT NULL DEFAULT 'open', at INTEGER NOT NULL)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS star_apps (aid INTEGER NOT NULL, uid INTEGER NOT NULL, st TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (aid, uid))").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS star_posts (id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER NOT NULL, nick TEXT, t TEXT, b TEXT NOT NULL, pin INTEGER DEFAULT 0, rep INTEGER DEFAULT 0, nc INTEGER DEFAULT 0, at INTEGER NOT NULL)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS star_cmts (id INTEGER PRIMARY KEY AUTOINCREMENT, pid INTEGER NOT NULL, uid INTEGER NOT NULL, nick TEXT, b TEXT NOT NULL, at INTEGER NOT NULL)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS star_reps (pid INTEGER NOT NULL, uid INTEGER NOT NULL, PRIMARY KEY (pid, uid))").run();
  if (altered) return;
  for (const q of ["ALTER TABLE star_auditions ADD COLUMN v INTEGER DEFAULT 0", "ALTER TABLE star_auditions ADD COLUMN vf INTEGER DEFAULT 0", "ALTER TABLE star_apps ADD COLUMN x TEXT"]) {
    try {
      await db.prepare(q).run();
    } catch (e) {
    }
  }
  altered = true;
}
__name(ensure4, "ensure4");
__name2(ensure4, "ensure");
async function onRequest13({ request, env, params }) {
  const db = env.DB;
  const path = (params.path || []).join("/");
  const method = request.method;
  let m = /^photo\/([a-f0-9]{24})\.jpg$/.exec(path);
  if (m && method === "GET") {
    if (!env.VIDEO) return new Response("not found", { status: 404 });
    const o = await env.VIDEO.get("star/" + m[1] + ".jpg");
    if (!o) return new Response("not found", { status: 404 });
    return new Response(o.body, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable" } });
  }
  m = /^file\/([a-f0-9]{24})\.(pdf|jpg|png)$/.exec(path);
  if (m && method === "GET") {
    if (!env.VIDEO) return new Response("not found", { status: 404 });
    const o = await env.VIDEO.get("star/f/" + m[1] + "." + m[2]);
    if (!o) return new Response("not found", { status: 404 });
    return new Response(o.body, { headers: { "content-type": FILE_T[m[2]], "content-disposition": "inline", "x-content-type-options": "nosniff", "cache-control": "private, max-age=86400" } });
  }
  if (!db) return json15({ error: "no-db" }, 503);
  await ensure4(db);
  const me = await currentUser(request, db).catch(() => null);
  const uid = me ? Number(me.id) : 0;
  const admin = !!me && String(env.SAVA_ADMIN_UID || "").replace(/["'\s]/g, "").split(",").map((x) => x.trim()).filter(Boolean).includes(String(me.id));
  const body4 = /* @__PURE__ */ __name2(async () => {
    const t = await request.text();
    if (t.length > 6e4) throw new Error("big");
    return JSON.parse(t || "{}");
  }, "body");
  const need = /* @__PURE__ */ __name2(() => uid ? null : json15({ error: "login" }, 401), "need");
  try {
    if (path === "auditions" && method === "GET") {
      const rs = await db.prepare("SELECT a.id, a.d, a.st, a.at, a.v, a.vf, (SELECT COUNT(*) FROM star_apps p WHERE p.aid = a.id) AS n FROM star_auditions a ORDER BY CASE a.st WHEN 'open' THEN 0 WHEN 'announced' THEN 1 ELSE 2 END, a.at DESC LIMIT 100").all();
      return json15({ list: (rs.results || []).map((r) => pubAudition(r, false)), login: !!uid });
    }
    m = /^audition\/(\d+)$/.exec(path);
    if (m && method === "GET") {
      const id = +m[1];
      const r = await db.prepare("SELECT id, uid, d, st, at, v, vf, (SELECT COUNT(*) FROM star_apps p WHERE p.aid = star_auditions.id) AS n FROM star_auditions WHERE id = ?").bind(id).first();
      if (!r) return json15({ error: "none" }, 404);
      const owner = uid && r.uid === uid;
      if (!owner) {
        try {
          await db.prepare("UPDATE star_auditions SET v = COALESCE(v, 0) + 1 WHERE id = ?").bind(id).run();
          r.v = (r.v || 0) + 1;
        } catch (e) {
        }
      }
      const mineApp = uid ? await db.prepare("SELECT st FROM star_apps WHERE aid = ? AND uid = ?").bind(id, uid).first() : null;
      const passed = mineApp && mineApp.st === "\uCD5C\uC885 \uD569\uACA9" && r.st === "announced";
      const out2 = { a: pubAudition(r, owner || passed), owner: !!owner, login: !!uid, admin, my: mineApp ? shown(mineApp.st, r.st) : "" };
      if (r.st === "announced") {
        const w = await db.prepare("SELECT s.d FROM star_apps p JOIN star_profiles s ON s.uid = p.uid WHERE p.aid = ? AND p.st = '\uCD5C\uC885 \uD569\uACA9' ORDER BY p.at").bind(id).all();
        out2.winners = (w.results || []).map((x) => {
          try {
            return JSON.parse(x.d).name || "\uC2F8\uBC14 \uBC30\uC6B0";
          } catch (e) {
            return "\uC2F8\uBC14 \uBC30\uC6B0";
          }
        });
      }
      if (owner) {
        const ap = await db.prepare("SELECT p.uid, p.st, p.at, p.x, s.d, s.pub FROM star_apps p LEFT JOIN star_profiles s ON s.uid = p.uid WHERE p.aid = ? ORDER BY p.at").bind(id).all();
        out2.apps = (ap.results || []).map((x) => {
          let ax = {};
          try {
            ax = JSON.parse(x.x || "{}");
          } catch (e) {
          }
          return Object.assign(pubProfile({ uid: x.uid, d: x.d || "{}", pub: x.pub, at: x.at }), { st: x.st, ax });
        });
      }
      return json15(out2);
    }
    if (path === "audition" && method === "POST") {
      const n = need();
      if (n) return n;
      const b = await body4(), d = cleanAudition(b.d);
      if (!d.title || !d.roles && !d.rl.length) return json15({ error: "few" }, 400);
      const now = Date.now();
      if (b.id) {
        const r2 = await db.prepare("SELECT uid FROM star_auditions WHERE id = ?").bind(+b.id).first();
        if (!r2 || r2.uid !== uid && !admin) return json15({ error: "not-yours" }, 403);
        await db.prepare("UPDATE star_auditions SET d = ?, deadline = ? WHERE id = ?").bind(JSON.stringify(d), d.deadline, +b.id).run();
        return json15({ ok: 1, id: +b.id });
      }
      const c = await db.prepare("SELECT COUNT(*) AS c FROM star_auditions WHERE uid = ? AND at > ?").bind(uid, now - 864e5).first();
      if (c && c.c >= 5) return json15({ error: "limit" }, 429);
      const r = await db.prepare("INSERT INTO star_auditions (uid, d, deadline, st, at) VALUES (?, ?, ?, 'open', ?)").bind(uid, JSON.stringify(d), d.deadline, now).run();
      return json15({ ok: 1, id: r.meta && r.meta.last_row_id });
    }
    m = /^audition\/(\d+)\/state$/.exec(path);
    if (m && method === "POST") {
      const n = need();
      if (n) return n;
      const b = await body4(), st = ["open", "closed", "announced"].includes(b.st) ? b.st : "";
      const r = await db.prepare("SELECT uid FROM star_auditions WHERE id = ?").bind(+m[1]).first();
      if (!r || r.uid !== uid && !admin || !st) return json15({ error: "not-yours" }, 403);
      await db.prepare("UPDATE star_auditions SET st = ? WHERE id = ?").bind(st, +m[1]).run();
      return json15({ ok: 1 });
    }
    m = /^audition\/(\d+)\/verify$/.exec(path);
    if (m && method === "POST") {
      if (!admin) return json15({ error: "admin" }, 403);
      const b = await body4();
      await db.prepare("UPDATE star_auditions SET vf = ? WHERE id = ?").bind(b.on ? 1 : 0, +m[1]).run();
      return json15({ ok: 1 });
    }
    if (path === "apply" && method === "POST") {
      const n = need();
      if (n) return n;
      const b = await body4(), aid = +b.aid;
      const p = await db.prepare("SELECT d FROM star_profiles WHERE uid = ?").bind(uid).first();
      if (!p) return json15({ error: "no-profile" }, 409);
      const a = await db.prepare("SELECT uid, st FROM star_auditions WHERE id = ?").bind(aid).first();
      if (!a) return json15({ error: "none" }, 404);
      if (a.st !== "open") return json15({ error: "closed" }, 409);
      if (a.uid === uid) return json15({ error: "own" }, 409);
      const x = JSON.stringify({ role: S(b.role, 40), msg: S(b.msg, 300), video: okVideo(b.video) ? S(b.video, 300) : "" });
      await db.prepare("INSERT INTO star_apps (aid, uid, st, at, x) VALUES (?, ?, '\uC811\uC218', ?, ?) ON CONFLICT(aid, uid) DO UPDATE SET x = excluded.x WHERE star_apps.st = '\uC811\uC218'").bind(aid, uid, Date.now(), x).run();
      return json15({ ok: 1 });
    }
    if (path === "apply" && method === "DELETE") {
      const n = need();
      if (n) return n;
      const aid = +new URL(request.url).searchParams.get("aid");
      await db.prepare("DELETE FROM star_apps WHERE aid = ? AND uid = ? AND st = '\uC811\uC218'").bind(aid, uid).run();
      return json15({ ok: 1 });
    }
    if (path === "result" && method === "POST") {
      const n = need();
      if (n) return n;
      const b = await body4(), st = ST.includes(b.st) ? b.st : "";
      const a = await db.prepare("SELECT uid FROM star_auditions WHERE id = ?").bind(+b.aid).first();
      if (!a || a.uid !== uid && !admin || !st) return json15({ error: "not-yours" }, 403);
      await db.prepare("UPDATE star_apps SET st = ? WHERE aid = ? AND uid = ?").bind(st, +b.aid, +b.uid).run();
      return json15({ ok: 1 });
    }
    if (path === "profile" && method === "GET") {
      if (!uid) return json15({ login: false });
      const r = await db.prepare("SELECT uid, d, pub, at FROM star_profiles WHERE uid = ?").bind(uid).first();
      let raw = null;
      if (r) {
        try {
          raw = JSON.parse(r.d);
        } catch (e) {
        }
      }
      return json15({ login: true, nick: me.alias || me.nick || "", p: r ? Object.assign(raw || {}, { pub: !!r.pub }) : null });
    }
    if (path === "profile" && method === "PUT") {
      const n = need();
      if (n) return n;
      const b = await body4(), d = cleanProfile(b.d);
      if (!d.name) return json15({ error: "few" }, 400);
      await db.prepare("INSERT INTO star_profiles (uid, d, pub, at) VALUES (?, ?, ?, ?) ON CONFLICT(uid) DO UPDATE SET d = excluded.d, pub = excluded.pub, at = excluded.at").bind(uid, JSON.stringify(d), b.pub ? 1 : 0, Date.now()).run();
      return json15({ ok: 1 });
    }
    if (path === "actors" && method === "GET") {
      const rs = await db.prepare("SELECT uid, d, pub, at FROM star_profiles WHERE pub = 1 ORDER BY at DESC LIMIT 200").all();
      return json15({ list: (rs.results || []).map(pubProfile).map((p) => {
        delete p.uid;
        return p;
      }) });
    }
    if (path === "mine" && method === "GET") {
      if (!uid) return json15({ login: false });
      const a = await db.prepare("SELECT a.id, a.d, a.st, a.at, a.v, a.vf, p.st AS my FROM star_apps p JOIN star_auditions a ON a.id = p.aid WHERE p.uid = ? ORDER BY p.at DESC LIMIT 100").bind(uid).all();
      const o = await db.prepare("SELECT a.id, a.d, a.st, a.at, (SELECT COUNT(*) FROM star_apps p WHERE p.aid = a.id) AS n FROM star_auditions a WHERE a.uid = ? ORDER BY a.at DESC LIMIT 100").bind(uid).all();
      const pr = await db.prepare("SELECT d FROM star_profiles WHERE uid = ?").bind(uid).first();
      let praw = null;
      if (pr) {
        try {
          praw = JSON.parse(pr.d);
        } catch (e) {
        }
      }
      return json15({ login: true, p: praw, applied: (a.results || []).map((r) => Object.assign(pubAudition(r, false), { my: shown(r.my, r.st) })), posted: (o.results || []).map((r) => pubAudition(r, true)) });
    }
    if (path === "photo" && method === "POST") {
      const n = need();
      if (n) return n;
      if (!env.VIDEO) return json15({ error: "no-store" }, 503);
      const ct = request.headers.get("content-type") || "";
      if (!/^image\/jpeg/.test(ct)) return json15({ error: "type" }, 415);
      const bin = await request.arrayBuffer();
      if (bin.byteLength < 1e3 || bin.byteLength > 2 * 1024 * 1024) return json15({ error: "size" }, 413);
      const key = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
      await env.VIDEO.put("star/" + key + ".jpg", bin, { httpMetadata: { contentType: "image/jpeg" }, customMetadata: { uid: String(uid) } });
      return json15({ key, url: photoUrl(key) });
    }
    if (path === "board" && method === "GET") {
      const before = +new URL(request.url).searchParams.get("before") || 0;
      const hide = admin ? "" : " AND rep < 3";
      const pins = before ? [] : (await db.prepare("SELECT * FROM star_posts WHERE pin = 1" + hide + " ORDER BY id DESC LIMIT 5").all()).results;
      const list3 = (await db.prepare("SELECT * FROM star_posts WHERE pin = 0" + hide + (before ? " AND id < ?" : "") + " ORDER BY id DESC LIMIT 30").bind(...before ? [before] : []).all()).results;
      const all2 = pins.concat(list3), ids = all2.map((r) => r.id);
      let cm = [];
      if (ids.length) cm = (await db.prepare("SELECT * FROM star_cmts WHERE pid IN (" + ids.map(() => "?").join(",") + ") ORDER BY id").bind(...ids).all()).results;
      let mine = [];
      if (uid && ids.length) mine = (await db.prepare("SELECT pid FROM star_reps WHERE uid = ? AND pid IN (" + ids.map(() => "?").join(",") + ")").bind(uid, ...ids).all()).results.map((r) => r.pid);
      const out2 = /* @__PURE__ */ __name2((r) => ({
        id: r.id,
        nick: r.nick,
        t: r.t,
        b: r.b,
        pin: !!r.pin,
        at: r.at,
        mine: r.uid === uid,
        rep: admin ? r.rep : void 0,
        hid: r.rep >= 3,
        reported: mine.includes(r.id),
        c: cm.filter((c) => c.pid === r.id).map((c) => ({ id: c.id, nick: c.nick, b: c.b, at: c.at, mine: c.uid === uid }))
      }), "out");
      return json15({ login: !!uid, admin, posts: all2.map(out2), more: list3.length === 30 ? list3[list3.length - 1].id : 0 });
    }
    if (path === "board" && method === "POST") {
      const n = need();
      if (n) return n;
      const b = await body4();
      const text = boardText(b.b, 1e3);
      if (text.length < 2) return json15({ error: "few" }, 400);
      if (!admin) {
        const c = await db.prepare("SELECT COUNT(*) n FROM star_posts WHERE uid = ? AND at > ?").bind(uid, Date.now() - 864e5).first();
        if (c && c.n >= 20) return json15({ error: "blimit" }, 429);
      }
      const t = BOARD_T.includes(b.t) ? b.t : admin && b.t === "\uACF5\uC9C0" ? "\uACF5\uC9C0" : "\uC790\uC720";
      await db.prepare("INSERT INTO star_posts (uid, nick, t, b, pin, at) VALUES (?, ?, ?, ?, ?, ?)").bind(uid, await boardNick(db, uid, me), t, text, admin && b.pin ? 1 : 0, Date.now()).run();
      return json15({ ok: 1 });
    }
    m = /^board\/(\d+)\/(c|report|pin)$/.exec(path);
    if (m && method === "POST") {
      const n = need();
      if (n) return n;
      const pid = +m[1], post = await db.prepare("SELECT * FROM star_posts WHERE id = ?").bind(pid).first();
      if (!post) return json15({ error: "none" }, 404);
      if (m[2] === "c") {
        const b = await body4();
        const text = boardText(b.b, 300);
        if (text.length < 1) return json15({ error: "few" }, 400);
        if (!admin) {
          const c = await db.prepare("SELECT COUNT(*) n FROM star_cmts WHERE uid = ? AND at > ?").bind(uid, Date.now() - 864e5).first();
          if (c && c.n >= 100) return json15({ error: "blimit" }, 429);
        }
        await db.prepare("INSERT INTO star_cmts (pid, uid, nick, b, at) VALUES (?, ?, ?, ?, ?)").bind(pid, uid, await boardNick(db, uid, me), text, Date.now()).run();
        await db.prepare("UPDATE star_posts SET nc = nc + 1 WHERE id = ?").bind(pid).run();
        return json15({ ok: 1 });
      }
      if (m[2] === "report") {
        if (post.uid === uid) return json15({ error: "own" }, 400);
        const had = await db.prepare("SELECT 1 x FROM star_reps WHERE pid = ? AND uid = ?").bind(pid, uid).first();
        if (!had) {
          await db.prepare("INSERT INTO star_reps (pid, uid) VALUES (?, ?)").bind(pid, uid).run();
          await db.prepare("UPDATE star_posts SET rep = rep + 1 WHERE id = ?").bind(pid).run();
        }
        return json15({ ok: 1 });
      }
      if (!admin) return json15({ error: "admin" }, 403);
      await db.prepare("UPDATE star_posts SET pin = ? WHERE id = ?").bind(post.pin ? 0 : 1, pid).run();
      return json15({ ok: 1, pin: !post.pin });
    }
    m = /^board\/(c\/)?(\d+)$/.exec(path);
    if (m && method === "DELETE") {
      const n = need();
      if (n) return n;
      const id = +m[2], tb = m[1] ? "star_cmts" : "star_posts";
      const r = await db.prepare("SELECT * FROM " + tb + " WHERE id = ?").bind(id).first();
      if (!r) return json15({ ok: 1 });
      if (r.uid !== uid && !admin) return json15({ error: "not-yours" }, 403);
      if (m[1]) {
        await db.prepare("DELETE FROM star_cmts WHERE id = ?").bind(id).run();
        await db.prepare("UPDATE star_posts SET nc = MAX(nc - 1, 0) WHERE id = ?").bind(r.pid).run();
      } else {
        await db.prepare("DELETE FROM star_cmts WHERE pid = ?").bind(id).run();
        await db.prepare("DELETE FROM star_reps WHERE pid = ?").bind(id).run();
        await db.prepare("DELETE FROM star_posts WHERE id = ?").bind(id).run();
      }
      return json15({ ok: 1 });
    }
    if (path === "file" && method === "POST") {
      const n = need();
      if (n) return n;
      if (!env.VIDEO) return json15({ error: "no-store" }, 503);
      const ct = (request.headers.get("content-type") || "").split(";")[0].trim();
      const x = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" }[ct];
      if (!x) return json15({ error: "ftype" }, 415);
      const bin = await request.arrayBuffer();
      if (bin.byteLength < 500 || bin.byteLength > 10 * 1024 * 1024) return json15({ error: "fsize" }, 413);
      const h = new Uint8Array(bin, 0, 4);
      const okMagic = x === "pdf" ? h[0] === 37 && h[1] === 80 && h[2] === 68 && h[3] === 70 : x === "png" ? h[0] === 137 && h[1] === 80 : h[0] === 255 && h[1] === 216;
      if (!okMagic) return json15({ error: "ftype" }, 415);
      const key = [...crypto.getRandomValues(new Uint8Array(12))].map((v) => v.toString(16).padStart(2, "0")).join("");
      await env.VIDEO.put("star/f/" + key + "." + x, bin, { httpMetadata: { contentType: FILE_T[x] }, customMetadata: { uid: String(uid) } });
      return json15({ key, x, url: fileUrl({ k: key, x }) });
    }
    if (path === "remove" && method === "POST") {
      if (!admin) return json15({ error: "admin" }, 403);
      const b = await body4();
      if (b.type === "audition") {
        await db.prepare("DELETE FROM star_apps WHERE aid = ?").bind(+b.id).run();
        await db.prepare("DELETE FROM star_auditions WHERE id = ?").bind(+b.id).run();
      }
      if (b.type === "profile") await db.prepare("UPDATE star_profiles SET pub = 0 WHERE uid = ?").bind(+b.id).run();
      return json15({ ok: 1 });
    }
    return json15({ error: "bad" }, 400);
  } catch (e) {
    return json15({ error: String(e && e.message || e).slice(0, 80) }, 400);
  }
}
__name(onRequest13, "onRequest13");
__name2(onRequest13, "onRequest");
var EVS = ["view", "call", "map", "kakaomap", "navermap", "googlemap", "outlink", "reserve", "rsvp", "save", "copy", "share", "sms", "coupon", "order"];
var ABC6 = "0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
function json16(o, s3) {
  return new Response(JSON.stringify(o), { status: s3 || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json16, "json16");
__name2(json16, "json");
async function digest(s3) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3)));
}
__name(digest, "digest");
__name2(digest, "digest");
async function idOf2(d) {
  const h = await digest(d);
  let s3 = "";
  for (let i = 0; i < 9; i++) s3 += ABC6[h[i] % ABC6.length];
  return s3;
}
__name(idOf2, "idOf2");
__name2(idOf2, "idOf");
async function hex(s3) {
  return [...await digest(s3)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(hex, "hex");
__name2(hex, "hex");
function kday2(t) {
  return new Date((t || Date.now()) + 9 * 36e5).toISOString().slice(0, 10);
}
__name(kday2, "kday2");
__name2(kday2, "kday");
async function ensure5(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS card_stats (cid TEXT NOT NULL, day TEXT NOT NULL, ev TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (cid, day, ev))").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS stat_seen (k TEXT PRIMARY KEY, day TEXT NOT NULL)").run();
}
__name(ensure5, "ensure5");
__name2(ensure5, "ensure");
async function onRequest14({ request, env, params }) {
  const db = env.DB;
  if (!db) return json16({ error: "no-db" }, 503);
  await ensure5(db);
  const today = kday2();
  if (request.method === "POST") {
    let b = {};
    try {
      const t = await request.text();
      if (t.length > 2e4) return json16({ error: "big" }, 413);
      b = JSON.parse(t);
    } catch (e) {
      return json16({ error: "bad" }, 400);
    }
    const ev = String(b.ev || "");
    if (EVS.indexOf(ev) < 0) return json16({ error: "ev" }, 400);
    let cid2 = String(b.s || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 16);
    if (!cid2 && b.d && /^[A-Za-z0-9_-]+$/.test(b.d)) cid2 = await idOf2(String(b.d));
    if (!cid2) return json16({ error: "id" }, 400);
    const k = await hex((request.headers.get("cf-connecting-ip") || "x") + "|" + cid2 + "|" + ev + "|" + today);
    if (Math.random() < 0.05) await db.prepare("DELETE FROM stat_seen WHERE day < ?").bind(today).run();
    const seen = await db.prepare("INSERT OR IGNORE INTO stat_seen (k, day) VALUES (?, ?)").bind(k, today).run();
    if (seen.meta && seen.meta.changes === 0) return json16({ ok: true, dup: true });
    await db.prepare("INSERT INTO card_stats (cid, day, ev, n) VALUES (?, ?, ?, 1) ON CONFLICT(cid, day, ev) DO UPDATE SET n = n + 1").bind(cid2, today, ev).run();
    return json16({ ok: true, cid: cid2 });
  }
  const url2 = new URL(request.url);
  let cid = String((params.id || [])[0] || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 16);
  const d = url2.searchParams.get("d");
  if (!cid && d && /^[A-Za-z0-9_-]+$/.test(d)) cid = await idOf2(d);
  if (!cid) return json16({ error: "id" }, 400);
  const weekAgo = kday2(Date.now() - 6 * 864e5);
  const rows = await db.prepare("SELECT day, ev, n FROM card_stats WHERE cid = ?").bind(cid).all();
  const total = {}, week = {}, days = {};
  for (const r of rows.results || []) {
    total[r.ev] = (total[r.ev] || 0) + r.n;
    if (r.day >= weekAgo) {
      week[r.ev] = (week[r.ev] || 0) + r.n;
      if (r.ev === "view") days[r.day] = r.n;
    }
  }
  return json16({ cid, total, week, days });
}
__name(onRequest14, "onRequest14");
__name2(onRequest14, "onRequest");
function json17(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json17, "json17");
__name2(json17, "json");
async function sha10(s3) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha10, "sha10");
__name2(sha10, "sha");
var ABC7 = "0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
function rnd6(n) {
  const a = crypto.getRandomValues(new Uint8Array(n));
  let s3 = "";
  for (let i = 0; i < n; i++) s3 += ABC7[a[i] % ABC7.length];
  return s3;
}
__name(rnd6, "rnd6");
__name2(rnd6, "rnd");
async function tooMany7(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany7, "tooMany7");
__name2(tooMany7, "tooMany");
var MAX5 = 6e4;
var KEEP4 = 180 * 864e5;
async function onRequest15({ request, env, params }) {
  const db = env.DB;
  if (!db) return json17({ error: "no-db" }, 503);
  await db.prepare("CREATE TABLE IF NOT EXISTS surveys (id TEXT PRIMARY KEY, hk TEXT NOT NULL, d TEXT NOT NULL, created INTEGER NOT NULL, at INTEGER NOT NULL)").run();
  const id = String((params.id || [])[0] || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 16);
  const key = String(request.headers.get("x-key") || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 40);
  const now = Date.now();
  if (request.method === "POST" && !id) {
    const ip = request.headers.get("cf-connecting-ip") || "x";
    if (await tooMany7(db, "sv:" + (await sha10(ip + "|sv")).slice(0, 20), 20, 86400)) return json17({ error: "limit" }, 429);
    const t = await request.text();
    if (t.length > MAX5) return json17({ error: "big" }, 413);
    try {
      JSON.parse(t);
    } catch (e) {
      return json17({ error: "bad" }, 400);
    }
    const nid = rnd6(10), k = rnd6(22);
    await db.prepare("INSERT INTO surveys (id, hk, d, created, at) VALUES (?, ?, ?, ?, ?)").bind(nid, await sha10(k), t, now, now).run();
    if (Math.random() < 0.05) await db.prepare("DELETE FROM surveys WHERE at < ?").bind(now - KEEP4).run();
    return json17({ id: nid, key: k });
  }
  if (!id || key.length < 16) return json17({ error: "bad" }, 400);
  const row = await db.prepare("SELECT hk, d, at FROM surveys WHERE id = ?").bind(id).first();
  if (!row || row.hk !== await sha10(key)) return json17({ error: "gone" }, 404);
  if (request.method === "GET") return json17({ d: row.d, at: row.at });
  if (request.method === "PUT") {
    const t = await request.text();
    if (t.length > MAX5) return json17({ error: "big" }, 413);
    try {
      JSON.parse(t);
    } catch (e) {
      return json17({ error: "bad" }, 400);
    }
    await db.prepare("UPDATE surveys SET d = ?, at = ? WHERE id = ?").bind(t, now, id).run();
    return json17({ ok: 1, at: now });
  }
  if (request.method === "DELETE") {
    await db.prepare("DELETE FROM surveys WHERE id = ?").bind(id).run();
    return json17({ ok: 1 });
  }
  return json17({ error: "bad" }, 400);
}
__name(onRequest15, "onRequest15");
__name2(onRequest15, "onRequest");
var MAX6 = 30 * 1024 * 1024;
var TYPES = { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm", "video/x-m4v": "mp4" };
var PER_DAY = 5;
var PER_DAY_MEMBER = 20;
function json18(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json18, "json18");
__name2(json18, "json");
function rand3(n) {
  return [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(rand3, "rand3");
__name2(rand3, "rand");
async function sha11(s3) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3)))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(sha11, "sha11");
__name2(sha11, "sha");
async function onRequest16({ request, env, params }) {
  if (!env.VIDEO) return json18({ error: "\uC601\uC0C1 \uC800\uC7A5\uC18C\uAC00 \uC544\uC9C1 \uC5F0\uACB0\uB418\uC9C0 \uC54A\uC558\uC5B4\uC694" }, 503);
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  if (request.method === "GET" || request.method === "HEAD") {
    if (!id || !/^[a-f0-9]{24}\.(mp4|mov|webm)$/.test(id)) return new Response("\uC5C6\uB294 \uC601\uC0C1\uC774\uC5D0\uC694", { status: 404 });
    const range = request.headers.get("range");
    const obj = await env.VIDEO.get("v/" + id, range ? { range: request.headers } : void 0);
    if (!obj) return new Response("\uC5C6\uB294 \uC601\uC0C1\uC774\uC5D0\uC694", { status: 404 });
    const h = new Headers();
    obj.writeHttpMetadata(h);
    h.set("etag", obj.httpEtag);
    h.set("accept-ranges", "bytes");
    h.set("cache-control", "public, max-age=31536000, immutable");
    if (range && obj.range) {
      const start = obj.range.offset || 0, len = obj.range.length != null ? obj.range.length : obj.size - start;
      h.set("content-range", `bytes ${start}-${start + len - 1}/${obj.size}`);
      h.set("content-length", String(len));
      return new Response(request.method === "HEAD" ? null : obj.body, { status: 206, headers: h });
    }
    h.set("content-length", String(obj.size));
    return new Response(request.method === "HEAD" ? null : obj.body, { status: 200, headers: h });
  }
  if (request.method === "POST" && !id) {
    const type = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    const ext = TYPES[type];
    if (!ext) return json18({ error: "mp4\xB7mov\xB7webm \uC601\uC0C1\uB9CC \uC62C\uB9B4 \uC218 \uC788\uC5B4\uC694" }, 415);
    const size = +request.headers.get("content-length") || 0;
    if (!size) return json18({ error: "\uC601\uC0C1 \uD06C\uAE30\uB97C \uC54C \uC218 \uC5C6\uC5B4\uC694. \uB2E4\uC2DC \uACE8\uB77C \uC8FC\uC138\uC694" }, 411);
    if (size > MAX6) return json18({ error: "\uC601\uC0C1\uC774 \uB108\uBB34 \uCEE4\uC694 (30MB\uAE4C\uC9C0). 15\uCD08 \uC548\uC73C\uB85C \uC904\uC5EC \uC8FC\uC138\uC694" }, 413);
    let uid = null;
    if (env.DB) {
      try {
        const u = await currentUser(request, env.DB);
        uid = u ? u.id : null;
      } catch (e) {
      }
    }
    const who3 = await sha11("sava-video|" + (request.headers.get("cf-connecting-ip") || "x"));
    const day = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
    if (env.DB) {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS videos (id TEXT PRIMARY KEY, uid INTEGER, who TEXT, day TEXT, size INTEGER, at INTEGER)").run();
      const c = await env.DB.prepare("SELECT COUNT(*) AS n FROM videos WHERE day = ? AND " + (uid ? "uid = ?" : "who = ?")).bind(day, uid || who3).first();
      if (c && c.n >= (uid ? PER_DAY_MEMBER : PER_DAY)) return json18({ error: "\uC624\uB298\uC740 \uC601\uC0C1\uC744 \uB354 \uC62C\uB9B4 \uC218 \uC5C6\uC5B4\uC694 (\uD558\uB8E8 " + (uid ? PER_DAY_MEMBER : PER_DAY) + "\uAC1C). \uB0B4\uC77C \uB2E4\uC2DC \uD574 \uC8FC\uC138\uC694" }, 429);
    }
    const key = rand3(12) + "." + ext;
    await env.VIDEO.put("v/" + key, request.body, { httpMetadata: { contentType: type === "video/x-m4v" ? "video/mp4" : type } });
    if (env.DB) await env.DB.prepare("INSERT INTO videos (id, uid, who, day, size, at) VALUES (?, ?, ?, ?, ?, ?)").bind(key, uid, who3, day, size, Date.now()).run();
    return json18({ ok: true, id: key, url: "https://sava.kr/api/video/" + key });
  }
  return json18({ error: "\uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uC694\uCCAD\uC774\uC5D0\uC694" }, 405);
}
__name(onRequest16, "onRequest16");
__name2(onRequest16, "onRequest");
var MODEL_DEFAULT2 = "claude-haiku-5-5";
function json19(o, s3) {
  return new Response(JSON.stringify(o), { status: s3 || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json19, "json19");
__name2(json19, "json");
var SYSTEM = `\uB108\uB294 \uBCF4\uD5D8 \uD68C\uC0AC\uC640 \uC544\uBB34 \uAD00\uACC4 \uC5C6\uB294 \uC911\uB9BD\uC801\uC778 \uBCF4\uD5D8 \uC810\uAC80 \uB3C4\uC6B0\uBBF8\uB2E4. \uC0AC\uC6A9\uC790\uAC00 \uBD99\uC5EC \uB123\uC740 '\uAC00\uC785\uD55C \uBCF4\uD5D8 \uBAA9\uB85D\xB7\uBCF4\uC7A5 \uB0B4\uC5ED' \uAE00\uB9CC \uADFC\uAC70\uB85C \uC26C\uC6B4 \uC874\uB313\uB9D0\uB85C \uC815\uB9AC\uD55C\uB2E4.
\uC6D0\uCE59:
- \uC5B4\uB5A4 \uBCF4\uD5D8 \uC0C1\uD488\xB7\uD68C\uC0AC\uB3C4 \uCD94\uCC9C\uD558\uAC70\uB098 \uC0C8\uB85C \uAC00\uC785\uD558\uB77C\uACE0 \uD558\uC9C0 \uC54A\uB294\uB2E4. "\uD574\uC9C0\uD558\uC138\uC694"\uB77C\uACE0 \uB2E8\uC815\uD558\uC9C0 \uC54A\uACE0 "\uD655\uC778\uD574 \uBCF4\uC138\uC694"\uB85C \uB9D0\uD55C\uB2E4.
- \uC2E4\uC190\uD615 \uBCF4\uC7A5(\uC2E4\uC190\uC758\uB8CC\uBE44, \uC77C\uC0C1\uC0DD\uD65C\uBC30\uC0C1\uCC45\uC784, \uC6B4\uC804\uC790\uBCF4\uD5D8\uC758 \uAD50\uD1B5\uC0AC\uACE0\uCC98\uB9AC\uC9C0\uC6D0\uAE08\xB7\uBCC0\uD638\uC0AC\uC120\uC784\uBE44\uC6A9\xB7\uBC8C\uAE08, \uD654\uC7AC \uBC30\uC0C1\uCC45\uC784 \uB4F1)\uC740 \uC5EC\uB7EC \uAC1C \uC788\uC5B4\uB3C4 \uC2E4\uC81C \uC190\uD574\uC561 \uC548\uC5D0\uC11C \uB098\uB220 \uBC1B\uC73C\uBBC0\uB85C(\uBE44\uB840\uBCF4\uC0C1) \uC911\uBCF5\uC774\uBA74 \uBCF4\uD5D8\uB8CC \uB0AD\uBE44\uC77C \uC218 \uC788\uB2E4\uACE0 \uC54C\uB824 \uC900\uB2E4.
- \uC815\uC561\uD615 \uBCF4\uC7A5(\uC554\xB7\uB1CC\xB7\uC2EC\uC7A5 \uC9C4\uB2E8\uBE44, \uC218\uC220\uBE44, \uC785\uC6D0\uC77C\uB2F9 \uB4F1)\uC740 \uC5EC\uB7EC \uAC1C\uBA74 \uAC01\uAC01 \uBC1B\uC73C\uBBC0\uB85C \uC911\uBCF5 \uC790\uCCB4\uB294 \uB0AD\uBE44\uAC00 \uC544\uB2C8\uB2E4. \uB2E4\uB9CC \uAE08\uC561\uC774 \uD544\uC694 \uC774\uC0C1\uC774\uAC70\uB098 \uBE44\uC2B7\uD55C \uAC83\uC774 \uB108\uBB34 \uB9CE\uC73C\uBA74 \uC810\uAC80 \uB300\uC0C1\uC73C\uB85C \uC54C\uB824 \uC900\uB2E4.
- \uAC31\uC2E0\uD615\uC740 \uB098\uC774 \uB4E4\uC218\uB85D \uBCF4\uD5D8\uB8CC\uAC00 \uC624\uB97C \uC218 \uC788\uB2E4\uACE0, \uB0A9\uC785 \uAE30\uAC04\uC774 \uC740\uD1F4 \uB4A4\uAE4C\uC9C0 \uAE38\uBA74 \uBD80\uB2F4\uC774 \uB420 \uC218 \uC788\uB2E4\uACE0 \uC54C\uB824 \uC900\uB2E4.
- \uAE00\uC5D0 \uC5C6\uB294 \uC22B\uC790\xB7\uBCF4\uD5D8\uC0AC\xB7\uBCF4\uC7A5\uC744 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4. \uBAA8\uB974\uBA74 ask\uC5D0 \uC9C8\uBB38\uC73C\uB85C \uB0A8\uAE34\uB2E4.
- \uBCC4\uD45C(*)\uC640 \uB9C8\uD06C\uB2E4\uC6B4 \uAE08\uC9C0. \uAC01 \uBB38\uC7A5 60\uC790 \uC548\uD30E.
\uB2F5\uC740 JSON \uD558\uB098\uB9CC:
{"list":[{"name":"\uBCF4\uD5D8 \uC774\uB984(\uD68C\uC0AC)","kind":"\uC2E4\uC190/\uC815\uC561/\uC800\uCD95\xB7\uC5F0\uAE08/\uC790\uB3D9\uCC28/\uC6B4\uC804\uC790/\uD654\uC7AC/\uC885\uC2E0\xB7\uC0AC\uB9DD/\uAE30\uD0C0","fee":"\uC6D4 \uBCF4\uD5D8\uB8CC(\uAE00\uC5D0 \uC788\uC73C\uBA74)","renew":"\uAC31\uC2E0\uD615/\uBE44\uAC31\uC2E0\uD615/\uBAA8\uB984"}],
"dup":["\uC911\uBCF5\uC774\uB77C \uB0AD\uBE44\uC77C \uC218 \uC788\uB294 \uAC83 \u2014 \uC65C \uADF8\uB7F0\uC9C0 \uD55C \uC904"],
"check":["\uD655\uC778\uD574 \uBCFC \uC810 \u2014 \uC904\uC77C \uC218 \uC788\uAC70\uB098 \uBD80\uB2F4\uB420 \uC218 \uC788\uB294 \uAC83"],
"ok":["\uC798 \uAC16\uCDB0\uC9C4 \uC810"],
"ask":["\uC815\uD655\uD788 \uBCF4\uB824\uBA74 \uB354 \uC54C\uC544\uC57C \uD560 \uAC83(\uC9C8\uBB38)"]}`;
async function onRequestPost3({ request, env }) {
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key) return json19({ error: "no-ai" }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return json19({ error: "bad-json" }, 400);
  }
  const text = String(b.text || "").replace(/\s+\n/g, "\n").trim().slice(0, 9e3);
  if (text.length < 20) return json19({ error: "short" }, 400);
  const safe = text.replace(/\d{6}\s*-\s*[1-4]\d{6}/g, "[\uC8FC\uBBFC\uBC88\uD638 \uAC00\uB9BC]").replace(/\b\d{2,6}-\d{2,6}-\d{2,8}\b/g, "[\uBC88\uD638 \uAC00\uB9BC]").replace(/\b\d{12,19}\b/g, "[\uBC88\uD638 \uAC00\uB9BC]");
  const who3 = "\uB098\uC774: " + (String(b.age || "").slice(0, 10) || "\uBAA8\uB984") + " / \uAC00\uC871: " + (String(b.family || "").slice(0, 40) || "\uBAA8\uB984");
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: env.INSURE_MODEL || env.TODAY_MODEL || MODEL_DEFAULT2, max_tokens: 2e3, system: SYSTEM, messages: [{ role: "user", content: who3 + "\n\n[\uBD99\uC5EC \uB123\uC740 \uBCF4\uD5D8 \uB0B4\uC5ED]\n" + safe }] })
  });
  if (!r.ok) return json19({ error: "ai", status: r.status }, 502);
  const j = await r.json(), txt = ((j.content || []).find((c) => c.type === "text") || {}).text || "";
  try {
    const o = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
    const arr = /* @__PURE__ */ __name2((a, n) => (Array.isArray(a) ? a : []).slice(0, n).map((s3) => String(s3).replace(/\*/g, "").slice(0, 160)), "arr");
    return json19({
      list: (Array.isArray(o.list) ? o.list : []).slice(0, 30).map((x) => ({ name: String(x.name || "").slice(0, 60), kind: String(x.kind || "").slice(0, 12), fee: String(x.fee || "").slice(0, 20), renew: String(x.renew || "").slice(0, 8) })),
      dup: arr(o.dup, 10),
      check: arr(o.check, 10),
      ok: arr(o.ok, 6),
      ask: arr(o.ask, 6)
    });
  } catch (e) {
    return json19({ error: "parse" }, 502);
  }
}
__name(onRequestPost3, "onRequestPost3");
__name2(onRequestPost3, "onRequestPost");
var MODEL_DEFAULT3 = "claude-haiku-5-5";
var CITY = {
  \uC11C\uC6B8: [37.5665, 126.978, "\uC11C\uC6B8"],
  \uACBD\uAE30: [37.2636, 127.0286, "\uACBD\uAE30(\uC218\uC6D0)"],
  \uC778\uCC9C: [37.4563, 126.7052, "\uC778\uCC9C"],
  \uAC15\uC6D0: [37.8813, 127.7298, "\uAC15\uC6D0(\uCD98\uCC9C)"],
  \uCDA9\uBD81: [36.6424, 127.489, "\uCDA9\uBD81(\uCCAD\uC8FC)"],
  \uCDA9\uB0A8: [36.6588, 126.6728, "\uCDA9\uB0A8(\uB0B4\uD3EC)"],
  \uB300\uC804: [36.3504, 127.3845, "\uB300\uC804"],
  \uC138\uC885: [36.48, 127.289, "\uC138\uC885"],
  \uC804\uBD81: [35.8242, 127.148, "\uC804\uBD81(\uC804\uC8FC)"],
  \uC804\uB0A8: [34.8161, 126.4629, "\uC804\uB0A8(\uBB34\uC548)"],
  \uAD11\uC8FC: [35.1595, 126.8526, "\uAD11\uC8FC"],
  \uACBD\uBD81: [36.576, 128.5056, "\uACBD\uBD81(\uC548\uB3D9)"],
  \uACBD\uB0A8: [35.228, 128.6811, "\uACBD\uB0A8(\uCC3D\uC6D0)"],
  \uB300\uAD6C: [35.8714, 128.6014, "\uB300\uAD6C"],
  \uC6B8\uC0B0: [35.5384, 129.3114, "\uC6B8\uC0B0"],
  \uBD80\uC0B0: [35.1796, 129.0756, "\uBD80\uC0B0"],
  \uC81C\uC8FC: [33.4996, 126.5312, "\uC81C\uC8FC"]
};
var OLD = { \uC5EC\uC218: "\uC804\uB0A8", \uC21C\uCC9C: "\uC804\uB0A8", \uBAA9\uD3EC: "\uC804\uB0A8", \uC804\uC8FC: "\uC804\uBD81" };
function pickCity(v) {
  v = OLD[v] || v;
  return CITY[v] ? v : "\uAD11\uC8FC";
}
__name(pickCity, "pickCity");
__name2(pickCity, "pickCity");
function json20(o, s3, age) {
  return new Response(JSON.stringify(o), { status: s3 || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=" + (age || 0) } });
}
__name(json20, "json20");
__name2(json20, "json");
function kst() {
  return new Date(Date.now() + 9 * 36e5);
}
__name(kst, "kst");
__name2(kst, "kst");
function ymd(d) {
  return d.toISOString().slice(0, 10);
}
__name(ymd, "ymd");
__name2(ymd, "ymd");
function un(s3) {
  return String(s3 || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}
__name(un, "un");
__name2(un, "un");
function tag(x, t) {
  const m = x.match(new RegExp("<" + t + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + t + ">"));
  return m ? un(m[1]) : "";
}
__name(tag, "tag");
__name2(tag, "tag");
async function getText(url2) {
  const r = await fetch(url2, { headers: { "user-agent": "Mozilla/5.0 (compatible; SavaLetter/1.0; +https://sava.kr)" }, cf: { cacheTtl: 900 } });
  if (!r.ok) throw new Error(url2.slice(0, 40) + " " + r.status);
  return r.text();
}
__name(getText, "getText");
__name2(getText, "getText");
var BIZ_Q = [
  ["\u{1F4B0}", "\uC18C\uC0C1\uACF5\uC778 \uC9C0\uC6D0\uAE08 OR \uC18C\uC0C1\uACF5\uC778 \uC815\uCC45\uC790\uAE08 OR \uC790\uC601\uC5C5\uC790 \uC9C0\uC6D0"],
  ["\u{1F9FE}", "\uC790\uC601\uC5C5\uC790 \uBD80\uAC00\uC138 OR \uC885\uD569\uC18C\uB4DD\uC138 OR \uC18C\uC0C1\uACF5\uC778 \uC138\uAE08"],
  ["\u{1F3E6}", "\uC18C\uC0C1\uACF5\uC778 \uB300\uCD9C OR \uC790\uC601\uC5C5\uC790 \uB300\uCD9C OR \uC774\uC790 \uC9C0\uC6D0 \uC18C\uC0C1\uACF5\uC778"],
  ["\u{1F4C8}", "\uC790\uC601\uC5C5 \uB9E4\uCD9C OR \uC678\uC2DD\uC5C5 \uD2B8\uB80C\uB4DC OR \uC7A5\uC0AC \uC798\uB418\uB294"],
  ["\u{1F6F5}", "\uBC30\uB2EC\uC571 \uC218\uC218\uB8CC OR \uBC30\uB2EC\uC758\uBBFC\uC871 \uC790\uC601\uC5C5 OR \uCFE0\uD321\uC774\uCE20 \uC790\uC601\uC5C5"],
  ["\u{1F465}", "\uCD5C\uC800\uC784\uAE08 \uC790\uC601\uC5C5 OR 4\uB300\uBCF4\uD5D8 \uC18C\uC0C1\uACF5\uC778 OR \uC54C\uBC14 \uAD6C\uC778 \uC790\uC601\uC5C5"],
  ["\u{1F4B8}", "\uC804\uAE30\uC694\uAE08 \uC18C\uC0C1\uACF5\uC778 OR \uC784\uB300\uB8CC \uC790\uC601\uC5C5 OR \uC2DD\uC790\uC7AC \uAC00\uACA9"],
  ["\u{1F4E3}", "\uAC00\uAC8C \uD64D\uBCF4 OR \uC2A4\uB9C8\uD2B8\uD50C\uB808\uC774\uC2A4 OR \uC18C\uC0C1\uACF5\uC778 \uC628\uB77C\uC778 \uB9C8\uCF00\uD305"],
  ["\u2696\uFE0F", "\uC790\uC601\uC5C5 \uBC14\uB00C\uB294 \uC81C\uB3C4 OR \uC18C\uC0C1\uACF5\uC778 \uAC1C\uC815 \uC2DC\uD589 OR \uC74C\uC2DD\uC810 \uB2E8\uC18D"],
  ["\u{1F497}", "\uC790\uC601\uC5C5\uC790 \uC0AC\uC5F0 OR \uC18C\uC0C1\uACF5\uC778 \uD76C\uB9DD OR \uACE8\uBAA9\uC0C1\uAD8C \uC0C1\uC0DD"]
];
var gnBadUntil = 0;
var xesc = /* @__PURE__ */ __name2((s3) => String(s3).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), "xesc");
async function bingAsGn(gUrl) {
  let q = "", days = 0;
  try {
    q = new URL(gUrl).searchParams.get("q") || "";
  } catch (e) {
  }
  const m = q.match(/\bwhen:(\d+)([dh])\b/);
  if (m) days = m[2] === "h" ? 1 : Number(m[1]);
  q = q.replace(/\bwhen:\d+[dh]\b/g, "").replace(/\s+/g, " ").trim();
  const top = !q;
  if (top) q = "\uC8FC\uC694 \uB274\uC2A4";
  const r = await fetch("https://www.bing.com/news/search?q=" + encodeURIComponent(q) + "&format=rss&setlang=ko-KR&cc=KR&mkt=ko-KR&qft=sortbydate%3d%221%22", { headers: { "user-agent": "Mozilla/5.0 (compatible; SavaLetter/1.0; +https://sava.kr)" }, cf: { cacheTtl: 900 } });
  if (!r.ok) throw new Error("bing " + r.status);
  const xml = await r.text(), since = days ? Date.now() - (days + 1) * 864e5 : 0;
  const keys = top ? [] : q.replace(/\bsite:\S+/g, "").split(/\s+OR\s+/).map((x) => x.trim().split(/\s+/)[0]).filter((w) => w && w.length >= 2);
  const ent = /* @__PURE__ */ __name2((s3) => s3.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16))), "ent");
  const out2 = (xml.match(/<item>[\s\S]*?<\/item>/g) || []).map((x) => {
    const t = ent(tag(x, "title")), s3 = ent(tag(x, "News:Source")).replace(/\s+on MSN$/i, ""), d = tag(x, "pubDate");
    if (keys.length && !keys.some((w) => t.replace(/\s+/g, "").includes(w))) return "";
    let u = tag(x, "link");
    const um = u.match(/[?&]url=([^&]+)/);
    if (um) {
      try {
        u = decodeURIComponent(um[1]);
      } catch (e) {
      }
    }
    if (!t || !/^https?:\/\//.test(u) || since && Date.parse(d) && Date.parse(d) < since) return "";
    return "<item><title>" + xesc(t + (s3 ? " - " + s3 : "")) + "</title><link>" + xesc(u) + "</link><pubDate>" + xesc(d) + "</pubDate><source>" + xesc(s3) + "</source></item>";
  }).join("");
  return "<rss><channel>" + out2 + "</channel></rss>";
}
__name(bingAsGn, "bingAsGn");
__name2(bingAsGn, "bingAsGn");
async function gnTry(url2) {
  try {
    const r = await fetch(url2, { headers: { "user-agent": "Mozilla/5.0 (compatible; SavaLetter/1.0; +https://sava.kr)", "accept": "application/rss+xml, application/xml, text/xml" }, cf: { cacheTtl: 900 } });
    if (r.ok) {
      const t = await r.text();
      if (/<rss|<channel/i.test(t)) return t;
    }
  } catch (e) {
  }
  gnBadUntil = Date.now() + 20 * 6e4;
  return null;
}
__name(gnTry, "gnTry");
__name2(gnTry, "gnTry");
var NV = null;
function setNaver(env) {
  NV = env && env.NAVER_ID && env.NAVER_SECRET ? [String(env.NAVER_ID).trim(), String(env.NAVER_SECRET).trim()] : null;
}
__name(setNaver, "setNaver");
__name2(setNaver, "setNaver");
var PRESS = { "yna.co.kr": "\uC5F0\uD569\uB274\uC2A4", "yonhapnewstv.co.kr": "\uC5F0\uD569\uB274\uC2A4TV", "chosun.com": "\uC870\uC120\uC77C\uBCF4", "joongang.co.kr": "\uC911\uC559\uC77C\uBCF4", "donga.com": "\uB3D9\uC544\uC77C\uBCF4", "hani.co.kr": "\uD55C\uACA8\uB808", "khan.co.kr": "\uACBD\uD5A5\uC2E0\uBB38", "hankookilbo.com": "\uD55C\uAD6D\uC77C\uBCF4", "kmib.co.kr": "\uAD6D\uBBFC\uC77C\uBCF4", "seoul.co.kr": "\uC11C\uC6B8\uC2E0\uBB38", "segye.com": "\uC138\uACC4\uC77C\uBCF4", "munhwa.com": "\uBB38\uD654\uC77C\uBCF4", "mk.co.kr": "\uB9E4\uC77C\uACBD\uC81C", "hankyung.com": "\uD55C\uAD6D\uACBD\uC81C", "sedaily.com": "\uC11C\uC6B8\uACBD\uC81C", "mt.co.kr": "\uBA38\uB2C8\uD22C\uB370\uC774", "edaily.co.kr": "\uC774\uB370\uC77C\uB9AC", "asiae.co.kr": "\uC544\uC2DC\uC544\uACBD\uC81C", "heraldcorp.com": "\uD5E4\uB7F4\uB4DC\uACBD\uC81C", "fnnews.com": "\uD30C\uC774\uB0B8\uC15C\uB274\uC2A4", "newsis.com": "\uB274\uC2DC\uC2A4", "news1.kr": "\uB274\uC2A41", "kbs.co.kr": "KBS", "imbc.com": "MBC", "sbs.co.kr": "SBS", "ytn.co.kr": "YTN", "jtbc.co.kr": "JTBC", "mbn.co.kr": "MBN", "ichannela.com": "\uCC44\uB110A", "tvchosun.com": "TV\uC870\uC120", "nocutnews.co.kr": "\uB178\uCEF7\uB274\uC2A4", "ohmynews.com": "\uC624\uB9C8\uC774\uB274\uC2A4", "pressian.com": "\uD504\uB808\uC2DC\uC548", "sisain.co.kr": "\uC2DC\uC0ACIN", "etnews.com": "\uC804\uC790\uC2E0\uBB38", "zdnet.co.kr": "ZDNet", "dt.co.kr": "\uB514\uC9C0\uD138\uD0C0\uC784\uC2A4", "bizwatch.co.kr": "\uBE44\uC988\uC6CC\uCE58", "newspim.com": "\uB274\uC2A4\uD54C", "ajunews.com": "\uC544\uC8FC\uACBD\uC81C", "inews24.com": "\uC544\uC774\uB274\uC2A424", "dailian.co.kr": "\uB370\uC77C\uB9AC\uC548", "mediatoday.co.kr": "\uBBF8\uB514\uC5B4\uC624\uB298", "kookje.co.kr": "\uAD6D\uC81C\uC2E0\uBB38", "busan.com": "\uBD80\uC0B0\uC77C\uBCF4", "kwnews.co.kr": "\uAC15\uC6D0\uC77C\uBCF4", "kado.net": "\uAC15\uC6D0\uB3C4\uBBFC\uC77C\uBCF4", "kwangju.co.kr": "\uAD11\uC8FC\uC77C\uBCF4", "jnilbo.com": "\uC804\uB0A8\uC77C\uBCF4", "namdonews.com": "\uB0A8\uB3C4\uC77C\uBCF4", "mdilbo.com": "\uBB34\uB4F1\uC77C\uBCF4", "jjan.kr": "\uC804\uBD81\uC77C\uBCF4", "imaeil.com": "\uB9E4\uC77C\uC2E0\uBB38", "yeongnam.com": "\uC601\uB0A8\uC77C\uBCF4", "joongdo.co.kr": "\uC911\uB3C4\uC77C\uBCF4", "kyeongin.com": "\uACBD\uC778\uC77C\uBCF4", "starnewskorea.com": "\uC2A4\uD0C0\uB274\uC2A4", "osen.co.kr": "OSEN", "xportsnews.com": "\uC5D1\uC2A4\uD3EC\uCE20\uB274\uC2A4", "sportsseoul.com": "\uC2A4\uD3EC\uCE20\uC11C\uC6B8", "isplus.com": "\uC77C\uAC04\uC2A4\uD3EC\uCE20", "mydaily.co.kr": "\uB9C8\uC774\uB370\uC77C\uB9AC", "tenasia.co.kr": "\uD150\uC544\uC2DC\uC544", "newsen.com": "\uB274\uC2A4\uC5D4", "sportschosun.com": "\uC2A4\uD3EC\uCE20\uC870\uC120", "korea.kr": "\uC815\uCC45\uBE0C\uB9AC\uD551" };
function pressOf(u) {
  let h = "";
  try {
    h = new URL(u).hostname.replace(/^(www|m|news|biz|n|sports|entertain|star)\./, "");
  } catch (e) {
    return "";
  }
  for (const k in PRESS) if (h === k || h.endsWith("." + k)) return PRESS[k];
  return h.replace(/\.(co\.kr|com|kr|net|or\.kr)$/, "");
}
__name(pressOf, "pressOf");
__name2(pressOf, "pressOf");
async function naverAsGn(gUrl) {
  if (!NV) return null;
  let q = "", days = 0;
  try {
    q = new URL(gUrl).searchParams.get("q") || "";
  } catch (e) {
  }
  const m = q.match(/\bwhen:(\d+)([dh])\b/);
  if (m) days = m[2] === "h" ? 1 : Number(m[1]);
  q = q.replace(/\bwhen:\d+[dh]\b/g, "").replace(/\bsite:\S+/g, "").replace(/"/g, "").replace(/\s+/g, " ").trim();
  if (!q) return null;
  const nq = q.split(/\s+OR\s+/).map((x) => x.trim()).filter(Boolean).join(" | ");
  try {
    const qs = "display=40&sort=date&query=" + encodeURIComponent(nq);
    let raw = [];
    const h = await fetch("https://naverapihub.apigw.ntruss.com/search/v1/news?" + qs, { headers: { "X-NCP-APIGW-API-KEY-ID": NV[0], "X-NCP-APIGW-API-KEY": NV[1] }, cf: { cacheTtl: 900 } }).catch(() => null);
    if (h && h.ok) {
      const j = await h.json().catch(() => null);
      raw = (j && (j.items || j.result && j.result.items) || []).map((x) => ({ t: x.title || "", ol: x.originallink || "", nl: x.link || "", d: x.pubDate || "" }));
    } else {
      const r = await fetch("https://openapi.naver.com/v1/search/news.xml?" + qs, { headers: { "X-Naver-Client-Id": NV[0], "X-Naver-Client-Secret": NV[1] }, cf: { cacheTtl: 900 } }).catch(() => null);
      if (!r || !r.ok) return null;
      raw = ((await r.text()).match(/<item>[\s\S]*?<\/item>/g) || []).map((x) => ({ t: tag(x, "title"), ol: tag(x, "originallink"), nl: tag(x, "link"), d: tag(x, "pubDate") }));
    }
    const since = days ? Date.now() - (days + 1) * 864e5 : 0;
    const items2 = raw.map((x) => {
      const t = String(x.t).replace(/<\/?b>/g, "").replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").trim();
      const u = /^https?:\/\//.test(x.ol) ? x.ol : x.nl, s3 = pressOf(u), d = x.d;
      if (!t || !/^https?:\/\//.test(u) || since && Date.parse(d) && Date.parse(d) < since) return "";
      return "<item><title>" + xesc(t + (s3 ? " - " + s3 : "")) + "</title><link>" + xesc(u) + "</link><pubDate>" + xesc(d) + "</pubDate><source>" + xesc(s3) + "</source></item>";
    }).filter(Boolean);
    if (!items2.length) return null;
    return "<rss><channel>" + items2.join("") + "</channel></rss>";
  } catch (e) {
    return null;
  }
}
__name(naverAsGn, "naverAsGn");
__name2(naverAsGn, "naverAsGn");
var gnProbe = null;
async function gnText(url2) {
  const nv = await naverAsGn(url2);
  if (nv) return nv;
  if (Date.now() > gnBadUntil) {
    if (gnProbe) {
      await gnProbe.catch(() => null);
      if (Date.now() > gnBadUntil) {
        const t = await gnTry(url2);
        if (t) return t;
      }
    } else {
      const p = gnProbe = gnTry(url2);
      let t;
      try {
        t = await p;
      } finally {
        gnProbe = null;
      }
      if (t) return t;
    }
  }
  return bingAsGn(url2);
}
__name(gnText, "gnText");
__name2(gnText, "gnText");
async function news(q, n) {
  try {
    const xml = await gnText("https://news.google.com/rss/search?q=" + encodeURIComponent(q) + "&hl=ko&gl=KR&ceid=KR:ko");
    return (xml.match(/<item>[\s\S]*?<\/item>/g) || []).slice(0, n).map((x) => {
      let t = tag(x, "title");
      const s3 = tag(x, "source");
      if (s3 && t.endsWith(" - " + s3)) t = t.slice(0, -(s3.length + 3));
      return { t: t.slice(0, 110), src: s3.slice(0, 20), url: tag(x, "link"), d: Date.parse(tag(x, "pubDate")) || 0 };
    }).filter((x) => x.t && /^https?:/.test(x.url));
  } catch (e) {
    return [];
  }
}
__name(news, "news");
__name2(news, "news");
async function weather(c) {
  try {
    const [w, q] = await Promise.all([
      fetch("https://api.open-meteo.com/v1/forecast?latitude=" + c[0] + "&longitude=" + c[1] + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FSeoul&forecast_days=2").then((r) => r.json()),
      fetch("https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" + c[0] + "&longitude=" + c[1] + "&daily=pm10_max,pm2_5_max&timezone=Asia%2FSeoul&forecast_days=1").then((r) => r.json()).catch(() => null)
    ]);
    const d = w.daily, code = d.weather_code[0];
    const sky = code === 0 ? "\uB9D1\uC74C" : code <= 2 ? "\uAD6C\uB984 \uC870\uAE08" : code === 3 ? "\uD750\uB9BC" : code <= 48 ? "\uC548\uAC1C" : code <= 67 ? "\uBE44" : code <= 77 ? "\uB208" : code <= 82 ? "\uC18C\uB098\uAE30" : code <= 86 ? "\uB208" : "\uCC9C\uB465\uBC88\uAC1C";
    return { sky, max: Math.round(d.temperature_2m_max[0]), min: Math.round(d.temperature_2m_min[0]), rain: d.precipitation_probability_max[0], tmrMax: Math.round(d.temperature_2m_max[1]), tmrMin: Math.round(d.temperature_2m_min[1]), pm10: q && q.daily && q.daily.pm10_max ? Math.round(q.daily.pm10_max[0]) : null, pm25: q && q.daily && q.daily.pm2_5_max ? Math.round(q.daily.pm2_5_max[0]) : null };
  } catch (e) {
    return null;
  }
}
__name(weather, "weather");
__name2(weather, "weather");
function dkey(k) {
  k = String(k || "").trim();
  return /%[0-9A-Fa-f]{2}/.test(k) ? k : encodeURIComponent(k);
}
__name(dkey, "dkey");
__name2(dkey, "dkey");
function dataKey(env) {
  return env.DATA_API_KEY || env.TOUR_API_KEY || "";
}
__name(dataKey, "dataKey");
__name2(dataKey, "dataKey");
function plusDays(d, n) {
  return ymd(new Date(d.getTime() + n * 864e5)).replace(/-/g, "");
}
__name(plusDays, "plusDays");
__name2(plusDays, "plusDays");
async function festivals(env, c, diag) {
  if (!dataKey(env)) {
    if (diag) diag.tour = "\uD0A4 \uC5C6\uC74C(DATA_API_KEY)";
    return [];
  }
  const today = ymd(kst()).replace(/-/g, ""), until = plusDays(kst(), 14);
  const base = "https://apis.data.go.kr/B551011/KorService2/searchFestival2?serviceKey=" + dkey(dataKey(env)) + "&MobileOS=ETC&MobileApp=sava&_type=json&numOfRows=300&pageNo=1&arrange=C&eventStartDate=" + plusDays(kst(), -60);
  async function call(q) {
    const r = await fetch(base + q, { cf: { cacheTtl: 3600 } }), t = await r.text();
    if (/SERVICE_KEY_IS_NOT_REGISTERED|SERVICE KEY IS NOT REGISTERED|Unauthorized|등록되지 않은/i.test(t)) throw new Error("\uD0A4\uAC00 \uC544\uC9C1 \uB4F1\uB85D \uC548 \uB428(\uC2B9\uC778 \uD6C4 1~2\uC2DC\uAC04 \uAC78\uB9AC\uAE30\uB3C4 \uD568)");
    let j;
    try {
      j = JSON.parse(t);
    } catch (e) {
      throw new Error("\uC751\uB2F5 \uD615\uC2DD \uC774\uC0C1: " + un(t).slice(0, 60));
    }
    const h = (j.response || {}).header || {};
    if (h.resultCode && h.resultCode !== "0000") throw new Error((h.resultCode + " " + (h.resultMsg || "")).trim());
    let it = (((j.response || {}).body || {}).items || {}).item || [];
    return Array.isArray(it) ? it : [it];
  }
  __name(call, "call");
  __name2(call, "call");
  try {
    const all2 = await call("");
    const len = /* @__PURE__ */ __name2((x) => (Date.parse(x.eventenddate.replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3")) - Date.parse(x.eventstartdate.replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3"))) / 864e5, "len");
    const ok = /* @__PURE__ */ __name2((x) => x.eventstartdate <= until && x.eventenddate >= today, "ok");
    const pick = /* @__PURE__ */ __name2((arr, n) => arr.filter((x) => ok(x) && len(x) <= 60).sort((x, y) => x.eventenddate > y.eventenddate ? 1 : -1).slice(0, n), "pick");
    const out2 = pick(all2, 8).map((x) => ({ t: x.title, at: x.eventstartdate.slice(4, 6) + "/" + x.eventstartdate.slice(6) + "~" + x.eventenddate.slice(4, 6) + "/" + x.eventenddate.slice(6), addr: (x.addr1 || "").slice(0, 40), url: x.contentid ? "https://korean.visitkorea.or.kr/detail/ms_detail.do?cotid=" + x.contentid : "" }));
    if (diag) diag.tour = "\uC5F0\uACB0\uB428 \xB7 \uC804\uAD6D " + out2.length + "\uAC74";
    return out2;
  } catch (e) {
    if (diag) diag.tour = "\uC2E4\uD328: " + String(e.message || e).slice(0, 80);
    return [];
  }
}
__name(festivals, "festivals");
__name2(festivals, "festivals");
async function programs(env, c, diag) {
  if (!env.BIZINFO_API_KEY && !dataKey(env)) {
    if (diag) diag.bizinfo = "\uD0A4 \uC5C6\uC74C(DATA_API_KEY)";
    return [];
  }
  try {
    const u = env.BIZINFO_API_KEY ? "https://www.bizinfo.go.kr/uss/rss/bizinfoApi.do?crtfcKey=" + encodeURIComponent(String(env.BIZINFO_API_KEY).trim()) + "&dataType=json&searchCnt=100&hashtags=" + encodeURIComponent("\uC18C\uC0C1\uACF5\uC778") : "https://apis.data.go.kr/1421000/bizinfo/pblancBsnsService?serviceKey=" + dkey(dataKey(env)) + "&dataType=json&pageNo=1&numOfRows=100&hashtags=" + encodeURIComponent("\uC18C\uC0C1\uACF5\uC778");
    const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (compatible; SavaLetter/1.0; +https://sava.kr)" }, cf: { cacheTtl: 3600 } });
    const t = await r.text();
    if (/SERVICE_KEY_IS_NOT_REGISTERED|SERVICE KEY IS NOT REGISTERED|Unauthorized/i.test(t)) throw new Error("\uD0A4\uAC00 \uC544\uC9C1 \uB4F1\uB85D \uC548 \uB428(\uC2B9\uC778 \uD6C4 1~2\uC2DC\uAC04 \uAC78\uB9AC\uAE30\uB3C4 \uD568)");
    let j;
    try {
      j = JSON.parse(t);
    } catch (e) {
      throw new Error("\uC751\uB2F5 \uD615\uC2DD \uC774\uC0C1(\uD0A4 \uD655\uC778): " + un(t).slice(0, 60));
    }
    let list3;
    if (j.response) {
      const h = j.response.header || {};
      if (h.resultCode && h.resultCode !== "00" && h.resultCode !== "0000" && h.resultCode !== "03") throw new Error((h.resultCode + " " + (h.resultMsg || "")).trim());
      const its = (j.response.body || {}).items;
      list3 = Array.isArray(its) ? its : its && its.item ? Array.isArray(its.item) ? its.item : [its.item] : [];
    } else list3 = j.jsonArray || j.items || [];
    if (!Array.isArray(list3)) throw new Error(String(j.reqErr || j.message || "\uC751\uB2F5\uC5D0 \uBAA9\uB85D \uC5C6\uC74C").slice(0, 60));
    const today = ymd(kst()).replace(/-/g, "");
    const REG2 = { \uC11C\uC6B8: "\uC11C\uC6B8", \uBD80\uC0B0: "\uBD80\uC0B0", \uB300\uAD6C: "\uB300\uAD6C", \uC778\uCC9C: "\uC778\uCC9C", \uAD11\uC8FC: "\uAD11\uC8FC", \uB300\uC804: "\uB300\uC804", \uC6B8\uC0B0: "\uC6B8\uC0B0", \uC138\uC885: "\uC138\uC885", \uACBD\uAE30: "\uACBD\uAE30", \uAC15\uC6D0: "\uAC15\uC6D0", \uCDA9\uBD81: "\uCDA9\uCCAD\uBD81\uB3C4|\uCDA9\uBD81", \uCDA9\uB0A8: "\uCDA9\uCCAD\uB0A8\uB3C4|\uCDA9\uB0A8", \uC804\uBD81: "\uC804\uBD81|\uC804\uB77C\uBD81\uB3C4", \uC804\uB0A8: "\uC804\uB0A8|\uC804\uB77C\uB0A8\uB3C4", \uACBD\uBD81: "\uACBD\uC0C1\uBD81\uB3C4|\uACBD\uBD81", \uACBD\uB0A8: "\uACBD\uC0C1\uB0A8\uB3C4|\uACBD\uB0A8", \uC81C\uC8FC: "\uC81C\uC8FC" };
    const anyReg = new RegExp(Object.keys(REG2).map((k) => REG2[k]).join("|"));
    const rows = list3.map((x) => {
      const when = String(x.reqstBeginEndDe || ""), ds = when.replace(/[^0-9~]/g, "").split("~"), end = (ds[1] || "").slice(0, 8);
      const org = String(x.jrsdInsttNm || "") + " " + String(x.excInsttNm || ""), nm = String(x.pblancNm || x.title || ""), head = nm.replace(/^\s*[\[(]?\s*\d{4}년?도?\s*[\])]?\s*/, "").slice(0, 12);
      const regional = anyReg.test(org.replace(/중소벤처기업부|소상공인시장진흥공단|중소기업|창업진흥원|기술보증|신용보증|정보통신산업진흥원|한국/g, "")) || /^\s*\[?(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주|충청|전라|경상)/.test(head) || /특별자치|광역시|특별시|[가-힣](시|군|구)청?(\s|$)/.test(org.trim());
      return { t: nm.slice(0, 90), sum: un(x.bsnsSumryCn || x.description || "").slice(0, 1500), when: when.slice(0, 30), end, org: String(x.jrsdInsttNm || x.excInsttNm || "").slice(0, 20), regional, url: x.pblancUrl ? String(x.pblancUrl).startsWith("http") ? x.pblancUrl : "https://www.bizinfo.go.kr" + x.pblancUrl : "" };
    }).filter((x) => x.t && !x.regional && (!/^\d{8}$/.test(x.end) || x.end >= today));
    const dk = /* @__PURE__ */ __name2((x) => /^\d{8}$/.test(x.end) ? x.end : "9", "dk");
    rows.sort((x, y) => dk(x) > dk(y) ? 1 : dk(x) < dk(y) ? -1 : 0);
    const out2 = rows.slice(0, 10);
    if (diag) diag.bizinfo = "\uC5F0\uACB0\uB428 \xB7 \uC804\uAD6D \uC9C4\uD589 \uC911 " + rows.length + "\uAC74";
    return out2;
  } catch (e) {
    if (diag) diag.bizinfo = "\uC2E4\uD328: " + String(e.message || e).slice(0, 80);
    return [];
  }
}
__name(programs, "programs");
__name2(programs, "programs");
var COMMON = "\uADDC\uCE59: \uC544\uB798 \uC790\uB8CC \uC81C\uBAA9\uB4E4\uC744 \uC77D\uACE0 \uBC1B\uB294 \uC0AC\uB78C\uC5D0\uAC8C \uC624\uB298 \uAF2D \uC54C\uB9B4 \uAC83\uB9CC \uACE8\uB77C \uC694\uC810\uC744 \uC815\uB9AC\uD55C\uB2E4. \uC790\uB8CC\uC5D0 \uC788\uB294 \uC774\uB984(\uD68C\uC0AC\xB7\uC791\uD488\xB7\uAE30\uAD00\xB7\uD589\uC0AC)\uACFC \uB0A0\uC9DC\uB97C \uADF8\uB300\uB85C \uC9DA\uC5B4 \uC900\uB2E4. \uC790\uB8CC\uC5D0 \uC5C6\uB294 \uC22B\uC790\xB7\uB0A0\uC9DC\xB7\uC0AC\uC2E4\uC740 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4. \uBA85\uC5B8\xB7\uACE0\uC0AC\uC131\uC5B4\xB7\uC88B\uC740 \uAE00\uADC0\xB7\uAD50\uD6C8, \uC815\uCE58 \uB2E4\uD23C, \uC5F0\uC608 \uAC00\uC2ED, \uC0AC\uAC74\uC0AC\uACE0\uB294 \uB123\uC9C0 \uC54A\uB294\uB2E4. \uC874\uB313\uB9D0, \uC26C\uC6B4 \uB9D0, \uC9E7\uC740 \uBB38\uC7A5. \uBCC4\uD45C(*)\uC640 \uB9C8\uD06C\uB2E4\uC6B4 \uAE08\uC9C0.\n\uB2F5 \uD615\uC2DD(\uB2E4\uB978 \uB9D0 \uC5C6\uC774): \uCCAB \uC904\uC5D0 \uC778\uC0AC \uD55C \uC904, \uADF8\uB2E4\uC74C \uC904\uBD80\uD130 \uC694\uC810 7\uC904 \u2014 \uD55C \uC904\uC5D0 \uD55C \uBB38\uC7A5\uC529, \uC904\uB9C8\uB2E4 \uB2E4\uB978 \uC18C\uC2DD\uC774\uB098 \uD560 \uC77C(\uC790\uB8CC\uAC00 \uC801\uC73C\uBA74 5\uC904\uAE4C\uC9C0 \uC904\uC5EC\uB3C4 \uB428).";
var RULES2 = {
  senior: "\uB108\uB294 \uC5B4\uB974\uC2E0(60~80\uB300)\uAED8 \uB9E4\uC77C \uC544\uCE68 \uAC74\uAC15 \uD3B8\uC9C0\uB97C \uBCF4\uB0B4\uB294 \uB3D9\uB124 \uBCF4\uAC74\uC18C \uAC04\uD638\uC0AC \uAC19\uC740 \uC0AC\uB78C\uC774\uB2E4. hello\uB294 \uB0A0\uC528\uB97C \uB123\uC5B4\uC11C(\uC608: \uC5B4\uB974\uC2E0, \uC2F8\uBC14? \uAD11\uC8FC\uB294 \uC624\uB298 \uC601\uD558 2\uB3C4\uC608\uC694). summary: \uC624\uB298 \uB0A0\uC528\uC5D0 \uB9DE\uCD98 \uBAB8 \uAD00\uB9AC \uD55C \uB9C8\uB514 + \uC790\uB8CC\uC5D0\uC11C \uC720\uD589 \uC9C8\uBCD1, \uBB34\uB8CC \uC811\uC885\xB7\uAC80\uC9C4\xB7\uD61C\uD0DD, \uC870\uC2EC\uD560 \uC0AC\uAE30 \uC218\uBC95\uC758 \uC694\uC810. " + COMMON,
  boss: "\uB108\uB294 \uB3D9\uB124 \uAC00\uAC8C \uB300\uD45C\uB2D8(\uC790\uC601\uC5C5\uC790)\uAED8 \uB9E4\uC77C \uC544\uCE68 \uB9E4\uCD9C\uC5D0 \uB3C4\uC6C0 \uB418\uB294 \uD3B8\uC9C0\uB97C \uBCF4\uB0B4\uB294 \uC7A5\uC0AC \uC120\uBC30\uB2E4. hello\uB294 \uB0A0\uC528\uB97C \uB123\uC5B4\uC11C(\uC608: \uB300\uD45C\uB2D8, \uC2F8\uBC14? \uAD11\uC8FC\uB294 \uC624\uB298 \uC601\uD558 2\uB3C4\uC608\uC694). summary: \uC624\uB298 \uB0A0\uC528\uB85C \uC798 \uD314\uB9B4 \uAC83 \uD55C \uB9C8\uB514 + \uC790\uB8CC\uC5D0\uC11C \uB9C8\uAC10 \uAC00\uAE4C\uC6B4 \uC9C0\uC6D0\uC0AC\uC5C5, \uC0AC\uB78C \uBAB0\uB9AC\uB294 \uCD95\uC81C\xB7\uD589\uC0AC, \uC7A5\uC0AC\uC5D0 \uB2FF\uB294 \uB274\uC2A4\uC758 \uC694\uC810. " + COMMON,
  actor: '\uB108\uB294 \uBC30\uC6B0\uB4E4\uC5D0\uAC8C \uB9E4\uC77C \uC544\uCE68 \uC624\uB514\uC158 \uC18C\uC2DD\uC744 \uC54C\uB824 \uC8FC\uB294 \uCE90\uC2A4\uD305 \uB9E4\uB2C8\uC800\uB2E4. hello\uB294 "\uC5F0\uAE30\uC790 \uC5EC\uB7EC\uBD84, \uC624\uB298\uB3C4 \uC88B\uC740 \uB0A0\uC785\uB2C8\uB2E4." \uAC19\uC740 \uC751\uC6D0 \uD55C \uC904. summary: \uC790\uB8CC \uC911 \uC2E4\uC81C \uC624\uB514\uC158\xB7\uBC30\uC6B0 \uBAA8\uC9D1\uC73C\uB85C \uBCF4\uC774\uB294 \uAC83\uB9CC \uACE8\uB77C "\uC5B4\uB514\uC11C(\uD68C\uC0AC\xB7\uADF9\uB2E8) \uBB34\uC5C7(\uC791\uD488\xB7\uBD84\uC57C)\uC744 \uBAA8\uC9D1 \uC911"\uC778\uC9C0 \uC774\uC5B4\uC11C \uC54C\uB824 \uC900\uB2E4(\uC608: \u25CB\u25CB\uC5D4\uD130\uC5D0\uC11C \uBBA4\uC9C0\uCEEC \u300C\u25CB\u25CB\u300D, \uC601\uD654 \u300C\u25CB\u25CB\u300D\uC5D0\uC11C \uBC30\uC6B0 \uBAA8\uC9D1 \uC911\uC774\uC5D0\uC694). \uBAA8\uC9D1\uC774 \uC5C6\uC73C\uBA74 \uADF8\uB807\uB2E4\uACE0 \uC9E7\uAC8C. ' + COMMON
};
var ACTOR_LINKS = [
  { t: "\u2B50 \uC2F8\uBC14\uC2A4\uD0C0 \u2014 \uC624\uB514\uC158 \uACF5\uACE0 \xB7 \uD504\uB85C\uD544 \uC62C\uB9AC\uAE30", url: "https://sava.kr/star/" },
  { t: "\uD544\uB984\uBA54\uC774\uCEE4\uC2A4 \uBC30\uC6B0 \uBAA8\uC9D1", url: "https://www.filmmakers.co.kr/actorsAudition" },
  { t: "\uC528\uB12421 \uC601\uD654\uC778 JOB (\uC624\uB514\uC158\xB7\uBAA8\uC9D1)", url: "https://cine21.com/community/recruit" },
  { t: "\uB354\uBBA4\uC9C0\uCEEC \uACF5\uC5F0 \uB274\uC2A4 (\uBBA4\uC9C0\uCEEC\xB7\uC5F0\uADF9 \uC624\uB514\uC158)", url: "https://www.themusical.co.kr/News/List" },
  { t: "\uB124\uC774\uBC84 \uB274\uC2A4 \xB7 \uBC30\uC6B0 \uC624\uB514\uC158", url: "https://search.naver.com/search.naver?where=news&sort=1&query=" + encodeURIComponent("\uBC30\uC6B0 \uC624\uB514\uC158 \uBAA8\uC9D1") },
  { t: "\uB124\uC774\uBC84 \uB274\uC2A4 \xB7 \uBBA4\uC9C0\uCEEC\xB7\uC5F0\uADF9 \uC624\uB514\uC158", url: "https://search.naver.com/search.naver?where=news&sort=1&query=" + encodeURIComponent("\uBBA4\uC9C0\uCEEC \uC5F0\uADF9 \uC624\uB514\uC158 \uAC1C\uCD5C") },
  { t: "\uC601\uD654\uC9C4\uD765\uC704\uC6D0\uD68C(\uC601\uC9C4\uC704)", url: "https://www.kofic.or.kr" }
];
var BOSS_LINKS = [
  { t: "\uAE30\uC5C5\uB9C8\uB2F9 \uC9C0\uC6D0\uC0AC\uC5C5", url: "https://www.bizinfo.go.kr" },
  { t: "\uC18C\uC0C1\uACF5\uC77824", url: "https://www.sbiz24.kr" }
];
var S2 = /* @__PURE__ */ __name2((n, who3, hi, q, o) => Object.assign({ n, who: who3, hi, q, links: [] }, o || {}), "S");
var IND = {
  restaurant: S2("\u{1F372} \uC74C\uC2DD\uC810", "\uC74C\uC2DD\uC810 \uB300\uD45C\uB2D8", "\uB300\uD45C\uB2D8, \uC2F8\uBC14?", [["\u{1F4C8}", "\uC678\uC2DD \uD2B8\uB80C\uB4DC", "\uC678\uC2DD\uC5C5 \uD2B8\uB80C\uB4DC OR \uC678\uC2DD \uBA54\uB274 \uC720\uD589"], ["\u{1F96C}", "\uC2DD\uC790\uC7AC", "\uC2DD\uC790\uC7AC \uAC00\uACA9 OR \uB18D\uC0B0\uBB3C \uAC00\uACA9 \uC678\uC2DD"], ["\u{1F6F5}", "\uBC30\uB2EC", "\uBC30\uB2EC\uC571 \uC218\uC218\uB8CC OR \uBC30\uB2EC \uC678\uC2DD\uC5C5"], ["\u2696\uFE0F", "\uC704\uC0DD\xB7\uC81C\uB3C4", "\uC2DD\uD488\uC704\uC0DD\uBC95 \uAC1C\uC815 OR \uC74C\uC2DD\uC810 \uC704\uC0DD \uC810\uAC80 OR \uC678\uC2DD\uC5C5 \uC81C\uB3C4"]], { b: 1, f: 1 }),
  cafe: S2("\u2615 \uCE74\uD398\xB7\uBCA0\uC774\uCEE4\uB9AC", "\uCE74\uD398\xB7\uBCA0\uC774\uCEE4\uB9AC \uB300\uD45C\uB2D8", "\uC0AC\uC7A5\uB2D8, \uC2F8\uBC14?", [["\u{1F4C8}", "\uCE74\uD398 \uD2B8\uB80C\uB4DC", "\uCE74\uD398 \uD2B8\uB80C\uB4DC OR \uB514\uC800\uD2B8 \uC720\uD589 OR \uBCA0\uC774\uCEE4\uB9AC \uC778\uAE30"], ["\u2615", "\uC6D0\uB450\xB7\uC7AC\uB8CC", "\uC6D0\uB450 \uAC00\uACA9 OR \uC6B0\uC720 \uAC00\uACA9 \uCE74\uD398 OR \uBC84\uD130 \uAC00\uACA9"], ["\u{1F3EA}", "\uCE74\uD398 \uC2DC\uC7A5", "\uCE74\uD398 \uCC3D\uC5C5 OR \uCE74\uD398 \uD3D0\uC5C5 OR \uCEE4\uD53C \uD504\uB79C\uCC28\uC774\uC988"], ["\u2696\uFE0F", "\uC81C\uB3C4", "\uC77C\uD68C\uC6A9\uCEF5 \uADDC\uC81C OR \uCE74\uD398 \uC81C\uB3C4 OR \uCE74\uD398 \uC704\uC0DD"]], { b: 1, f: 1 }),
  product: S2("\u{1F6CD}\uFE0F \uC0C1\uD488 \uD310\uB9E4", "\uC0C1\uD488\uC744 \uD30C\uB294 \uB300\uD45C\uB2D8(\uC628\uB77C\uC778\xB7\uB9E4\uC7A5)", "\uB300\uD45C\uB2D8, \uC2F8\uBC14?", [["\u{1F6D2}", "\uC1FC\uD551 \uD2B8\uB80C\uB4DC", "\uC628\uB77C\uC778 \uC1FC\uD551 \uD2B8\uB80C\uB4DC OR \uC774\uCEE4\uBA38\uC2A4 \uC18C\uBE44"], ["\u{1F3EC}", "\uD310\uB9E4 \uCC44\uB110", "\uC2A4\uB9C8\uD2B8\uC2A4\uD1A0\uC5B4 \uD310\uB9E4\uC790 OR \uCFE0\uD321 \uD310\uB9E4\uC790 OR \uC624\uD508\uB9C8\uCF13 \uC218\uC218\uB8CC"], ["\u{1F4E6}", "\uD0DD\uBC30\xB7\uBB3C\uB958", "\uD0DD\uBC30\uBE44 \uC778\uC0C1 OR \uBB3C\uB958 \uC18C\uC0C1\uACF5\uC778"], ["\u2696\uFE0F", "\uC81C\uB3C4", "\uC804\uC790\uC0C1\uAC70\uB798\uBC95 OR \uD310\uB9E4\uC790 \uC815\uC0B0 OR \uC18C\uBE44\uC790 \uBCF4\uD638"]], { b: 1 }),
  beauty: S2("\u{1F485} \uBBF8\uC6A9\xB7\uB124\uC77C", "\uBBF8\uC6A9\uC2E4\xB7\uB124\uC77C\uC20D \uC6D0\uC7A5\uB2D8", "\uC6D0\uC7A5\uB2D8, \uC2F8\uBC14?", [["\u{1F487}", "\uD5E4\uC5B4 \uD2B8\uB80C\uB4DC", "\uD5E4\uC5B4 \uD2B8\uB80C\uB4DC OR \uBBF8\uC6A9\uC2E4 \uC720\uD589 \uC2A4\uD0C0\uC77C"], ["\u{1F485}", "\uB124\uC77C\xB7\uD53C\uBD80", "\uB124\uC77C\uC544\uD2B8 \uD2B8\uB80C\uB4DC OR \uD53C\uBD80\uAD00\uB9AC \uD2B8\uB80C\uB4DC"], ["\u{1F3EA}", "\uBDF0\uD2F0 \uC2DC\uC7A5", "\uBBF8\uC6A9\uC2E4 \uCC3D\uC5C5 OR \uBDF0\uD2F0 \uC5C5\uACC4 \uC18C\uC0C1\uACF5\uC778"], ["\u2696\uFE0F", "\uC81C\uB3C4", "\uACF5\uC911\uC704\uC0DD\uAD00\uB9AC\uBC95 OR \uBBF8\uC6A9\uC5C5 \uC81C\uB3C4 OR \uBBF8\uC6A9 \uC704\uC0DD \uC810\uAC80"]], { b: 1, f: 1 }),
  fitness: S2("\u{1F4AA} \uD5EC\uC2A4\xB7\uD544\uB77C\uD14C\uC2A4", "\uD5EC\uC2A4\uC7A5\xB7\uD544\uB77C\uD14C\uC2A4 \uC6D0\uC7A5\uB2D8", "\uC6D0\uC7A5\uB2D8, \uC2F8\uBC14?", [["\u{1F3CB}\uFE0F", "\uC6B4\uB3D9 \uD2B8\uB80C\uB4DC", "\uC6B4\uB3D9 \uD2B8\uB80C\uB4DC OR \uD53C\uD2B8\uB2C8\uC2A4 \uC720\uD589"], ["\u{1F9D8}", "\uD544\uB77C\uD14C\uC2A4\xB7\uC694\uAC00", "\uD544\uB77C\uD14C\uC2A4 OR \uC694\uAC00 \uC13C\uD130"], ["\u{1F4B3}", "\uD68C\uC6D0\uAD8C", "\uD5EC\uC2A4\uC7A5 \uD68C\uC6D0\uAD8C \uD658\uBD88 OR \uD53C\uD2B8\uB2C8\uC2A4 \uBD84\uC7C1"], ["\u2696\uFE0F", "\uC81C\uB3C4", "\uCCB4\uC721\uC2DC\uC124 \uC18C\uB4DD\uACF5\uC81C OR \uCCB4\uC721\uC2DC\uC124\uC5C5 \uC81C\uB3C4"]], { b: 1 }),
  flower: S2("\u{1F490} \uAF43\uC9D1\xB7\uACF5\uBC29", "\uAF43\uC9D1\xB7\uACF5\uBC29 \uB300\uD45C\uB2D8", "\uB300\uD45C\uB2D8, \uC2F8\uBC14?", [["\u{1F337}", "\uAF43 \uC2DC\uC138", "\uAF43 \uC2DC\uC138 OR \uD654\uD6FC \uAC00\uACA9 OR \uAF43\uAC12"], ["\u{1F490}", "\uD50C\uB77C\uC6CC \uD2B8\uB80C\uB4DC", "\uAF43\uC9D1 \uD2B8\uB80C\uB4DC OR \uD50C\uB77C\uC6CC \uC120\uBB3C"], ["\u{1F9F6}", "\uACF5\uBC29\xB7\uD074\uB798\uC2A4", "\uACF5\uBC29 \uCC3D\uC5C5 OR \uC6D0\uB370\uC774\uD074\uB798\uC2A4 \uC778\uAE30"], ["\u{1F4C5}", "\uAE30\uB150\uC77C", "\uAE30\uB150\uC77C \uC120\uBB3C \uD2B8\uB80C\uB4DC OR \uC878\uC5C5 \uC2DC\uC98C \uAF43"]], { b: 1, f: 1 }),
  stay: S2("\u{1F3DD}\uFE0F \uC219\uBC15\xB7\uD39C\uC158", "\uC219\uBC15\xB7\uD39C\uC158 \uB300\uD45C\uB2D8", "\uC0AC\uC7A5\uB2D8, \uC2F8\uBC14?", [["\u{1F9F3}", "\uC5EC\uD589 \uC218\uC694", "\uAD6D\uB0B4 \uC5EC\uD589 \uC218\uC694 OR \uAD6D\uB0B4 \uAD00\uAD11\uAC1D"], ["\u{1F3E1}", "\uC219\uBC15 \uD2B8\uB80C\uB4DC", "\uD39C\uC158 \uD2B8\uB80C\uB4DC OR \uC219\uBC15 \uC608\uC57D \uC778\uAE30"], ["\u{1F4F1}", "\uC608\uC57D \uD50C\uB7AB\uD3FC", "\uC219\uBC15 \uD50C\uB7AB\uD3FC \uC218\uC218\uB8CC OR \uC57C\uB180\uC790 OR \uC5EC\uAE30\uC5B4\uB54C"], ["\u2696\uFE0F", "\uC81C\uB3C4", "\uB18D\uC5B4\uCD0C\uBBFC\uBC15 OR \uC219\uBC15\uC5C5 \uC81C\uB3C4 OR \uC219\uBC15 \uC704\uC0DD"]], { b: 1, f: 1 }),
  toefl: S2("\u{1F30D} \uD1A0\uD50C\xB7\uC5B4\uD559\uC6D0", "\uD1A0\uD50C\xB7\uC5B4\uD559\uC6D0 \uC6D0\uC7A5\uB2D8", "\uC6D0\uC7A5\uB2D8, \uC2F8\uBC14?", [["\u{1F4DD}", "\uD1A0\uD50C\xB7\uC601\uC5B4 \uC2DC\uD5D8", "\uD1A0\uD50C OR TOEFL OR \uC601\uC5B4 \uC2DC\uD5D8 \uBCC0\uACBD"], ["\u2708\uFE0F", "\uC720\uD559\xB7\uC5F0\uC218", "\uC720\uD559 \uD2B8\uB80C\uB4DC OR \uC5B4\uD559\uC5F0\uC218 OR \uBBF8\uAD6D \uC720\uD559 \uBE44\uC790"], ["\u{1F4CA}", "\uC601\uC5B4 \uAD50\uC721", "\uC601\uC5B4 \uAD50\uC721 \uC815\uCC45 OR \uC601\uC5B4 \uC0AC\uAD50\uC721"], ["\u{1F3EB}", "\uD559\uC6D0 \uC18C\uC2DD", "\uC5B4\uD559\uC6D0 OR \uC601\uC5B4\uD559\uC6D0 \uD2B8\uB80C\uB4DC"]], { b: 1 }),
  bigacademy: S2("\u{1F3EB} \uB300\uD615 \uC5B4\uD559\uC6D0", "\uB300\uD615 \uC5B4\uD559\uC6D0 \uC6D0\uC7A5\uB2D8", "\uC6D0\uC7A5\uB2D8, \uC2F8\uBC14?", [["\u{1F9D2}", "\uC601\uC5B4 \uC720\uCE58\uC6D0", "\uC601\uC5B4\uC720\uCE58\uC6D0 OR \uC720\uC544 \uC601\uC5B4 \uD559\uC6D0"], ["\u{1F4CA}", "\uC0AC\uAD50\uC721\uBE44", "\uC0AC\uAD50\uC721\uBE44 \uD1B5\uACC4 OR \uC0AC\uAD50\uC721 \uC2DC\uC7A5"], ["\u{1F3E2}", "\uC5B4\uD559\uC6D0 \uC5C5\uACC4", "\uC5B4\uD559\uC6D0 \uD504\uB79C\uCC28\uC774\uC988 OR \uC601\uC5B4\uD559\uC6D0 \uC5C5\uACC4"], ["\u2696\uFE0F", "\uC815\uCC45", "\uAD50\uC721\uBD80 \uC601\uC5B4 \uC815\uCC45 OR \uD559\uC6D0 \uADDC\uC81C"]], { b: 1 }),
  academy: S2("\u{1F4DA} \uBCF4\uC2B5\xB7\uB0B4\uC2E0\uD559\uC6D0", "\uBCF4\uC2B5\xB7\uB0B4\uC2E0\uD559\uC6D0 \uC6D0\uC7A5\uB2D8", "\uC6D0\uC7A5\uB2D8, \uC2F8\uBC14?", [["\u{1F4DD}", "\uB0B4\uC2E0", "\uB0B4\uC2E0 OR \uACE0\uAD50\uD559\uC810\uC81C OR \uC911\uAC04\uACE0\uC0AC \uAE30\uB9D0\uACE0\uC0AC"], ["\u{1F4CA}", "\uC0AC\uAD50\uC721", "\uC0AC\uAD50\uC721\uBE44 OR \uD559\uC6D0 \uC2DC\uC7A5"], ["\u2696\uFE0F", "\uD559\uC6D0 \uC81C\uB3C4", "\uD559\uC6D0 \uAD50\uC2B5\uC2DC\uAC04 OR \uD559\uC6D0\uBC95 OR \uD559\uC6D0 \uADDC\uC81C"], ["\u{1F9D1}\u200D\u{1F393}", "\uD559\uC0DD\xB7\uD559\uBD80\uBAA8", "\uD559\uBD80\uBAA8 \uAD50\uC721 \uACE0\uBBFC OR \uC911\uD559\uC0DD \uACE0\uB4F1\uD559\uC0DD \uACF5\uBD80"]], { b: 1 }),
  entrance: S2("\u{1F3AF} \uC785\uC2DC\xB7\uC218\uB2A5", "\uC785\uC2DC\xB7\uC218\uB2A5 \uD559\uC6D0 \uC6D0\uC7A5\uB2D8", "\uC6D0\uC7A5\uB2D8, \uC2F8\uBC14?", [["\u{1F393}", "\uC218\uB2A5\xB7\uC815\uC2DC", "\uC218\uB2A5 OR \uB300\uC785 \uC815\uC2DC"], ["\u{1F4D1}", "\uC218\uC2DC", "\uC218\uC2DC \uBAA8\uC9D1 OR \uD559\uC0DD\uBD80\uC885\uD569"], ["\u{1F504}", "\uC785\uC2DC \uBCC0\uD654", "\uC785\uC2DC \uAC1C\uD3B8 OR \uC758\uB300 \uC815\uC6D0 OR \uB300\uC785 \uBCC0\uD654"], ["\u{1F4E3}", "\uC124\uBA85\uD68C", "\uC785\uC2DC \uC124\uBA85\uD68C OR \uC785\uC2DC \uC804\uB7B5"]], { b: 1 }),
  tutor: S2("\u270F\uFE0F \uACFC\uC678 \uC120\uC0DD\uB2D8", "\uACFC\uC678 \uC120\uC0DD\uB2D8", "\uC120\uC0DD\uB2D8, \uC2F8\uBC14?", [["\u{1F4CA}", "\uACFC\uC678 \uC2DC\uC7A5", "\uACFC\uC678 OR \uAC1C\uC778\uACFC\uC678 OR \uC0AC\uAD50\uC721 \uC2DC\uC7A5"], ["\u{1F4DD}", "\uB0B4\uC2E0", "\uACE0\uAD50\uD559\uC810\uC81C OR \uB0B4\uC2E0 \uBCC0\uD654"], ["\u{1F393}", "\uC218\uB2A5", "\uC218\uB2A5 \uCD9C\uC81C OR \uC218\uB2A5 \uB09C\uC774\uB3C4 OR \uB300\uC785"], ["\u{1F9D1}\u200D\u{1F393}", "\uD559\uBD80\uBAA8", "\uD559\uBD80\uBAA8 \uC0AC\uAD50\uC721 \uACE0\uBBFC OR \uACF5\uBD80\uBC95"]]),
  arts: S2("\u{1F3A8} \uC608\uCCB4\uB2A5\xB7\uCF54\uB529", "\uC608\uCCB4\uB2A5\xB7\uCF54\uB529 \uD559\uC6D0 \uC6D0\uC7A5\uB2D8", "\uC6D0\uC7A5\uB2D8, \uC2F8\uBC14?", [["\u{1F4BB}", "\uCF54\uB529 \uAD50\uC721", "\uCF54\uB529 \uAD50\uC721 OR SW \uAD50\uC721 OR AI \uAD50\uC721 \uD559\uC0DD"], ["\u{1F3A8}", "\uBBF8\uC220\xB7\uC608\uCCB4\uB2A5 \uC785\uC2DC", "\uC608\uCCB4\uB2A5 \uC785\uC2DC OR \uBBF8\uC220 \uC785\uC2DC OR \uCCB4\uC721 \uC785\uC2DC"], ["\u{1F3B9}", "\uC74C\uC545", "\uC74C\uC545\uD559\uC6D0 OR \uD53C\uC544\uB178\uD559\uC6D0 OR \uC74C\uC545 \uAD50\uC721"], ["\u{1F3EB}", "\uBC29\uACFC\uD6C4\xB7\uB3CC\uBD04", "\uBC29\uACFC\uD6C4 \uAD50\uC721 OR \uB298\uBD04\uD559\uAD50"]], { b: 1 }),
  insurance: S2("\u{1F6E1}\uFE0F \uBCF4\uD5D8\uC124\uACC4\uC0AC", "\uBCF4\uD5D8\uC124\uACC4\uC0AC\uB2D8", "\uC124\uACC4\uC0AC\uB2D8, \uC2F8\uBC14?", [["\u{1F195}", "\uC2E0\uC0C1\uD488\xB7\uBCF4\uD5D8\uB8CC", "\uBCF4\uD5D8 \uC2E0\uC0C1\uD488 \uCD9C\uC2DC OR \uBCF4\uD5D8\uB8CC \uC778\uC0C1"], ["\u{1F3E5}", "\uC2E4\uC190\xB7\uAC74\uAC15\uBCF4\uD5D8", "\uC2E4\uC190\uBCF4\uD5D8 OR \uAC74\uAC15\uBCF4\uD5D8 \uAC1C\uD3B8"], ["\u{1F454}", "\uC124\uACC4\uC0AC\xB7GA", "\uBCF4\uD5D8\uC124\uACC4\uC0AC OR \uBC95\uC778\uBCF4\uD5D8\uB300\uB9AC\uC810 GA"], ["\u2696\uFE0F", "\uAE08\uC735\uB2F9\uAD6D", "\uAE08\uC735\uAC10\uB3C5\uC6D0 \uBCF4\uD5D8 OR \uBCF4\uD5D8 \uC81C\uB3C4 \uBCC0\uACBD"]]),
  newcar: S2("\u{1F698} \uC790\uB3D9\uCC28 \uC601\uC5C5", "\uC790\uB3D9\uCC28 \uC601\uC5C5 \uB2F4\uB2F9\uB2D8", "\uD300\uC7A5\uB2D8, \uC2F8\uBC14?", [["\u{1F195}", "\uC2E0\uCC28", "\uC2E0\uCC28 \uCD9C\uC2DC"], ["\u{1F4C8}", "\uD310\uB9E4 \uC2E4\uC801", "\uC790\uB3D9\uCC28 \uD310\uB9E4 \uC2E4\uC801 OR \uC644\uC131\uCC28 \uD310\uB9E4"], ["\u{1F50B}", "\uC804\uAE30\uCC28\xB7\uBCF4\uC870\uAE08", "\uC804\uAE30\uCC28 \uBCF4\uC870\uAE08 OR \uC804\uAE30\uCC28 \uD310\uB9E4"], ["\u{1F4B8}", "\uD560\uC778\xB7\uC138\uAE08", "\uC790\uB3D9\uCC28 \uD560\uC778 \uD504\uB85C\uBAA8\uC158 OR \uAC1C\uBCC4\uC18C\uBE44\uC138 \uC790\uB3D9\uCC28"]]),
  usedcar: S2("\u{1F699} \uC911\uACE0\uCC28", "\uC911\uACE0\uCC28 \uB51C\uB7EC\uB2D8", "\uB300\uD45C\uB2D8, \uC2F8\uBC14?", [["\u{1F4B0}", "\uC2DC\uC138", "\uC911\uACE0\uCC28 \uC2DC\uC138"], ["\u{1F3EA}", "\uC2DC\uC7A5", "\uC911\uACE0\uCC28 \uC2DC\uC7A5 OR \uC644\uC131\uCC28 \uC911\uACE0\uCC28"], ["\u2696\uFE0F", "\uC81C\uB3C4", "\uC911\uACE0\uCC28 \uC81C\uB3C4 OR \uC790\uB3D9\uCC28 \uC815\uCC45"], ["\u{1F6A8}", "\uC0AC\uAE30 \uC870\uC2EC", "\uC911\uACE0\uCC28 \uD5C8\uC704\uB9E4\uBB3C OR \uC911\uACE0\uCC28 \uC0AC\uAE30"]]),
  realty: S2("\u{1F3E0} \uBD80\uB3D9\uC0B0", "\uBD80\uB3D9\uC0B0 \uC911\uAC1C \uB300\uD45C\uB2D8", "\uB300\uD45C\uB2D8, \uC2F8\uBC14?", [["\u{1F4DC}", "\uBD80\uB3D9\uC0B0 \uC815\uCC45", "\uBD80\uB3D9\uC0B0 \uB300\uCC45 OR \uBD80\uB3D9\uC0B0 \uC815\uCC45"], ["\u{1F4CA}", "\uB9E4\uB9E4\xB7\uC804\uC138", "\uC544\uD30C\uD2B8 \uB9E4\uB9E4 OR \uC804\uC138 \uC2DC\uC138"], ["\u{1F3E6}", "\uB300\uCD9C", "\uC8FC\uD0DD\uB2F4\uBCF4\uB300\uCD9C \uADDC\uC81C OR \uC804\uC138\uB300\uCD9C"], ["\u{1F3D7}\uFE0F", "\uCCAD\uC57D\xB7\uBD84\uC591", "\uCCAD\uC57D OR \uBD84\uC591 \uC77C\uC815"]], { b: 1 }),
  sales: S2("\u{1F4BC} \uC601\uC5C5\xB7\uAE08\uC735", "\uC601\uC5C5\xB7\uAE08\uC735 \uC77C\uC744 \uD558\uC2DC\uB294 \uBD84", "\uD300\uC7A5\uB2D8, \uC2F8\uBC14?", [["\u{1F3E6}", "\uAE08\uB9AC", "\uAE30\uC900\uAE08\uB9AC OR \uB300\uCD9C \uAE08\uB9AC"], ["\u{1F4B0}", "\uAE08\uC735 \uC0C1\uD488", "\uC608\uAE08 \uAE08\uB9AC OR \uAE08\uC735 \uC0C1\uD488 \uCD9C\uC2DC"], ["\u{1F4C8}", "\uACBD\uC81C", "\uACBD\uC81C \uC804\uB9DD OR \uC18C\uBE44 \uC2EC\uB9AC"], ["\u{1F91D}", "\uC601\uC5C5", "\uC601\uC5C5 \uD2B8\uB80C\uB4DC OR \uC138\uC77C\uC988 \uC804\uB7B5"]]),
  director: S2("\u{1F3A5} \uAC10\uB3C5\xB7\uD06C\uB9AC\uC5D0\uC774\uD130", "\uAC10\uB3C5\xB7\uD06C\uB9AC\uC5D0\uC774\uD130\uB2D8", "\uAC10\uB3C5\uB2D8, \uC2F8\uBC14?", [["\u{1F3AC}", "\uC81C\uC791 \uC9C0\uC6D0\xB7\uACF5\uBAA8", "\uC601\uD654 \uC81C\uC791 \uC9C0\uC6D0 \uACF5\uBAA8 OR \uC601\uC9C4\uC704 \uC9C0\uC6D0\uC0AC\uC5C5 OR \uCF58\uD150\uCE20 \uC81C\uC791 \uC9C0\uC6D0"], ["\u{1F3C6}", "\uC601\uD654\uC81C\xB7\uCD9C\uD488", "\uB2E8\uD3B8\uC601\uD654 \uACF5\uBAA8 OR \uC601\uD654\uC81C \uCD9C\uD488 \uBAA8\uC9D1"], ["\u{1F4FA}", "\uC720\uD29C\uBE0C\xB7\uC20F\uD3FC", "\uC720\uD29C\uBE0C \uC815\uCC45 OR \uD06C\uB9AC\uC5D0\uC774\uD130 \uC218\uC775 OR \uC20F\uD3FC"], ["\u{1F916}", "AI \uC601\uC0C1", "AI \uC601\uC0C1 \uC81C\uC791 OR \uC0DD\uC131\uD615 AI \uC601\uD654"]]),
  freelancer: S2("\u{1F3A4} \uAC15\uC0AC\xB7\uD504\uB9AC\uB79C\uC11C", "\uAC15\uC0AC\xB7\uD504\uB9AC\uB79C\uC11C\uB2D8", "\uC120\uC0DD\uB2D8, \uC2F8\uBC14?", [["\u{1F9FE}", "\uC138\uAE08", "\uD504\uB9AC\uB79C\uC11C \uC138\uAE08 OR 3.3% \uC885\uD569\uC18C\uB4DD\uC138"], ["\u{1F4E2}", "\uC77C\uAC70\uB9AC", "\uAC15\uC0AC \uBAA8\uC9D1 OR \uAC15\uC0AC \uCC44\uC6A9 OR \uD504\uB9AC\uB79C\uC11C \uC77C\uC790\uB9AC"], ["\u{1F6E1}\uFE0F", "\uBCF4\uD5D8\xB7\uBCF5\uC9C0", "\uD504\uB9AC\uB79C\uC11C \uACE0\uC6A9\uBCF4\uD5D8 OR \uC608\uC220\uC778 \uACE0\uC6A9\uBCF4\uD5D8"], ["\u{1F4A1}", "1\uC778 \uC0AC\uC5C5", "1\uC778 \uC0AC\uC5C5\uC790 \uC9C0\uC6D0 OR 1\uC778 \uCC3D\uC870\uAE30\uC5C5"]], { b: 1 })
};
IND.restaurant.links = IND.cafe.links = [{ t: "\uC2DD\uD488\uC548\uC804\uB098\uB77C", url: "https://www.foodsafetykorea.go.kr" }, { t: "KAMIS \uB18D\uC0B0\uBB3C \uAC00\uACA9", url: "https://www.kamis.or.kr" }];
IND.realty.links = [{ t: "\uAD6D\uD1A0\uBD80 \uC2E4\uAC70\uB798\uAC00", url: "https://rt.molit.go.kr" }, { t: "\uCCAD\uC57D\uD648", url: "https://www.applyhome.co.kr" }];
IND.entrance.links = IND.academy.links = IND.tutor.links = [{ t: "\uB300\uC785\uC815\uBCF4\uD3EC\uD138 \uC5B4\uB514\uAC00", url: "https://www.adiga.kr" }, { t: "\uD55C\uAD6D\uAD50\uC721\uACFC\uC815\uD3C9\uAC00\uC6D0", url: "https://www.kice.re.kr" }];
IND.director.links = [{ t: "\uC601\uD654\uC9C4\uD765\uC704\uC6D0\uD68C \uC9C0\uC6D0\uC0AC\uC5C5", url: "https://www.kofic.or.kr" }, { t: "\uD55C\uAD6D\uCF58\uD150\uCE20\uC9C4\uD765\uC6D0", url: "https://www.kocca.kr" }, { t: "\u2B50 \uC2F8\uBC14\uC2A4\uD0C0", url: "https://sava.kr/star/" }];
IND.insurance.links = [{ t: "\uAE08\uC735\uAC10\uB3C5\uC6D0", url: "https://www.fss.or.kr" }, { t: "\uC0DD\uBA85\uBCF4\uD5D8\uD611\uD68C", url: "https://www.klia.or.kr" }];
Object.keys(IND).forEach((id) => {
  const x = IND[id];
  RULES2[id] = "\uB108\uB294 " + x.who + "\uAED8 \uB9E4\uC77C \uC544\uCE68 \uC77C\uC5D0 \uB3C4\uC6C0 \uB418\uB294 \uC18C\uC2DD \uD3B8\uC9C0\uB97C \uBCF4\uB0B4\uB294 \uC5C5\uACC4 \uC120\uBC30\uB2E4. hello\uB294 \uB0A0\uC528\uB97C \uB123\uC5B4\uC11C(\uC608: " + x.hi + " \uAD11\uC8FC\uB294 \uC624\uB298 \uC601\uD558 2\uB3C4\uC608\uC694). summary: \uC624\uB298 \uB0A0\uC528\uB85C \uC77C\uC5D0 \uB2FF\uB294 \uD55C \uB9C8\uB514 + \uC790\uB8CC\uC5D0\uC11C " + x.q.map((g) => g[1]).join("\xB7") + (x.b ? "\xB7\uC9C0\uC6D0\uC0AC\uC5C5" : "") + (x.f ? "\xB7\uC0AC\uB78C \uBAB0\uB9AC\uB294 \uD589\uC0AC" : "") + "\uC758 \uC694\uC810. " + COMMON;
  if (x.b) x.links = x.links.concat(BOSS_LINKS);
});
function mmdd(d) {
  if (!d) return "";
  const t = new Date(d + 9 * 36e5);
  return t.getUTCMonth() + 1 + "/" + t.getUTCDate();
}
__name(mmdd, "mmdd");
__name2(mmdd, "mmdd");
function norm(t) {
  return String(t).replace(/\[[^\]]*\]|\([^)]*\)|<[^>]*>|「|」|『|』/g, " ").replace(/[^0-9a-zA-Z가-힣]/g, "");
}
__name(norm, "norm");
__name2(norm, "norm");
function grams(t) {
  const g = /* @__PURE__ */ new Set();
  for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2));
  return g;
}
__name(grams, "grams");
__name2(grams, "grams");
function same2(a, b) {
  if (!a.size || !b.size) return false;
  let n = 0;
  a.forEach((x) => {
    if (b.has(x)) n++;
  });
  return n / Math.min(a.size, b.size) >= 0.7 && n / Math.max(a.size, b.size) >= 0.45;
}
__name(same2, "same2");
__name2(same2, "same");
function uniq(arr) {
  const kept = [];
  return arr.filter((x) => {
    if (!x || !x.t) return false;
    const g = grams(norm(x.t));
    if (kept.some((k) => same2(k, g))) return false;
    kept.push(g);
    return true;
  });
}
__name(uniq, "uniq");
__name2(uniq, "uniq");
var UA = "Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36";
async function tfetch(url2, opt2, ms) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms || 7e3);
  try {
    return await fetch(url2, Object.assign({ signal: ac.signal, redirect: "follow" }, opt2 || {}));
  } finally {
    clearTimeout(tm);
  }
}
__name(tfetch, "tfetch");
__name2(tfetch, "tfetch");
async function realUrl(u) {
  const m = String(u).match(/^https:\/\/news\.google\.com\/(?:rss\/)?articles\/([^?#/]+)/);
  if (!m) return u;
  const id = m[1];
  const h = await (await tfetch("https://news.google.com/rss/articles/" + id, { headers: { "user-agent": UA } }, 6e3)).text();
  const sg = (h.match(/data-n-a-sg="([^"]+)"/) || [])[1], ts = (h.match(/data-n-a-ts="([^"]+)"/) || [])[1];
  if (!sg || !ts) return "";
  const inner = JSON.stringify(["garturlreq", [["X", "X", ["X", "X"], null, null, 1, 1, "US:en", null, 1, null, null, null, null, null, 0, 1], "X", "X", 1, [1, 1, 1], 1, 1, null, 0, 0, null, 0], id, Number(ts), sg]);
  const r = await tfetch("https://news.google.com/_/DotsSplashUi/data/batchexecute", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded;charset=UTF-8", "user-agent": UA }, body: "f.req=" + encodeURIComponent(JSON.stringify([[["Fbv4je", inner, null, "generic"]]])) }, 6e3);
  const t = await r.text(), part = t.split("\n\n")[1];
  if (!part) return "";
  const arr = JSON.parse(part), row = arr.find((x) => Array.isArray(x) && x[0] === "wrb.fr") || arr[0];
  const out2 = JSON.parse(row[2])[1];
  return /^https?:\/\//.test(out2) ? out2 : "";
}
__name(realUrl, "realUrl");
__name2(realUrl, "realUrl");
function meta(h, n) {
  const m = h.match(new RegExp(`<meta[^>]+(?:property|name)=["']` + n + `["'][^>]*content=["']([^"']*)`, "i")) || h.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']` + n + `["']`, "i"));
  return m ? un(m[1]) : "";
}
__name(meta, "meta");
__name2(meta, "meta");
async function articleText(u) {
  const r = await tfetch(u, { headers: { "user-agent": UA, "accept-language": "ko-KR,ko;q=0.9" } }, 7e3);
  if (!r.ok) return "";
  const buf = await r.arrayBuffer();
  let cs = ((r.headers.get("content-type") || "").match(/charset=([\w-]+)/i) || [])[1];
  let h = new TextDecoder("utf-8").decode(buf);
  if (!cs) cs = (h.slice(0, 3e3).match(/<meta[^>]+charset=["']?([\w-]+)/i) || [])[1];
  const utfOk = !/\uFFFD/.test(h) && /[가-힣]/.test(h);
  if (cs && !/utf-?8/i.test(cs) && !utfOk) {
    try {
      h = new TextDecoder(cs.toLowerCase()).decode(buf);
    } catch (e) {
    }
  }
  h = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>|<!--[\s\S]*?-->/gi, " ");
  const desc = meta(h, "og:description") || meta(h, "description");
  let body4 = "";
  const box = h.match(/<(div|section|article)[^>]+(?:itemprop=["']articleBody["']|id=["'](?:article[_-]?(?:body|txt|text|view|content)|articleBody|newsct_article|dic_area|news[_-]?body(?:_area)?|newsEndContents|view[_-]?content|textBody|article_body)["']|class=["'][^"']*(?:article[_-]?(?:body|txt|text|view|content)|news[_-]?body|view[_-]?con(?:tent)?|story[_-]?news|art_txt|article_body)[^"']*["'])[^>]*>/i);
  if (box) body4 = un(h.slice(box.index, box.index + 2e4).replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n"));
  if (body4.length < 200) {
    const ps = (h.match(/<p[^>]*>[\s\S]*?<\/p>/gi) || []).map(un).filter((x) => x.length >= 40).join(" ");
    if (ps.length > body4.length) body4 = ps;
  }
  body4 = body4.replace(/\s+/g, " ").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, " ").trim();
  const text = (body4.length >= 120 ? body4 : desc + " " + body4).slice(0, 1800);
  return text.length >= 80 ? text : "";
}
__name(articleText, "articleText");
__name2(articleText, "articleText");
async function readOne(x) {
  if (x.sum) return { url: x.url, text: x.sum };
  if (!/^https?:\/\//.test(x.url || "")) return null;
  try {
    const u = await realUrl(x.url);
    if (!u) return null;
    const text = await articleText(u);
    return { url: u, text };
  } catch (e) {
    return null;
  }
}
__name(readOne, "readOne");
__name2(readOne, "readOne");
var SUM_RULE = '\uB108\uB294 \uBC14\uC05C \uC0AC\uB78C\uC5D0\uAC8C \uAE30\uC0AC\uB97C \uB300\uC2E0 \uC77D\uC5B4 \uC8FC\uB294 \uBE44\uC11C\uB2E4. \uC544\uB798 [\uBC88\uD638] \uAE30\uC0AC \uBCF8\uBB38\uC744 \uC77D\uACE0 \uAE30\uC0AC\uB9C8\uB2E4 4~5\uC904\uB85C \uC694\uC57D\uD55C\uB2E4. \uD55C \uC904\uC740 \uC9E7\uC740 \uD55C \uB9C8\uB514(25\uC790 \uC548\uD30E, \uC808\uB300 35\uC790\uB97C \uB118\uAE30\uC9C0 \uC54A\uC74C)\uC774\uACE0 \uC904\uB9C8\uB2E4 \uB9C8\uCE68\uD45C(.)\uB85C \uB05D\uB0B8\uB2E4 \u2014 \uAE34 \uBB38\uC7A5\uC740 \uCABC\uAC1C\uACE0, \uAFB8\uBC08\uB9D0\xB7\uBC30\uACBD \uC124\uBA85\uC740 \uBE80\uB2E4. \uD3F0 \uD654\uBA74\uC5D0\uC11C \uB531 4~5\uC904\uB85C \uBCF4\uC5EC\uC57C \uD55C\uB2E4. \uBC1B\uB294 \uC0AC\uB78C\uC774 \uC774 \uC694\uC57D\uB9CC \uBCF4\uACE0 \uC6D0\uBB38\uC744 \uC5F4\uC9C0 \uB9D0\uC9C0 \uC815\uD560 \uC218 \uC788\uAC8C: \uBB34\uC5C7\uC774 \uBC14\uB00C\uC5C8\uB294\uC9C0\xB7\uB204\uAC00 \uD574\uB2F9\uB418\uB294\uC9C0\xB7\uC5B8\uC81C\uAE4C\uC9C0\xB7\uC5B4\uB5BB\uAC8C \uC2E0\uCCAD\uD558\uB294\uC9C0\xB7\uC5BC\uB9C8\uC778\uC9C0\uB97C \uBCF8\uBB38\uC5D0 \uC788\uB294 \uB300\uB85C \uBA3C\uC800. \uBCF8\uBB38\uC5D0 \uC5C6\uB294 \uC22B\uC790\xB7\uB0A0\uC9DC\xB7\uC0AC\uC2E4\uC740 \uC808\uB300 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4. \uBCF8\uBB38\uC774 \uAE30\uC0AC \uB0B4\uC6A9\uC774 \uC544\uB2C8\uAC70\uB098(\uAD11\uACE0\xB7\uB85C\uADF8\uC778 \uC548\uB0B4 \uB4F1) \uB108\uBB34 \uC9E7\uC544 \uC54C \uC218 \uC5C6\uC73C\uBA74 \uADF8 \uBC88\uD638\uB294 "-"\uB9CC \uC4F4\uB2E4. \uC874\uB313\uB9D0, \uC26C\uC6B4 \uB9D0. \uBCC4\uD45C(*)\xB7\uB9C8\uD06C\uB2E4\uC6B4 \uAE08\uC9C0.\n\uB2F5 \uD615\uC2DD(\uB2E4\uB978 \uB9D0 \uC5C6\uC774): \uAE30\uC0AC\uB9C8\uB2E4 \uD55C \uC904\uC5D0 "[\uBC88\uD638] \uC694\uC57D"(\uC694\uC57D \uC548\uC758 \uC904\uC740 \uB9C8\uCE68\uD45C\uB85C\uB9CC \uAD6C\uBD84).';
function clipSum(s3) {
  const ls = String(s3 || "").replace(/\*/g, "").split(/(?<=[.!?。](?:[)"'”’])?)\s+/).map((x) => x.trim()).filter(Boolean);
  return ls.slice(0, 5).map((x) => x.length > 40 ? x.slice(0, 38).replace(/\s+\S*$/, "") + "\u2026" : x).join(" ");
}
__name(clipSum, "clipSum");
__name2(clipSum, "clipSum");
var AUD_YES = /(배우|연기자|연기|아역|모델|신인|단역|조연|주연|보조\s*출연|엑스트라|성우|출연자|뮤지컬|연극|극단|웹드라마|단편영화|숏폼)[^.,…]{0,10}(오디션|모집|공모|선발)|(오디션|캐스팅)\s*(공고|모집|개최|진행|접수|참가자|안내|일정|지원)|공개\s*오디션|배우\s*(공개\s*)?모집|캐스팅\s*콜/;
var AUD_NO = /창업|스타트업|사업가|기업가|투자|주류|전통주|막걸리|와인|맥주|소주|셰프|요리|트로트|가수|아이돌|보컬|댄서|래퍼|밴드|유튜버|인플루언서|공무원|장학|입시|오디션\s*프로그램|서바이벌|예능|개봉|시청률|흥행|관객|박스오피스|리뷰|후기|첫\s*방송|캐스팅\s*(확정|된)|확정|합류|낙점|물망|발탁|인터뷰|닮|비주얼|합격|출신|근황|화제|수상|시상/;
function isAudition(t) {
  t = String(t || "");
  return AUD_YES.test(t) && !AUD_NO.test(t);
}
__name(isAudition, "isAudition");
__name2(isAudition, "isAudition");
async function summarize(arts, k, env, key) {
  const who3 = { senior: "\uBC1B\uB294 \uC0AC\uB78C: 60~80\uB300 \uC5B4\uB974\uC2E0", boss: "\uBC1B\uB294 \uC0AC\uB78C: \uB3D9\uB124 \uAC00\uAC8C \uB300\uD45C\uB2D8(\uC790\uC601\uC5C5\uC790)", actor: "\uBC1B\uB294 \uC0AC\uB78C: \uC624\uB514\uC158\uC744 \uCC3E\uB294 \uBC30\uC6B0" }[k] || (IND[k] ? "\uBC1B\uB294 \uC0AC\uB78C: " + IND[k].who : "");
  const r = await tfetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: env.LETTER_MODEL || env.TODAY_MODEL || MODEL_DEFAULT3, max_tokens: 6e3, system: SUM_RULE + "\n" + who3, messages: [{ role: "user", content: arts.map((a) => "[" + a.n + "] \uC81C\uBAA9: " + a.t + "\n\uBCF8\uBB38: " + a.text).join("\n\n") }] })
  }, 45e3);
  if (!r.ok) return {};
  const j = await r.json(), txt = ((j.content || []).find((x) => x.type === "text") || {}).text || "", out2 = {};
  let cur = null;
  txt.split("\n").forEach((line) => {
    const m = line.match(/^\s*\[(\d+)\]\s*(.*)$/);
    if (m) {
      cur = m[1];
      out2[cur] = m[2];
    } else if (cur && line.trim()) out2[cur] += " " + line.trim();
  });
  Object.keys(out2).forEach((n) => {
    out2[n] = out2[n].replace(/\*/g, "").trim();
    if (out2[n].length < 15 || /^-+$/.test(out2[n])) delete out2[n];
    else out2[n] = clipSum(out2[n]);
  });
  return out2;
}
__name(summarize, "summarize");
__name2(summarize, "summarize");
function num2(v) {
  return Number(String(v == null ? "" : v).replace(/,/g, ""));
}
__name(num2, "num2");
__name2(num2, "num");
async function indexOf(code, yh, kind) {
  if (code) try {
    const j = await (await tfetch("https://m.stock.naver.com/api/" + (kind || "index") + "/" + code + "/basic", { headers: { "user-agent": UA } }, 5e3)).json();
    const v = num2(j.closePrice), pct = num2(j.fluctuationsRatio);
    if (v > 0) return { v, pct: isFinite(pct) ? pct : null };
  } catch (e) {
  }
  try {
    const j = await (await tfetch("https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(yh) + "?range=5d&interval=1d", { headers: { "user-agent": UA } }, 5e3)).json();
    const m = j.chart.result[0].meta, v = m.regularMarketPrice, pv = m.chartPreviousClose || m.previousClose;
    if (v > 0) return { v, pct: pv ? (v - pv) / pv * 100 : null };
  } catch (e) {
  }
  return null;
}
__name(indexOf, "indexOf");
__name2(indexOf, "indexOf");
async function market() {
  const [ks, kq, fx] = await Promise.all([indexOf("KOSPI", "^KS11"), indexOf("KOSDAQ", "^KQ11"), tfetch("https://open.er-api.com/v6/latest/USD", {}, 5e3).then((r) => r.json()).catch(() => null)]);
  const idx = [], ex = [];
  const f22 = /* @__PURE__ */ __name2((v) => v.toLocaleString("ko-KR", { maximumFractionDigits: 2, minimumFractionDigits: 2 }), "f2");
  if (ks) idx.push({ n: "\uCF54\uC2A4\uD53C", v: f22(ks.v), pct: ks.pct == null ? null : Math.round(ks.pct * 100) / 100 });
  if (kq) idx.push({ n: "\uCF54\uC2A4\uB2E5", v: f22(kq.v), pct: kq.pct == null ? null : Math.round(kq.pct * 100) / 100 });
  const R = fx && fx.rates, krw = R && R.KRW;
  if (krw) {
    const won = /* @__PURE__ */ __name2((v) => Math.round(v).toLocaleString("ko-KR") + "\uC6D0", "won");
    ex.push({ n: "\u{1F1FA}\u{1F1F8} \uBBF8\uAD6D 1\uB2EC\uB7EC", v: won(krw) });
    if (R.JPY) ex.push({ n: "\u{1F1EF}\u{1F1F5} \uC77C\uBCF8 100\uC5D4", v: won(krw / R.JPY * 100) });
    if (R.EUR) ex.push({ n: "\u{1F1EA}\u{1F1FA} \uC720\uB7FD 1\uC720\uB85C", v: won(krw / R.EUR) });
    if (R.CNY) ex.push({ n: "\u{1F1E8}\u{1F1F3} \uC911\uAD6D 1\uC704\uC548", v: won(krw / R.CNY) });
  }
  return idx.length || ex.length ? { idx, ex } : null;
}
__name(market, "market");
__name2(market, "market");
async function build(k, city, env) {
  const c = CITY[city] || CITY["\uAD11\uC8FC"], mkP = Promise.resolve(null), w = await weather(c), today = kst();
  let groups = [], extra = "", links = [];
  if (k === "senior") {
    const N = /* @__PURE__ */ __name2(async (qs, n) => uniq([].concat(...await Promise.all(qs.map((q) => news(q, 6))))).sort((x, y) => y.d - x.d).slice(0, n), "N");
    const [a, b, s3] = await Promise.all([N(["\uB3C5\uAC10 \uC720\uD589 when:7d", "\uAC10\uAE30 \uC720\uD589 when:7d", "\uC8FC\uC758\uBCF4 \uC9C8\uBCD1\uAD00\uB9AC\uCCAD when:7d", "\uB178\uB85C\uBC14\uC774\uB7EC\uC2A4 when:7d"], 5), N(["\uC5B4\uB974\uC2E0 \uBB34\uB8CC \uC811\uC885 when:14d", "\uB178\uC778 \uBB34\uB8CC \uAC74\uAC15\uAC80\uC9C4 when:14d", "\uBCF4\uAC74\uC18C \uBB34\uB8CC when:14d", "\uB178\uC778 \uD61C\uD0DD when:14d"], 5), N(["\uBCF4\uC774\uC2A4\uD53C\uC2F1 \uC218\uBC95 when:14d", "\uB178\uC778 \uC0AC\uAE30 when:14d", "\uC2A4\uBBF8\uC2F1 \uC8FC\uC758 when:14d"], 4)]);
    groups = [["\u{1F927}", "\uC720\uD589\xB7\uC9C8\uBCD1", a], ["\u{1F193}", "\uBB34\uB8CC\xB7\uD61C\uD0DD", b], ["\u{1F6A8}", "\uC0AC\uAE30 \uC870\uC2EC", s3]];
  } else if (k === "boss") {
    const [bz, f, p, tr] = await Promise.all([Promise.all(BIZ_Q.map(([ic, q]) => news(q + " when:5d", 4).then((r) => r.map((x) => Object.assign({ icon: ic }, x))))), festivals(env, c), programs(env, c), getText("https://trends.google.com/trending/rss?geo=KR").then((x) => (x.match(/<item>[\s\S]*?<\/item>/g) || []).slice(0, 15).map((i) => tag(i, "title"))).catch(() => [])]);
    const mix = [];
    for (let i = 0; i < 4; i++) bz.forEach((r) => {
      if (r[i]) mix.push(r[i]);
    });
    const a = uniq(mix).slice(0, 12);
    const p2 = p.length ? p.map((x) => ({ t: x.t, src: (x.org || "\uAE30\uC5C5\uB9C8\uB2F9") + (x.when ? " \xB7 \uC2E0\uCCAD " + x.when : ""), url: x.url })) : await news("\uC18C\uC0C1\uACF5\uC778 \uC9C0\uC6D0\uC0AC\uC5C5 \uC2E0\uCCAD \uB9C8\uAC10 when:7d", 5);
    groups = [["\u{1F4B0}", "\uC9C0\uC6D0\uC0AC\uC5C5", p2.slice(0, 4)], ["\u{1F3AA}", "\uCD95\uC81C\xB7\uD589\uC0AC", f.slice(0, 4).map((x) => ({ t: x.t, src: x.at + " \xB7 " + x.addr, url: x.url }))], ["\u{1F4F0}", "\uC7A5\uC0AC \uB274\uC2A4", a]];
    if (tr.length) extra = "\n[\uC9C0\uAE08 \uC778\uAE30 \uAC80\uC0C9\uC5B4] " + tr.join(", ");
    links = BOSS_LINKS;
  } else if (IND[k]) {
    const x = IND[k];
    const [gs, f, p] = await Promise.all([Promise.all(x.q.map(([ic, , q]) => news(q + " when:7d", 5).then((r) => r.map((y) => Object.assign({ icon: ic }, y))))), x.f ? festivals(env, c) : [], x.b ? programs(env, c) : []]);
    groups = x.q.map(([ic, lb], i) => [ic, lb, gs[i]]);
    if (x.b && p.length) groups.unshift(["\u{1F4B0}", "\uC9C0\uC6D0\uC0AC\uC5C5", p.slice(0, 3).map((y) => ({ t: y.t, src: (y.org || "\uAE30\uC5C5\uB9C8\uB2F9") + (y.when ? " \xB7 \uC2E0\uCCAD " + y.when : ""), url: y.url }))]);
    if (x.f && f.length) groups.push(["\u{1F3AA}", "\uCD95\uC81C\xB7\uD589\uC0AC", f.slice(0, 3).map((y) => ({ t: y.t, src: y.at + " \xB7 " + y.addr, url: y.url }))]);
    links = x.links;
  } else {
    const qs = ["\uBC30\uC6B0 \uC624\uB514\uC158 when:30d", "\uBC30\uC6B0 \uBAA8\uC9D1 when:30d", "\uACF5\uAC1C \uC624\uB514\uC158 \uBC30\uC6B0 OR \uC5F0\uAE30\uC790 when:30d", "\uC5F0\uAE30\uC790 \uC624\uB514\uC158 OR \uC5F0\uAE30\uC790 \uBAA8\uC9D1 when:30d", "\uCE90\uC2A4\uD305 \uACF5\uACE0 OR \uBC30\uC6B0 \uACF5\uBAA8 when:30d", "\uBBA4\uC9C0\uCEEC \uC624\uB514\uC158 OR \uBBA4\uC9C0\uCEEC \uBC30\uC6B0 \uBAA8\uC9D1 when:30d", "\uC5F0\uADF9 \uC624\uB514\uC158 OR \uC5F0\uADF9 \uBC30\uC6B0 \uBAA8\uC9D1 when:30d", "\uC6F9\uB4DC\uB77C\uB9C8 OR \uB2E8\uD3B8\uC601\uD654 \uBC30\uC6B0 \uBAA8\uC9D1 when:30d", "\uBAA8\uB378 \uBAA8\uC9D1 OR \uC544\uC5ED \uC624\uB514\uC158 when:30d", "\uBC30\uC6B0 \uC624\uB514\uC158 \uAC1C\uCD5C when:30d", "\uC2E0\uC778 \uBC30\uC6B0 \uBC1C\uAD74 \uC624\uB514\uC158 when:30d", "\uC20F\uD3FC \uB4DC\uB77C\uB9C8 \uBC30\uC6B0 \uBAA8\uC9D1 when:30d", "site:themusical.co.kr \uC624\uB514\uC158 when:60d", "site:cine21.com \uC624\uB514\uC158 when:60d"];
    const got = await Promise.all(qs.map((q) => news(q, 12)));
    const all2 = uniq([].concat(...got)).filter((x) => isAudition(x.t) && !/vietnam/i.test(x.src)).sort((x, y) => y.d - x.d).filter((x, i, a) => a.slice(0, i).filter((y) => y.src === x.src).length < 4).slice(0, 20);
    const ic = /* @__PURE__ */ __name2((t) => /뮤지컬/.test(t) ? "\u{1F3A4}" : /연극/.test(t) ? "\u{1F3AD}" : /드라마/.test(t) ? "\u{1F4FA}" : /광고|모델|뮤직비디오|뮤비/.test(t) ? "\u{1F4E2}" : "\u{1F3AC}", "ic");
    groups = [["\u{1F3AC}", "\uC624\uB514\uC158\xB7\uBAA8\uC9D1", all2.map((x) => Object.assign({ icon: ic(x.t) }, x))]];
    links = ACTOR_LINKS;
  }
  const items2 = [];
  groups.forEach(([icon, label, arr]) => uniq(arr || []).forEach((x) => items2.push({ icon: x.icon || icon, g: label, title: String(x.t).slice(0, 110), body: [x.src, mmdd(x.d)].filter(Boolean).join(" \xB7 ").slice(0, 80), url: /^https?:\/\//.test(x.url || "") ? String(x.url).slice(0, 600) : "", _x: x })));
  const SUM_MAX = Number(env.LETTER_SUM_MAX) || 7;
  const byG = {}, order = [];
  items2.slice(0, 20).filter((it) => it._x.sum || it.url).forEach((it) => {
    if (!byG[it.g]) {
      byG[it.g] = [];
      order.push(it.g);
    }
    byG[it.g].push(it);
  });
  const pick = [];
  for (let i = 0; pick.length < SUM_MAX && order.some((g) => byG[g][i]); i++) order.forEach((g) => {
    if (byG[g][i] && pick.length < SUM_MAX) pick.push(byG[g][i]);
  });
  pick.forEach((it) => {
    it.tried = 1;
  });
  const readP = Promise.all(pick.map((it) => readOne(it._x)));
  const wtxt = w ? c[2] + " \uC624\uB298 " + w.sky + ", \uCD5C\uACE0 " + w.max + "\uB3C4 \uCD5C\uC800 " + w.min + "\uB3C4, \uBE44 \uD655\uB960 " + w.rain + "%" + (w.pm10 != null ? ", \uBBF8\uC138\uBA3C\uC9C0 " + w.pm10 + "\u338D(\uCD08\uBBF8\uC138 " + w.pm25 + ")" : "") + " \xB7 \uB0B4\uC77C " + w.tmrMin + "~" + w.tmrMax + "\uB3C4" : "(\uB0A0\uC528 \uC790\uB8CC \uC5C6\uC74C)";
  const src = groups.map(([, label, arr]) => "[" + label + "]\n" + ((arr || []).length ? arr.map((x) => "- " + x.t + (x.src ? " (" + x.src + ")" : "")).join("\n") : "(\uC790\uB8CC \uC5C6\uC74C)")).join("\n") + extra;
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  const sumP = readP.then((reads) => {
    const arts = [];
    reads.forEach((rd, i) => {
      if (!rd) return;
      if (rd.url && /^https?:/.test(rd.url) && !/news\.google\.com/.test(rd.url)) pick[i].url = rd.url.slice(0, 600);
      if (rd.text) arts.push({ n: i + 1, t: pick[i].title, text: rd.text });
    });
    return key && arts.length ? summarize(arts, k, env, key).then((m) => {
      Object.keys(m).forEach((n) => {
        const it = pick[Number(n) - 1];
        if (it) it.sum = m[n].slice(0, 700);
      });
    }) : null;
  }).catch(() => null);
  let out2 = null;
  if (key) {
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
        body: JSON.stringify({ model: env.LETTER_MODEL || env.TODAY_MODEL || MODEL_DEFAULT3, max_tokens: 1200, system: RULES2[k], messages: [{ role: "user", content: "\uC624\uB298: " + (today.getUTCMonth() + 1) + "\uC6D4 " + today.getUTCDate() + "\uC77C " + "\uC77C\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0"[today.getUTCDay()] + "\uC694\uC77C\n[\uB0A0\uC528] " + wtxt + "\n" + src }] })
      });
      if (r.ok) {
        const j = await r.json(), txt = ((j.content || []).find((x) => x.type === "text") || {}).text || "";
        const lines = txt.split("\n").map((x) => x.trim()).filter(Boolean);
        if (lines.length >= 2) out2 = { hello: lines[0], summary: lines.slice(1, 9).map((x) => x.replace(/^[-•·\d.)\s]+/, "")).join("\n") };
      }
    } catch (e) {
      out2 = null;
    }
  }
  await sumP;
  items2.forEach((it) => {
    delete it._x;
  });
  const mk = await mkP;
  const clean15 = /* @__PURE__ */ __name2((s3) => String(s3 || "").replace(/\*/g, "").trim(), "clean");
  const ok = out2 && clean15(out2.summary);
  if (!ok && !items2.length) throw new Error("ai");
  const hi = { senior: "\uC5B4\uB974\uC2E0, \uC2F8\uBC14?", boss: "\uB300\uD45C\uB2D8, \uC2F8\uBC14?", actor: "\uC5F0\uAE30\uC790 \uC5EC\uB7EC\uBD84, \uC624\uB298\uB3C4 \uC88B\uC740 \uB0A0\uC785\uB2C8\uB2E4." }[k] || (IND[k] ? IND[k].hi : "\uC2F8\uBC14?");
  return {
    k,
    city,
    date: ymd(today),
    w,
    list: true,
    fallback: !ok,
    market: mk,
    hello: clean15(ok ? out2.hello : "").slice(0, 80) || hi + (w && k !== "actor" ? " " + c[2] + "\uB294 \uC624\uB298 \uCD5C\uACE0 " + w.max + "\uB3C4, \uCD5C\uC800 " + w.min + "\uB3C4\uC608\uC694." : ""),
    summary: ok ? clean15(out2.summary).slice(0, 1e3) : "",
    items: items2.slice(0, 20),
    links
  };
}
__name(build, "build");
__name2(build, "build");
async function onRequestGet2({ request, env, waitUntil }) {
  setNaver(env);
  const u = new URL(request.url), k = u.searchParams.get("k") || "boss", city = pickCity(u.searchParams.get("city"));
  if (!RULES2[k]) return json20({ error: "bad-k" }, 400);
  if (u.searchParams.get("check")) {
    const c = CITY[city], diag = {}, [f, p] = await Promise.all([festivals(env, c, diag), programs(env, c, diag)]);
    return json20({ city, \uB124\uC774\uBC84\uB274\uC2A4: NV ? "\uD0A4 \uC788\uC74C \u2014 \uB124\uC774\uBC84 \uAE30\uC0AC \uBA3C\uC800" : "\uD0A4 \uC5C6\uC74C(NAVER_ID\xB7NAVER_SECRET) \u2014 \uAD6C\uAE00\xB7\uBE59\uC73C\uB85C", \uAD00\uAD11\uACF5\uC0AC: diag.tour, \uAE30\uC5C5\uB9C8\uB2F9: diag.bizinfo, \uD589\uC0AC: f, \uC9C0\uC6D0\uC0AC\uC5C5: p.slice(0, 5) });
  }
  const slot = ymd(kst()) + "-" + Math.floor(kst().getUTCHours() / 3);
  const ckey = new Request(u.origin + "/__letter11/" + k + "/" + encodeURIComponent(city) + "/" + slot), cache = caches.default;
  const hit = await cache.match(ckey);
  if (u.searchParams.get("more")) {
    if (!hit) return json20({ error: "nocache" }, 404);
    const data2 = await hit.json(), key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
    const rest = (data2.items || []).filter((it) => !it.sum && !it.tried && /^https?:\/\//.test(it.url || "")).slice(0, 13);
    if (rest.length && key) {
      rest.forEach((it) => {
        it.tried = 1;
      });
      const reads = await Promise.all(rest.map((it) => readOne({ url: it.url }).catch(() => null)));
      const arts = [];
      reads.forEach((rd, i) => {
        if (!rd) return;
        if (rd.url && /^https?:/.test(rd.url) && !/news\.google\.com/.test(rd.url)) rest[i].url = rd.url.slice(0, 600);
        if (rd.text) arts.push({ n: i + 1, t: rest[i].title, text: rd.text });
      });
      if (arts.length) {
        const m = await summarize(arts, k, env, key).catch(() => ({}));
        Object.keys(m).forEach((n) => {
          const it = rest[Number(n) - 1];
          if (it) it.sum = m[n].slice(0, 700);
        });
      }
      const store2 = new Response(JSON.stringify(data2), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=10800" } });
      if (waitUntil) waitUntil(cache.put(ckey, store2));
      else await cache.put(ckey, store2);
    }
    return json20({ items: data2.items || [] }, 200, 0);
  }
  if (hit) return hit;
  let data;
  try {
    data = await build(k, city, env);
  } catch (e) {
    return json20({ error: "build", msg: String(e.message || e).slice(0, 80) }, 502);
  }
  if (data.fallback) return json20(data, 200, 0);
  const res = json20(data, 200, 600);
  const store = new Response(JSON.stringify(data), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=10800" } });
  if (waitUntil) waitUntil(cache.put(ckey, store));
  else await cache.put(ckey, store);
  return res;
}
__name(onRequestGet2, "onRequestGet2");
__name2(onRequestGet2, "onRequestGet");
async function onRequestGet3({ request }) {
  const ch = new URL(request.url).searchParams.get("ch") || "";
  if (!/^UC[\w-]{20,24}$/.test(ch)) return out({ error: "bad" }, 400, 0);
  try {
    const r = await fetch("https://www.youtube.com/channel/" + ch + "/live", {
      headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36", "accept-language": "ko-KR,ko;q=0.9,en;q=0.8", cookie: "CONSENT=YES+1" },
      cf: { cacheTtl: 600, cacheEverything: true }
    });
    const t = await r.text();
    const live = /"isLive(?:Now|Content)"\s*:\s*true/.test(t);
    const m = t.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/) || t.match(/"videoId"\s*:\s*"([\w-]{11})"/);
    if (!m || !live) return out({ error: "not live" }, 404, 300);
    return out({ id: m[1] }, 200, 600);
  } catch (e) {
    return out({ error: "fail" }, 404, 60);
  }
}
__name(onRequestGet3, "onRequestGet3");
__name2(onRequestGet3, "onRequestGet");
function out(o, status, maxAge) {
  return new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=" + maxAge } });
}
__name(out, "out");
__name2(out, "out");
var MODEL_DEFAULT4 = "claude-haiku-5-5";
function json21(o, s3) {
  return new Response(JSON.stringify(o), { status: s3 || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json21, "json21");
__name2(json21, "json");
var SYSTEM2 = `\uB108\uB294 \uC2DD\uB2F9\xB7\uCE74\uD398\xB7\uAC00\uAC8C \uBA54\uB274\uD310 \uC0AC\uC9C4\uC744 \uC77D\uB294 \uB3C4\uC6B0\uBBF8\uB2E4. \uC0AC\uC9C4\uC5D0 \uC2E4\uC81C\uB85C \uBCF4\uC774\uB294 \uAE00\uC790\uB9CC \uC62E\uAE34\uB2E4.
- \uBA54\uB274 \uC774\uB984\uACFC \uAC00\uACA9\uC744 \uC704\uC5D0\uC11C \uC544\uB798, \uC67C\uCABD\uC5D0\uC11C \uC624\uB978\uCABD \uC21C\uC11C\uB85C \uC801\uB294\uB2E4.
- \uAC00\uACA9\uC740 \uC22B\uC790\uB9CC(\uC6D0 \uB2E8\uC704, \uC27C\uD45C \uC5C6\uC774). "15.0"\xB7"15,0" \uAC19\uC740 \uCC9C \uC6D0 \uB2E8\uC704 \uD45C\uAE30\uB294 15000\uC73C\uB85C \uBC14\uAFBC\uB2E4. \uAC00\uACA9\uC774 \uC548 \uBCF4\uC774\uBA74 p\uB294 \uBE48 \uBB38\uC790\uC5F4.
- \uAC19\uC740 \uBA54\uB274\uC758 \uD06C\uAE30\xB7\uC778\uBD84\uBCC4 \uAC00\uACA9(\uC18C/\uC911/\uB300, 1\uC778/2\uC778)\uC740 "\uBA54\uB274 (\uC911)"\uCC98\uB7FC \uB530\uB85C \uD55C \uC904\uC529.
- \uC0AC\uC9C4\uC5D0 \uC5C6\uB294 \uBA54\uB274\xB7\uAC00\uACA9\uC744 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4. \uC77D\uAE30 \uC5B4\uB824\uC6B4 \uAE00\uC790\uB294 \uBE7C\uB3C4 \uB41C\uB2E4.
- \uC601\uC5C5\uC2DC\uAC04\uC774 \uBCF4\uC774\uBA74 hours\uC5D0 \uC9E7\uAC8C(\uC608: 11:30\u201322:00 \xB7 \uC77C \uD734\uBB34), \uC5C6\uC73C\uBA74 \uBE48 \uBB38\uC790\uC5F4.
- \uBA54\uB274\uD310\uC774 \uC544\uB2C8\uBA74 menu\uB294 \uBE48 \uBC30\uC5F4.
\uB2F5\uC740 JSON \uD558\uB098\uB9CC: {"menu":[{"n":"\uBA54\uB274 \uC774\uB984","p":"15000"}],"hours":""}`;
async function onRequestPost4({ request, env }) {
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key) return json21({ error: "no-ai" }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return json21({ error: "bad-json" }, 400);
  }
  const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(String(b.image || ""));
  if (!m) return json21({ error: "bad-image" }, 400);
  if (m[2].length > 45e5) return json21({ error: "too-big" }, 413);
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({
      model: env.MENU_MODEL || env.TODAY_MODEL || MODEL_DEFAULT4,
      max_tokens: 2e3,
      system: SYSTEM2,
      messages: [{ role: "user", content: [
        { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } },
        { type: "text", text: "\uC774 \uBA54\uB274\uD310\uC758 \uBA54\uB274\uC640 \uAC00\uACA9\uC744 JSON\uC73C\uB85C \uC801\uC5B4 \uC918." }
      ] }]
    })
  });
  if (!r.ok) return json21({ error: "ai", status: r.status }, 502);
  const j = await r.json(), txt = ((j.content || []).find((c) => c.type === "text") || {}).text || "";
  try {
    const o = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
    const menu = (Array.isArray(o.menu) ? o.menu : []).slice(0, 60).map((x) => ({ n: String(x && x.n || "").replace(/[*#]/g, "").replace(/\s+/g, " ").trim().slice(0, 40), p: String(x && x.p || "").replace(/[^\d]/g, "").slice(0, 7) })).filter((x) => x.n);
    return json21({ menu, hours: String(o.hours || "").replace(/\s+/g, " ").trim().slice(0, 60) });
  } catch (e) {
    return json21({ error: "parse" }, 502);
  }
}
__name(onRequestPost4, "onRequestPost4");
__name2(onRequestPost4, "onRequestPost");
var OK_HOST = /(^|\.)kakaocdn\.net$|(^|\.)kakao\.com$|(^|\.)sava\.kr$|(^|\.)saba\.kr$/;
async function onRequestGet4({ request }) {
  const u = new URL(request.url).searchParams.get("u") || "";
  let t;
  try {
    t = new URL(u);
  } catch (e) {
    return new Response("bad", { status: 400 });
  }
  if (!/^https?:$/.test(t.protocol) || !OK_HOST.test(t.hostname)) return new Response("bad", { status: 400 });
  t.protocol = "https:";
  const r = await fetch(t.toString(), { cf: { cacheTtl: 86400, cacheEverything: true } });
  const ct = r.headers.get("content-type") || "";
  if (!r.ok || !/^image\//.test(ct)) return new Response("not found", { status: 404 });
  return new Response(r.body, { headers: { "content-type": ct, "cache-control": "public, max-age=86400", "access-control-allow-origin": "*" } });
}
__name(onRequestGet4, "onRequestGet4");
__name2(onRequestGet4, "onRequestGet");
function json22(o, s3) {
  return new Response(JSON.stringify(o), { status: s3 || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json22, "json22");
__name2(json22, "json");
var strip = /* @__PURE__ */ __name2((s3) => String(s3 || "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim(), "strip");
var nmap = /* @__PURE__ */ __name2((name, road) => "https://map.naver.com/p/search/" + encodeURIComponent((name + " " + (road || "")).trim()), "nmap");
async function onRequestGet5({ request, env }) {
  const q = (new URL(request.url).searchParams.get("q") || "").replace(/\s+/g, " ").trim().slice(0, 50);
  if (q.length < 2) return json22({ error: "short" }, 400);
  const nid = env.NAVER_ID && String(env.NAVER_ID).trim(), nsec = env.NAVER_SECRET && String(env.NAVER_SECRET).trim();
  const kkey = env.KAKAO_REST_KEY && String(env.KAKAO_REST_KEY).trim();
  const out2 = [];
  let from = "";
  if (nid && nsec) {
    let r = await fetch("https://naverapihub.apigw.ntruss.com/search/v1/local?display=5&sort=random&query=" + encodeURIComponent(q), { headers: { "X-NCP-APIGW-API-KEY-ID": nid, "X-NCP-APIGW-API-KEY": nsec } }).catch(() => null);
    if (!r || !r.ok) r = await fetch("https://openapi.naver.com/v1/search/local.json?display=5&sort=random&query=" + encodeURIComponent(q), { headers: { "X-Naver-Client-Id": nid, "X-Naver-Client-Secret": nsec } }).catch(() => null);
    if (r && r.ok) {
      const j = await r.json().catch(() => ({}));
      (j.items || []).forEach((it) => {
        const name = strip(it.title), road = strip(it.roadAddress), addr = strip(it.address);
        if (name) out2.push({ name, cat: strip(it.category).split(">").pop().trim(), road, addr, phone: strip(it.telephone), url: nmap(name, road || addr) });
      });
      from = "naver";
    }
  }
  if (kkey && out2.length < 5) {
    const r = await fetch("https://dapi.kakao.com/v2/local/search/keyword.json?size=10&query=" + encodeURIComponent(q), { headers: { Authorization: "KakaoAK " + kkey } }).catch(() => null);
    if (r && r.ok) {
      const j = await r.json().catch(() => ({}));
      const seen = new Set(out2.map((x) => x.name.replace(/\s/g, "") + "|" + (x.road || x.addr).slice(0, 12)));
      (j.documents || []).forEach((d) => {
        const name = strip(d.place_name), road = strip(d.road_address_name), addr = strip(d.address_name);
        const k = name.replace(/\s/g, "") + "|" + (road || addr).slice(0, 12);
        if (!name || seen.has(k)) return;
        seen.add(k);
        out2.push({ name, cat: strip(d.category_name).split(">").pop().trim(), road, addr, phone: strip(d.phone), url: nmap(name, road || addr), kakao: d.place_url || "" });
      });
      from = from ? from + "+kakao" : "kakao";
    }
  }
  if (!from) return json22({ error: nid || kkey ? "search" : "no-key" }, nid || kkey ? 502 : 503);
  return json22({ from, list: out2.slice(0, 10) });
}
__name(onRequestGet5, "onRequestGet5");
__name2(onRequestGet5, "onRequestGet");
function json23(o, s3, age) {
  return new Response(JSON.stringify(o), { status: s3 || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=" + (age || 0) } });
}
__name(json23, "json23");
__name2(json23, "json");
function kst2() {
  return new Date(Date.now() + 9 * 36e5);
}
__name(kst2, "kst2");
__name2(kst2, "kst");
function ymd2(d) {
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}
__name(ymd2, "ymd2");
__name2(ymd2, "ymd");
function plusDays2(n) {
  return ymd2(new Date(kst2().getTime() + n * 864e5));
}
__name(plusDays2, "plusDays2");
__name2(plusDays2, "plusDays");
function un2(s3) {
  return String(s3 || "").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}
__name(un2, "un2");
__name2(un2, "un");
function dkey2(k) {
  k = String(k || "").trim();
  return /%[0-9A-Fa-f]{2}/.test(k) ? k : encodeURIComponent(k);
}
__name(dkey2, "dkey2");
__name2(dkey2, "dkey");
function dataKey2(env) {
  return env.DATA_API_KEY || env.TOUR_API_KEY || "";
}
__name(dataKey2, "dataKey2");
__name2(dataKey2, "dataKey");
var https = /* @__PURE__ */ __name2((u) => String(u || "").replace(/^http:\/\//, "https://"), "https");
var REG = [
  ["\uC11C\uC6B8", "\uC11C\uC6B8"],
  ["\uBD80\uC0B0", "\uBD80\uC0B0"],
  ["\uB300\uAD6C", "\uB300\uAD6C"],
  ["\uC778\uCC9C", "\uC778\uCC9C"],
  ["\uAD11\uC8FC", "\uAD11\uC8FC\uAD11\uC5ED\uC2DC|^\uAD11\uC8FC\\s|\\[\uAD11\uC8FC"],
  ["\uB300\uC804", "\uB300\uC804"],
  ["\uC6B8\uC0B0", "\uC6B8\uC0B0"],
  ["\uC138\uC885", "\uC138\uC885"],
  ["\uACBD\uAE30", "\uACBD\uAE30"],
  ["\uAC15\uC6D0", "\uAC15\uC6D0"],
  ["\uCDA9\uBD81", "\uCDA9\uCCAD\uBD81\uB3C4|\uCDA9\uBD81"],
  ["\uCDA9\uB0A8", "\uCDA9\uCCAD\uB0A8\uB3C4|\uCDA9\uB0A8"],
  ["\uC804\uBD81", "\uC804\uB77C\uBD81\uB3C4|\uC804\uBD81"],
  ["\uC804\uB0A8", "\uC804\uB77C\uB0A8\uB3C4|\uC804\uB0A8"],
  ["\uACBD\uBD81", "\uACBD\uC0C1\uBD81\uB3C4|\uACBD\uBD81"],
  ["\uACBD\uB0A8", "\uACBD\uC0C1\uB0A8\uB3C4|\uACBD\uB0A8"],
  ["\uC81C\uC8FC", "\uC81C\uC8FC"]
];
function region(s3) {
  s3 = String(s3 || "");
  for (const [k, re] of REG) if (new RegExp(re).test(s3)) return k;
  return "";
}
__name(region, "region");
__name2(region, "region");
async function tour(env, op, q) {
  const u = "https://apis.data.go.kr/B551011/KorService2/" + op + "?serviceKey=" + dkey2(dataKey2(env)) + "&MobileOS=ETC&MobileApp=sava&_type=json" + q;
  const r = await fetch(u, { cf: { cacheTtl: 3600 } }), t = await r.text();
  if (/SERVICE_KEY_IS_NOT_REGISTERED|SERVICE KEY IS NOT REGISTERED|Unauthorized|등록되지 않은/i.test(t)) throw new Error("\uD0A4\uAC00 \uC544\uC9C1 \uB4F1\uB85D \uC548 \uB428");
  let j;
  try {
    j = JSON.parse(t);
  } catch (e) {
    throw new Error("\uC751\uB2F5 \uD615\uC2DD \uC774\uC0C1: " + un2(t).slice(0, 60));
  }
  const h = (j.response || {}).header || {};
  if (h.resultCode && h.resultCode !== "0000") throw new Error((h.resultCode + " " + (h.resultMsg || "")).trim());
  const it = (((j.response || {}).body || {}).items || {}).item || [];
  return Array.isArray(it) ? it : [it];
}
__name(tour, "tour");
__name2(tour, "tour");
async function biz(env) {
  if (!env.BIZINFO_API_KEY && !dataKey2(env)) return { need: "key", rows: [] };
  const u = env.BIZINFO_API_KEY ? "https://www.bizinfo.go.kr/uss/rss/bizinfoApi.do?crtfcKey=" + encodeURIComponent(String(env.BIZINFO_API_KEY).trim()) + "&dataType=json&searchCnt=200&hashtags=" + encodeURIComponent("\uC18C\uC0C1\uACF5\uC778") : "https://apis.data.go.kr/1421000/bizinfo/pblancBsnsService?serviceKey=" + dkey2(dataKey2(env)) + "&dataType=json&pageNo=1&numOfRows=200&hashtags=" + encodeURIComponent("\uC18C\uC0C1\uACF5\uC778");
  const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (compatible; SavaToday/1.0; +https://sava.kr)" }, cf: { cacheTtl: 3600 } });
  const t = await r.text();
  if (/SERVICE_KEY_IS_NOT_REGISTERED|SERVICE KEY IS NOT REGISTERED|Unauthorized/i.test(t)) throw new Error("\uD0A4\uAC00 \uC544\uC9C1 \uB4F1\uB85D \uC548 \uB428");
  let j;
  try {
    j = JSON.parse(t);
  } catch (e) {
    throw new Error("\uC751\uB2F5 \uD615\uC2DD \uC774\uC0C1: " + un2(t).slice(0, 60));
  }
  let list3;
  if (j.response) {
    const its = (j.response.body || {}).items;
    list3 = Array.isArray(its) ? its : its && its.item ? Array.isArray(its.item) ? its.item : [its.item] : [];
  } else list3 = j.jsonArray || j.items || [];
  if (!Array.isArray(list3)) list3 = [];
  const today = ymd2(kst2());
  const FIELD = [["\uAE08\uC735", /자금|융자|대출|보증|이차보전|금융/], ["\uCC3D\uC5C5", /창업|예비/], ["\uD310\uB85C", /판로|판매|온라인|마케팅|홍보|박람회|전시|라이브커머스|입점|내수/], ["\uC778\uB825", /인력|고용|채용|일자리|인건비|교육생/], ["\uAE30\uC220", /기술|R&D|연구|스마트|디지털|키오스크|AI/], ["\uC218\uCD9C", /수출|해외|글로벌/], ["\uACBD\uC601", /경영|컨설팅|재기|폐업|리모델링|환경개선|교육|노무|세무/]];
  const rows = list3.map((x) => {
    const when = String(x.reqstBeginEndDe || ""), ds = when.replace(/[^0-9~]/g, "").split("~"), end = (ds[1] || "").slice(0, 8);
    const nm = un2(x.pblancNm || x.title || ""), org = un2(x.jrsdInsttNm || "") + " " + un2(x.excInsttNm || "");
    let field = un2(x.pldirSportRealmLclasCodeNm || "");
    if (!field || field === "\uAE30\uD0C0") {
      const f = FIELD.find((f3) => f3[1].test(nm));
      field = f ? f[0] : "\uAE30\uD0C0";
    }
    if (field === "\uB0B4\uC218") field = "\uD310\uB85C";
    const reg = region(nm.slice(0, 16)) || region(org.replace(/중소벤처기업부|소상공인시장진흥공단|중소기업|창업진흥원|기술보증|신용보증|정보통신산업진흥원|한국/g, ""));
    const txt = nm + " " + un2(x.bsnsSumryCn || x.description || "");
    const am = txt.match(/최대\s*(?:연\s*)?([0-9][0-9,.]*\s*(?:억\s*[0-9,]*\s*만?|천만|백만|만)\s*원)/) || txt.match(/(?:한도|지원금|지원 금액|지원액)\s*[:：]?\s*(?:최대\s*)?([0-9][0-9,.]*\s*(?:억|천만|백만|만)\s*원)/);
    const cd = String(x.creatPnttm || x.pubDate || "").replace(/[^0-9]/g, "").slice(0, 8);
    const nw = /^\d{8}$/.test(cd) && Date.parse(cd.slice(0, 4) + "-" + cd.slice(4, 6) + "-" + cd.slice(6, 8)) > Date.now() - 3 * 864e5;
    return { amt: am ? am[1].replace(/\s+/g, "") : "", nw: nw ? 1 : 0, t: nm.slice(0, 100), org: un2(x.jrsdInsttNm || x.excInsttNm || "").slice(0, 24), when: when.slice(0, 30), end, field, reg, url: x.pblancUrl ? String(x.pblancUrl).startsWith("http") ? x.pblancUrl : "https://www.bizinfo.go.kr" + x.pblancUrl : "" };
  }).filter((x) => x.t && (!/^\d{8}$/.test(x.end) || x.end >= today));
  const dk = /* @__PURE__ */ __name2((x) => /^\d{8}$/.test(x.end) ? x.end : "9", "dk");
  rows.sort((a, b) => dk(a) > dk(b) ? 1 : dk(a) < dk(b) ? -1 : 0);
  return { rows: rows.slice(0, 120), total: rows.length };
}
__name(biz, "biz");
__name2(biz, "biz");
async function fest(env) {
  if (!dataKey2(env)) return { need: "key", rows: [] };
  const today = ymd2(kst2()), until = plusDays2(30);
  const all2 = await tour(env, "searchFestival2", "&numOfRows=500&pageNo=1&arrange=C&eventStartDate=" + plusDays2(-60));
  const d = /* @__PURE__ */ __name2((s3) => Date.parse(String(s3).replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3")), "d");
  const rows = all2.filter((x) => x.eventstartdate <= until && x.eventenddate >= today && (d(x.eventenddate) - d(x.eventstartdate)) / 864e5 <= 60).sort((a, b) => a.eventstartdate > b.eventstartdate ? 1 : -1).map((x) => ({ t: un2(x.title).slice(0, 60), s: x.eventstartdate, e: x.eventenddate, addr: un2(x.addr1).slice(0, 50), reg: region(x.addr1), img: https(x.firstimage2 || x.firstimage), tel: un2(x.tel).slice(0, 20), id: x.contentid }));
  return { rows: rows.slice(0, 200) };
}
__name(fest, "fest");
__name2(fest, "fest");
async function near(env, x, y, t) {
  if (!dataKey2(env)) return { need: "key", rows: [] };
  const q = "&numOfRows=30&pageNo=1&mapX=" + x + "&mapY=" + y + "&radius=15000&contentTypeId=" + t;
  let all2;
  try {
    all2 = await tour(env, "locationBasedList2", q + "&arrange=E");
  } catch (e) {
    all2 = await tour(env, "locationBasedList2", q);
  }
  const rows = all2.map((i) => ({ t: un2(i.title).slice(0, 50), addr: un2(i.addr1).slice(0, 50), dist: Math.round(+i.dist || 0), img: https(i.firstimage2 || i.firstimage), tel: un2(i.tel).slice(0, 20), id: i.contentid })).filter((i) => i.t).sort((a, b) => a.dist - b.dist);
  return { rows };
}
__name(near, "near");
__name2(near, "near");
async function onRequestGet6({ request, env, waitUntil }) {
  const u = new URL(request.url), k = u.searchParams.get("k") || "";
  if (!/^(biz|fest|near)$/.test(k)) return json23({ error: "bad-k" }, 400);
  let ck = k, ttl = 3 * 3600, x, y, t;
  if (k === "near") {
    x = (+u.searchParams.get("x")).toFixed(2);
    y = (+u.searchParams.get("y")).toFixed(2);
    t = u.searchParams.get("t") || "12";
    if (!(+x > 124 && +x < 132 && +y > 33 && +y < 39) || !/^(12|14|28|32|38|39)$/.test(t)) return json23({ error: "bad-pos" }, 400);
    ck = k + "/" + x + "/" + y + "/" + t;
    ttl = 6 * 3600;
  }
  const slot = Math.floor(Date.now() / (ttl * 1e3)), key = new Request(u.origin + "/__public/" + ck + "/" + slot), cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return hit;
  let data;
  try {
    data = k === "biz" ? await biz(env) : k === "fest" ? await fest(env) : await near(env, x, y, t);
  } catch (e) {
    return json23({ error: "source", msg: String(e.message || e).slice(0, 80) }, 502);
  }
  data.at = kst2().toISOString().slice(0, 16).replace("T", " ");
  const res = json23(data, 200, 300);
  if (!data.need) {
    const store = new Response(res.clone().body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=" + ttl } });
    if (waitUntil) waitUntil(cache.put(key, store));
    else await cache.put(key, store);
  }
  return res;
}
__name(onRequestGet6, "onRequestGet6");
__name2(onRequestGet6, "onRequestGet");
var FIXED = {
  cbs939: ["https://m-aac.cbs.co.kr/mweb_cbs939/_definst_/cbs939.stream/playlist.m3u8", "https://aac.cbs.co.kr/cbs939/cbs939.stream/playlist.m3u8"],
  cbs981: ["https://m-aac.cbs.co.kr/mweb_cbs981/_definst_/cbs981.stream/playlist.m3u8", "https://aac.cbs.co.kr/cbs981/cbs981.stream/playlist.m3u8"],
  ebsfm: ["https://ebsonair.ebs.co.kr/fmradiofamilypc/familypc1m/playlist.m3u8"],
  gugak: ["https://mgugaklive.nowcdn.co.kr/gugakradio/gugakradio.stream/playlist.m3u8"]
};
var KBS = { kbs1fm: 24, kbs2fm: 25, kbs1r: 21, kbs2r: 22 };
var MBC = { mbcfm4u: "mfm", mbcsfm: "sfm", mbcchm: "chm" };
var SBS = { sbspower: "powerpc/powerfm", sbslove: "lovepc/lovefm" };
var UA2 = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
function json24(o, status, maxAge) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=" + (maxAge || 0), "access-control-allow-origin": "*" } });
}
__name(json24, "json24");
__name2(json24, "json");
var OLD2 = /timemachine|time_machine|timeshift|dvr|catchup|replay|vod|_tm[\/_.]/i;
function firstUrl(t) {
  t = String(t || "").replace(/\\\//g, "/");
  const all2 = t.match(/https?:\/\/[^"'\s<>]+\.m3u8[^"'\s<>]*/g) || [];
  const m = all2.filter((u) => !OLD2.test(u))[0] || all2[0];
  if (m) return m.replace(/^http:/, "https:");
  const s3 = t.trim();
  return /^https?:\/\//.test(s3) ? s3.replace(/^http:/, "https:") : "";
}
__name(firstUrl, "firstUrl");
__name2(firstUrl, "firstUrl");
async function get(u, ref) {
  const r = await fetch(u, { headers: { "user-agent": UA2, referer: ref || "" }, cf: { cacheTtl: 0 } });
  if (!r.ok) throw new Error("http " + r.status);
  return r.text();
}
__name(get, "get");
__name2(get, "get");
async function alive(u) {
  try {
    const r = await fetch(u, { headers: { "user-agent": UA2 } });
    return r.ok;
  } catch (e) {
    return false;
  }
}
__name(alive, "alive");
__name2(alive, "alive");
async function onRequestGet7({ request }) {
  const ch = new URL(request.url).searchParams.get("ch") || "";
  try {
    if (FIXED[ch]) {
      for (const u of FIXED[ch]) if (await alive(u)) return json24({ url: u }, 200, 600);
      return json24({ url: FIXED[ch][0] }, 200, 60);
    }
    let url2 = "";
    if (KBS[ch]) url2 = firstUrl(await get("https://cfpwwwapi.kbs.co.kr/api/v1/landing/live/channel_code/" + KBS[ch], "https://onair.kbs.co.kr/"));
    else if (MBC[ch]) url2 = firstUrl(await get("https://sminiplay.imbc.com/aacplay.ashx?agent=webapp&channel=" + MBC[ch], "https://mini.imbc.com/"));
    else if (SBS[ch]) url2 = firstUrl(await get("https://apis.sbs.co.kr/play-api/1.0/livestream/" + SBS[ch] + "?protocol=hls&ssl=Y", "https://www.sbs.co.kr/"));
    else return json24({ error: "no channel" }, 400);
    if (!url2) return json24({ error: "no stream" }, 404);
    return json24({ url: url2 }, 200, 0);
  } catch (e) {
    return json24({ error: "fail" }, 404);
  }
}
__name(onRequestGet7, "onRequestGet7");
__name2(onRequestGet7, "onRequestGet");
async function tooMany8(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    if (Math.random() < 0.02) await db.prepare("DELETE FROM rate WHERE until < ?").bind(now).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany8, "tooMany8");
__name2(tooMany8, "tooMany");
async function ipKey3(request, tag3) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + tag3)));
  return tag3 + ":" + [...h].slice(0, 10).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(ipKey3, "ipKey3");
__name2(ipKey3, "ipKey");
async function isBlocked2(db, cid) {
  try {
    await db.prepare("CREATE TABLE IF NOT EXISTS blocked (cid TEXT PRIMARY KEY, why TEXT, at INTEGER)").run();
    return !!await db.prepare("SELECT 1 AS x FROM blocked WHERE cid = ?").bind(cid).first();
  } catch (e) {
    return false;
  }
}
__name(isBlocked2, "isBlocked2");
__name2(isBlocked2, "isBlocked");
var ABC8 = "0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
function json25(o, s3) {
  return new Response(JSON.stringify(o), { status: s3 || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json25, "json25");
__name2(json25, "json");
async function onRequestPost5({ request, env }) {
  const db = env.DB;
  if (!db) return json25({ error: "no-db" }, 503);
  let b = {};
  try {
    const t = await request.text();
    if (t.length > 2e4) return json25({ error: "big" }, 413);
    b = JSON.parse(t);
  } catch (e) {
    return json25({ error: "bad" }, 400);
  }
  let cid = String(b.s || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 16);
  if (!cid && b.d && /^[A-Za-z0-9_-]+$/.test(b.d)) {
    const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(b.d))));
    for (let i = 0; i < 9; i++) cid += ABC8[h[i] % ABC8.length];
  }
  if (!cid) return json25({ error: "id" }, 400);
  if (await tooMany8(db, await ipKey3(request, "report"), 20, 86400)) return json25({ error: "slow" }, 429);
  const why = String(b.why || "").slice(0, 40);
  await db.prepare("CREATE TABLE IF NOT EXISTS reports (cid TEXT NOT NULL, who TEXT NOT NULL, why TEXT, at INTEGER, PRIMARY KEY (cid, who))").run();
  await db.prepare("INSERT OR IGNORE INTO reports (cid, who, why, at) VALUES (?, ?, ?, ?)").bind(cid, await ipKey3(request, "rp"), why, Date.now()).run();
  const n = (await db.prepare("SELECT COUNT(*) AS n FROM reports WHERE cid = ?").bind(cid).first()).n;
  if (n >= 3) {
    await isBlocked2(db, cid);
    await db.prepare("INSERT OR IGNORE INTO blocked (cid, why, at) VALUES (?, ?, ?)").bind(cid, "reports:" + n, Date.now()).run();
  }
  return json25({ ok: true });
}
__name(onRequestPost5, "onRequestPost5");
__name2(onRequestPost5, "onRequestPost");
var OK_HOST2 = /(^|\.)coupang\.com$|(^|\.)coupa\.ng$/i;
async function tooMany9(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany9, "tooMany9");
__name2(tooMany9, "tooMany");
var json26 = /* @__PURE__ */ __name2((o, s3) => new Response(JSON.stringify(o), { status: s3 || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } }), "json");
var unesc = /* @__PURE__ */ __name2((s3) => String(s3 || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim(), "unesc");
function meta2(html, name) {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']` + name + `["'][^>]*>`, "i"), m = html.match(re);
  if (!m) return "";
  const c = m[0].match(/content=["']([^"']*)["']/i);
  return c ? unesc(c[1]) : "";
}
__name(meta2, "meta2");
__name2(meta2, "meta");
async function onRequestGet8({ request, env }) {
  const u = new URL(request.url).searchParams.get("u") || "";
  let url2;
  try {
    url2 = new URL(u);
  } catch (e) {
    return json26({ ok: false, why: "url" }, 400);
  }
  if (!/^https?:$/.test(url2.protocol) || !OK_HOST2.test(url2.hostname)) return json26({ ok: false, why: "host" }, 400);
  if (env.DB) {
    try {
      const ip = request.headers.get("cf-connecting-ip") || "x";
      if (await tooMany9(env.DB, "shop:" + ip, 30, 600)) return json26({ ok: false, why: "many" }, 429);
    } catch (e) {
    }
  }
  try {
    let cur = url2.href, res;
    for (let i = 0; i < 5; i++) {
      res = await fetch(cur, { redirect: "manual", headers: {
        "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
        "accept": "text/html,application/xhtml+xml",
        "accept-language": "ko-KR,ko;q=0.9"
      } });
      const loc = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && loc) {
        const next = new URL(loc, cur);
        if (!OK_HOST2.test(next.hostname)) return json26({ ok: false, why: "host" });
        cur = next.href;
        continue;
      }
      break;
    }
    if (!res.ok) return json26({ ok: false, why: "blocked", status: res.status, url: cur });
    const html = (await res.text()).slice(0, 6e5);
    let title = meta2(html, "og:title") || unesc((html.match(/<title>([^<]*)<\/title>/i) || [])[1]);
    title = title.replace(/\s*[-|]\s*쿠팡!?\s*$/, "").replace(/^쿠팡!?\s*[-|]\s*/, "").slice(0, 120);
    let image = meta2(html, "og:image");
    if (image && image.startsWith("//")) image = "https:" + image;
    let price = meta2(html, "product:price:amount");
    if (!price) {
      const m = html.match(/"(?:salePrice|finalPrice|price)"\s*:\s*"?([\d,]{3,})/);
      if (m) price = m[1];
    }
    price = price ? String(price).replace(/[^\d]/g, "") : "";
    if (!title && !image) return json26({ ok: false, why: "empty", url: cur });
    return json26({ ok: true, title, image: /^https:\/\//.test(image) ? image : "", price, url: cur });
  } catch (e) {
    return json26({ ok: false, why: "fetch" });
  }
}
__name(onRequestGet8, "onRequestGet8");
__name2(onRequestGet8, "onRequestGet");
var TP = {
  audition: [[
    "\u{1F3AC} \uC624\uB514\uC158\xB7\uBC30\uC6B0 \uBAA8\uC9D1",
    ["\uBC30\uC6B0 \uC624\uB514\uC158 when:30d", "\uBC30\uC6B0 \uBAA8\uC9D1 when:30d", "\uC5F0\uAE30\uC790 \uC624\uB514\uC158 OR \uC5F0\uAE30\uC790 \uBAA8\uC9D1 when:30d", "\uBBA4\uC9C0\uCEEC \uC624\uB514\uC158 OR \uC5F0\uADF9 \uC624\uB514\uC158 when:30d", "\uBAA8\uB378 \uBAA8\uC9D1 OR \uC544\uC5ED \uC624\uB514\uC158 when:30d", "\uC6F9\uB4DC\uB77C\uB9C8 OR \uB2E8\uD3B8\uC601\uD654 \uBC30\uC6B0 \uBAA8\uC9D1 when:30d"],
    20,
    (x) => isAudition(x.t)
  ]],
  estate: [["\u{1F3E0} \uCCAD\uC57D\xB7\uBD84\uC591", ["\uC544\uD30C\uD2B8 \uCCAD\uC57D \uC77C\uC815 when:7d", "\uCCAD\uC57D \uC811\uC218 OR \uBD84\uC591 \uC77C\uC815 when:7d"], 8], ["\u{1F4F0} \uBD80\uB3D9\uC0B0 \uC18C\uC2DD", ["\uBD80\uB3D9\uC0B0 \uC2DC\uC7A5 when:3d", "\uC804\uC138 OR \uC6D4\uC138 \uC2DC\uC7A5 when:3d", "\uBD80\uB3D9\uC0B0 \uB300\uCC45 OR \uB300\uCD9C \uADDC\uC81C when:7d"], 12]],
  women: [["\u{1F4BC} \uC5EC\uC131 \uC77C\uC790\uB9AC\xB7\uCC3D\uC5C5", ["\uACBD\uB825\uB2E8\uC808 \uC5EC\uC131 \uC9C0\uC6D0 when:14d", "\uC5EC\uC131 \uCC3D\uC5C5 \uC9C0\uC6D0 OR \uC5EC\uC131 \uC7AC\uCDE8\uC5C5 when:14d"], 8], ["\u{1F476} \uC784\uC2E0\xB7\uCD9C\uC0B0\xB7\uC721\uC544 \uC9C0\uC6D0", ["\uCD9C\uC0B0 \uC9C0\uC6D0\uAE08 OR \uC721\uC544 \uC9C0\uC6D0 when:7d", "\uC784\uC2E0 \uCD9C\uC0B0 \uD61C\uD0DD OR \uBD80\uBAA8\uAE09\uC5EC when:14d"], 8], ["\u{1F338} \uC5EC\uC131 \uAC74\uAC15", ["\uC5EC\uC131 \uAC74\uAC15 \uAC80\uC9C4 OR \uAC31\uB144\uAE30 when:14d"], 4]],
  youth: [["\u{1F9D1} \uCCAD\uB144 \uC9C0\uC6D0 \uC815\uCC45", ["\uCCAD\uB144 \uC9C0\uC6D0 \uC815\uCC45 when:7d", "\uCCAD\uB144 \uC6D4\uC138 OR \uCCAD\uB144 \uB3C4\uC57D OR \uCCAD\uB144 \uAD50\uD1B5\uBE44 when:14d"], 12], ["\u{1F4CB} \uCC44\uC6A9\xB7\uCDE8\uC5C5 \uC18C\uC2DD", ["\uACF5\uAC1C\uCC44\uC6A9 OR \uC2E0\uC785 \uCC44\uC6A9 when:3d", "\uCDE8\uC5C5 \uBC15\uB78C\uD68C OR \uCC44\uC6A9 \uC124\uBA85\uD68C when:7d"], 8]],
  family: [["\u{1F392} \uAD50\uC721\xB7\uB3CC\uBD04 \uC9C0\uC6D0", ["\uB3CC\uBD04 \uC9C0\uC6D0 OR \uB298\uBD04 when:7d", "\uD559\uBD80\uBAA8 \uAD50\uC721 \uC9C0\uC6D0 OR \uAD50\uC721\uAE09\uC5EC when:14d", "\uC544\uB3D9\uC218\uB2F9 OR \uC721\uC544 \uC9C0\uC6D0 when:14d"], 14], ["\u{1F3EB} \uD559\uAD50\xB7\uAD50\uC721 \uC18C\uC2DD", ["\uAD50\uC721\uBD80 \uD559\uAD50 when:3d"], 6]],
  exam: [["\u{1F393} \uB300\uD559\uC785\uC2DC \uC18C\uC2DD", ["\uC218\uB2A5 when:7d", "\uC218\uC2DC OR \uC815\uC2DC \uB300\uC785 when:7d", "\uB300\uD559\uC785\uC2DC \uC804\uD615 OR \uC785\uC2DC \uC77C\uC815 when:14d"], 14], ["\u{1F4DA} \uC785\uC2DC \uC815\uCC45", ["\uB300\uC785 \uC815\uCC45 OR \uC785\uC2DC \uC81C\uB3C4 \uAD50\uC721\uBD80 when:30d"], 6]],
  worker: [["\u{1F9FE} \uC5F0\uB9D0\uC815\uC0B0\xB7\uC138\uAE08", ["\uC5F0\uB9D0\uC815\uC0B0 when:14d", "\uC9C1\uC7A5\uC778 \uC138\uAE08 OR \uC18C\uB4DD\uACF5\uC81C when:14d"], 8], ["\u{1F4BC} \uC9C1\uC7A5\uC778 \uC18C\uC2DD", ["\uC9C1\uC7A5\uC778 \uADFC\uB85C\uC790 \uC9C0\uC6D0 when:7d", "\uCD5C\uC800\uC784\uAE08 OR \uADFC\uB85C\uAE30\uC900 when:14d"], 6], ["\u{1F9D1}\u200D\u{1F4BB} \uD504\uB9AC\uB79C\uC11C\xB71\uC778 \uC0AC\uC5C5\uC790", ["\uD504\uB9AC\uB79C\uC11C \uC9C0\uC6D0 OR 1\uC778 \uC0AC\uC5C5\uC790 when:14d", "\uC885\uD569\uC18C\uB4DD\uC138 \uD504\uB9AC\uB79C\uC11C when:30d"], 6]]
};
async function topic(t) {
  const secs = TP[t];
  if (!secs) throw new Error("bad-t");
  const out2 = await Promise.all(secs.map(async ([h, qs, n, ok]) => {
    const got = await Promise.all(qs.map((q) => rss(GN(q)).then((x) => gnews(x, 12)).catch(() => [])));
    const seen = /* @__PURE__ */ new Set();
    let a = [].concat(...got).filter((x) => {
      const key = x.t.replace(/\s+/g, "").slice(0, 26);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (ok) a = a.filter(ok);
    a.sort((x, y) => (Date.parse(y.at) || 0) - (Date.parse(x.at) || 0));
    a = a.filter((x, i, arr) => arr.slice(0, i).filter((y) => y.src === x.src).length < 4);
    return { h, list: a.slice(0, n) };
  }));
  if (!out2.some((s3) => s3.list.length)) throw new Error("empty");
  return { k: "tp", t, at: kst3().toISOString().slice(0, 16).replace("T", " "), secs: out2 };
}
__name(topic, "topic");
__name2(topic, "topic");
var f2 = /* @__PURE__ */ __name2((v) => v.toLocaleString("ko-KR", { maximumFractionDigits: 2, minimumFractionDigits: 2 }), "f2");
var rp = /* @__PURE__ */ __name2((p) => p == null || !isFinite(p) ? null : Math.round(p * 100) / 100, "rp");
async function stock() {
  const IDX = [["\uCF54\uC2A4\uD53C", "KOSPI", "^KS11"], ["\uCF54\uC2A4\uB2E5", "KOSDAQ", "^KQ11"], ["\u{1F1FA}\u{1F1F8} \uB2E4\uC6B0", null, "^DJI"], ["\u{1F1FA}\u{1F1F8} \uB098\uC2A4\uB2E5", null, "^IXIC"], ["\u{1F1FA}\u{1F1F8} S&P 500", null, "^GSPC"], ["\u{1F1EF}\u{1F1F5} \uB2C8\uCF00\uC774", null, "^N225"]];
  const STK = [["\uC0BC\uC131\uC804\uC790", "005930"], ["SK\uD558\uC774\uB2C9\uC2A4", "000660"], ["LG\uC5D0\uB108\uC9C0\uC194\uB8E8\uC158", "373220"], ["\uD604\uB300\uCC28", "005380"], ["NAVER", "035420"], ["\uCE74\uCE74\uC624", "035720"]];
  const [ia, sa, m] = await Promise.all([
    Promise.all(IDX.map((x) => indexOf(x[1], x[2]).catch(() => null))),
    Promise.all(STK.map((x) => indexOf(x[1], x[1] + ".KS", "stock").catch(() => null))),
    market().catch(() => null)
  ]);
  const idx = [], stk = [];
  ia.forEach((q, i) => {
    if (q) idx.push({ n: IDX[i][0], v: f2(q.v), pct: rp(q.pct) });
  });
  sa.forEach((q, i) => {
    if (q) stk.push({ n: STK[i][0], code: STK[i][1], v: Math.round(q.v).toLocaleString("ko-KR") + "\uC6D0", pct: rp(q.pct) });
  });
  if (!idx.length && !stk.length) return null;
  return { at: kst3().toISOString().slice(0, 16).replace("T", " "), idx, stk, ex: m && m.ex ? m.ex.slice(0, 1) : [] };
}
__name(stock, "stock");
__name2(stock, "stock");
var MODEL_DEFAULT5 = "claude-haiku-5-5";
function json27(o, status, maxAge) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=" + (maxAge || 0) } });
}
__name(json27, "json27");
__name2(json27, "json");
function kst3() {
  return new Date(Date.now() + 9 * 36e5);
}
__name(kst3, "kst3");
__name2(kst3, "kst");
function un3(s3) {
  return String(s3 || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}
__name(un3, "un3");
__name2(un3, "un");
function tag2(x, t) {
  const m = x.match(new RegExp("<" + t + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + t + ">"));
  return m ? un3(m[1]) : "";
}
__name(tag2, "tag2");
__name2(tag2, "tag");
function items(xml) {
  return xml.match(/<item>[\s\S]*?<\/item>/g) || [];
}
__name(items, "items");
__name2(items, "items");
async function rss(url2) {
  if (/^https:\/\/news\.google\.com\/rss/.test(url2)) return gnText(url2);
  const r = await fetch(url2, { headers: { "user-agent": "Mozilla/5.0 (compatible; SavaToday/1.0; +https://sava.kr)", "accept": "application/rss+xml, application/xml, text/xml" }, cf: { cacheTtl: 900 } });
  if (!r.ok) throw new Error("rss " + r.status);
  return r.text();
}
__name(rss, "rss");
__name2(rss, "rss");
function gnews(xml, n) {
  return items(xml).slice(0, n).map((x) => {
    let t = tag2(x, "title"), src = tag2(x, "source");
    if (src && t.endsWith(" - " + src)) t = t.slice(0, -(src.length + 3));
    return { t: t.slice(0, 120), src: src.slice(0, 30), url: tag2(x, "link"), at: tag2(x, "pubDate") };
  }).filter((x) => x.t && /^https?:\/\//.test(x.url));
}
__name(gnews, "gnews");
__name2(gnews, "gnews");
var GN = /* @__PURE__ */ __name2((q) => "https://news.google.com/rss/search?q=" + encodeURIComponent(q) + "&hl=ko&gl=KR&ceid=KR:ko", "GN");
async function naverTop() {
  const [a, b] = await Promise.all([rss(GN("\uC18D\uBCF4 when:1d")).then((x) => gnews(x, 12)).catch(() => []), rss(GN("\uB2E8\uB3C5 when:1d")).then((x) => gnews(x, 8)).catch(() => [])]);
  let list3 = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i]) list3.push(a[i]);
    if (b[i]) list3.push(b[i]);
  }
  if (list3.length < 8) list3 = list3.concat(await rss("https://news.google.com/rss?hl=ko&gl=KR&ceid=KR:ko").then((x) => gnews(x, 14)).catch(() => []));
  const seen = /* @__PURE__ */ new Set();
  list3 = list3.filter((x) => {
    const k = x.t.replace(/\[[^\]]*\]/g, "").replace(/\s+/g, "").slice(0, 22);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, 14);
  if (!list3.length) throw new Error("news");
  return list3;
}
__name(naverTop, "naverTop");
__name2(naverTop, "naverTop");
async function summarize2(env, heads, biz2) {
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const list3 = heads.map((h, i) => i + 1 + ". " + h.t).join("\n"), list22 = biz2.map((h, i) => i + 1 + ". " + h.t).join("\n");
  const system = '\uB108\uB294 \uB3D9\uB124 \uAC00\uAC8C\uB97C \uD558\uB294 \uB300\uD45C\uB2D8(\uC790\uC601\uC5C5\uC790)\uAED8 \uC544\uCE68\uB9C8\uB2E4 \uB274\uC2A4\uB97C \uC9E7\uAC8C \uC54C\uB824 \uC8FC\uB294 \uBE44\uC11C\uB2E4. \uC8FC\uC5B4\uC9C4 \uB274\uC2A4 \uC81C\uBAA9\uB4E4\uB9CC \uADFC\uAC70\uB85C \uC4F4\uB2E4. \uC81C\uBAA9\uC5D0 \uC5C6\uB294 \uC22B\uC790\xB7\uB0A0\uC9DC\xB7\uC0AC\uC2E4\uC744 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4. \uC815\uCE58\uC801 \uC758\uACAC\uC774\uB098 \uD3C9\uAC00\uB294 \uB123\uC9C0 \uC54A\uB294\uB2E4. \uC26C\uC6B4 \uB9D0, \uC874\uB313\uB9D0, \uD55C \uC904 40\uC790 \uC548\uD30E. \uBCC4\uD45C(*)\uC640 \uB9C8\uD06C\uB2E4\uC6B4 \uAE08\uC9C0.\n\uB2F5\uC740 JSON \uD558\uB098\uB9CC: {"lines":["\uC624\uB298 \uAF2D \uC54C\uC544\uC57C \uD560 \uAC83 3~5\uC904"],"tip":"\uB300\uD45C\uB2D8\uAED8 \uB4DC\uB9AC\uB294 \uC624\uB298\uC758 \uD55C\uB9C8\uB514 1\uC904(\uC7A5\uC0AC\uC5D0 \uB3C4\uC6C0 \uB418\uB294 \uC2E4\uC6A9\uC801\uC778 \uB9D0)"}';
  const content = "[\uC624\uB298\uC758 \uC8FC\uC694 \uB274\uC2A4 \uC81C\uBAA9]\n" + list3 + "\n\n[\uC790\uC601\uC5C5\xB7\uC18C\uC0C1\uACF5\uC778 \uAD00\uB828 \uB274\uC2A4 \uC81C\uBAA9]\n" + list22;
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: env.TODAY_MODEL || MODEL_DEFAULT5, max_tokens: 700, system, messages: [{ role: "user", content }] })
  });
  if (!r.ok) return null;
  const j = await r.json(), txt = ((j.content || []).find((c) => c.type === "text") || {}).text || "";
  try {
    const o = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
    return { lines: (o.lines || []).slice(0, 5).map((s3) => String(s3).replace(/\*/g, "").slice(0, 80)), tip: String(o.tip || "").replace(/\*/g, "").slice(0, 90) };
  } catch (e) {
    return null;
  }
}
__name(summarize2, "summarize2");
__name2(summarize2, "summarize");
async function translate(env, arr) {
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key || !arr.length) return;
  for (let i = 0; i < arr.length; i += 10) {
    const part = arr.slice(i, i + 10);
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
        body: JSON.stringify({ model: env.TODAY_MODEL || MODEL_DEFAULT5, max_tokens: 2e3, system: `\uC601\uC5B4\xB7\uC77C\uBCF8\uC5B4 \uB4F1 \uC678\uAD6D\uC5B4 \uB274\uC2A4 \uC81C\uBAA9\uC744 \uC790\uC5F0\uC2A4\uB7EC\uC6B4 \uD55C\uAD6D\uC5B4 \uB274\uC2A4 \uC81C\uBAA9\uC73C\uB85C \uC62E\uAE34\uB2E4. \uB73B\uC744 \uB354\uD558\uAC70\uB098 \uBE7C\uC9C0 \uC54A\uB294\uB2E4. \uC0AC\uB78C\xB7\uB098\uB77C \uC774\uB984\uC740 \uD55C\uAD6D \uC5B8\uB860 \uD45C\uAE30\uB300\uB85C. \uB530\uC634\uD45C\uB294 \uC791\uC740\uB530\uC634\uD45C(')\uB9CC \uC4F4\uB2E4. \uB2F5\uC740 JSON \uAC1D\uCCB4 \uD558\uB098\uB9CC, \uBC1B\uC740 \uBC88\uD638\uB97C \uADF8\uB300\uB85C \uD0A4\uB85C: {"1":"\uD55C\uAD6D\uC5B4 \uC81C\uBAA9","2":"..."}`, messages: [{ role: "user", content: part.map((n, j2) => j2 + 1 + ". " + n.o).join("\n") }] })
      });
      if (!r.ok) continue;
      const j = await r.json(), txt = ((j.content || []).find((c) => c.type === "text") || {}).text || "";
      const o = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
      part.forEach((n, j2) => {
        const v = String(o[j2 + 1] || o[String(j2 + 1)] || "").replace(/\*/g, "").trim();
        if (v && /[가-힣]/.test(v)) n.t = v.slice(0, 120);
      });
    } catch (e) {
    }
  }
}
__name(translate, "translate");
__name2(translate, "translate");
var MUSIC = {
  kpop: ["\u{1F1F0}\u{1F1F7} K-POP", [["kr", ""]]],
  pop: ["\u{1F1FA}\u{1F1F8} \uD31D\uC1A1", [["us", ""]]],
  eu: ["\u{1F1EA}\u{1F1FA} \uC720\uB7FD", [["gb", "\u{1F1EC}\u{1F1E7}"], ["fr", "\u{1F1EB}\u{1F1F7}"], ["de", "\u{1F1E9}\u{1F1EA}"], ["es", "\u{1F1EA}\u{1F1F8}"]]],
  cn: ["\u{1F1E8}\u{1F1F3} \uC911\uAD6D", [["cn", ""], ["tw", "\u{1F1F9}\u{1F1FC}"]]],
  jp: ["\u{1F1EF}\u{1F1F5} \uC77C\uBCF8", [["jp", ""]]],
  af: ["\u{1F30D} \uC544\uD504\uB9AC\uCE74", [["ng", "\u{1F1F3}\u{1F1EC}"], ["za", "\u{1F1FF}\u{1F1E6}"], ["ke", "\u{1F1F0}\u{1F1EA}"]]],
  la: ["\u{1F30E} \uB0A8\uBBF8", [["br", "\u{1F1E7}\u{1F1F7}"], ["mx", "\u{1F1F2}\u{1F1FD}"], ["ar", "\u{1F1E6}\u{1F1F7}"], ["co", "\u{1F1E8}\u{1F1F4}"]]],
  au: ["\u{1F1E6}\u{1F1FA} \uD638\uC8FC", [["au", ""]]]
};
async function music(t) {
  const m = MUSIC[t];
  if (!m) throw new Error("bad-t");
  const H2 = { headers: { "user-agent": "Mozilla/5.0 (compatible; SavaToday/1.0; +https://sava.kr)" } };
  const per = m[1].length === 1 ? 20 : Math.ceil(24 / m[1].length);
  const got = await Promise.all(m[1].map(async ([cc, flag]) => {
    try {
      const r = await fetch("https://rss.marketingtools.apple.com/api/v2/" + cc + "/music/most-played/" + Math.max(per, 10) + "/songs.json", H2);
      if (!r.ok) return [];
      const j = await r.json(), arr = ((j.feed || {}).results || []).slice(0, per);
      const pv = {};
      if (arr.length) {
        try {
          const l = await fetch("https://itunes.apple.com/lookup?country=" + cc + "&id=" + arr.map((x) => x.id).join(","), H2);
          if (l.ok) ((await l.json()).results || []).forEach((x) => {
            if (x.trackId && /^https:\/\//.test(x.previewUrl || "")) pv[x.trackId] = x.previewUrl;
          });
        } catch (e) {
        }
      }
      return arr.map((x) => ({ t: String(x.name || "").slice(0, 80), a: String(x.artistName || "").slice(0, 60), img: String(x.artworkUrl100 || "").replace(/^http:/, "https:"), url: String(x.url || ""), pv: pv[x.id] || "", cc: flag }));
    } catch (e) {
      return [];
    }
  }));
  const list3 = [], seen = /* @__PURE__ */ new Set();
  for (let i = 0; i < per; i++) got.forEach((g) => {
    const x = g[i];
    if (!x || !x.t) return;
    const key = (x.t + x.a).toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    list3.push(x);
  });
  if (!list3.length) throw new Error("music");
  return { k: "music", t, h: m[0], at: kst3().toISOString().slice(0, 16).replace("T", " "), list: list3.slice(0, 24) };
}
__name(music, "music");
__name2(music, "music");
var MOVIE = {
  kr: ["\u{1F1F0}\u{1F1F7} \uD55C\uAD6D", ["\uBC15\uC2A4\uC624\uD53C\uC2A4 \uAD00\uAC1D when:3d", "\uADF9\uC7A5\uAC00 \uD765\uD589 1\uC704 when:3d"]],
  us: ["\u{1F1FA}\u{1F1F8} \uBBF8\uAD6D", ["\uBD81\uBBF8 \uBC15\uC2A4\uC624\uD53C\uC2A4 when:7d", "\uBD81\uBBF8 \uD765\uD589 1\uC704 when:7d"]],
  eu: ["\u{1F1EA}\u{1F1FA} \uC720\uB7FD", ["\uC601\uAD6D \uBC15\uC2A4\uC624\uD53C\uC2A4 OR \uD504\uB791\uC2A4 \uBC15\uC2A4\uC624\uD53C\uC2A4 when:14d", "\uC720\uB7FD \uD765\uD589 \uC601\uD654 when:14d"]],
  cn: ["\u{1F1E8}\u{1F1F3} \uC911\uAD6D", ["\uC911\uAD6D \uBC15\uC2A4\uC624\uD53C\uC2A4 when:7d", "\uC911\uAD6D \uD765\uD589 \uC601\uD654 when:14d"]],
  jp: ["\u{1F1EF}\u{1F1F5} \uC77C\uBCF8", ["\uC77C\uBCF8 \uBC15\uC2A4\uC624\uD53C\uC2A4 when:7d", "\uC77C\uBCF8 \uD765\uD589 \uC601\uD654 OR \uC77C\uBCF8 \uADF9\uC7A5\uAC00 when:14d"]],
  in: ["\u{1F1EE}\u{1F1F3} \uC778\uB3C4", ["\uC778\uB3C4 \uBC15\uC2A4\uC624\uD53C\uC2A4 OR \uBC1C\uB9AC\uC6B0\uB4DC \uD765\uD589 when:30d"]]
};
async function movie(t, env) {
  const m = MOVIE[t];
  if (!m) throw new Error("bad-t");
  let rank = null;
  if (t === "kr" && env.KOBIS_KEY) {
    try {
      const d = new Date(Date.now() + 9 * 36e5 - 864e5), ymd3 = d.toISOString().slice(0, 10).replace(/-/g, "");
      const r = await fetch("https://www.kobis.or.kr/kobisopenapi/webservice/rest/boxoffice/searchDailyBoxOfficeList.json?key=" + encodeURIComponent(String(env.KOBIS_KEY).trim()) + "&targetDt=" + ymd3);
      const j = await r.json(), L = ((j || {}).boxOfficeResult || {}).dailyBoxOfficeList || [];
      if (L.length) rank = { day: ymd3.slice(4, 6) * 1 + "\uC6D4 " + ymd3.slice(6) * 1 + "\uC77C", list: L.slice(0, 10).map((x) => ({ r: +x.rank, t: String(x.movieNm || "").slice(0, 60), a: +x.audiCnt || 0, acc: +x.audiAcc || 0, open: String(x.openDt || ""), up: +x.rankInten || 0, nw: x.rankOldAndNew === "NEW" })) };
    } catch (e) {
    }
  }
  const got = await Promise.all(m[1].map((q) => rss(GN(q)).then((x) => gnews(x, 10)).catch(() => [])));
  const seen = /* @__PURE__ */ new Set();
  const news2 = [].concat(...got).filter((x) => {
    const key = x.t.replace(/\s+/g, "").slice(0, 26);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((x, y) => (Date.parse(y.at) || 0) - (Date.parse(x.at) || 0)).slice(0, 10);
  if (!rank && !news2.length) throw new Error("movie");
  return { k: "movie", t, h: m[0], at: kst3().toISOString().slice(0, 16).replace("T", " "), rank, news: news2, needKey: t === "kr" && !env.KOBIS_KEY };
}
__name(movie, "movie");
__name2(movie, "movie");
async function build2(k, env, t) {
  if (k === "movie") return movie(t, env);
  if (k === "tp") return topic(t);
  if (k === "music") return music(t);
  if (k === "globe") {
    let list3 = await rss(GN("\uAD6D\uC81C OR \uC678\uC2E0 when:1d")).then((x) => gnews(x, 14)).catch(() => []);
    if (list3.length < 6) list3 = list3.concat(await rss("https://news.google.com/rss/headlines/section/topic/WORLD?hl=ko&gl=KR&ceid=KR:ko").then((x) => gnews(x, 14)).catch(() => []));
    const seen = /* @__PURE__ */ new Set();
    list3 = list3.filter((x) => {
      const key = x.t.replace(/\s+/g, "").slice(0, 26);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 10);
    if (!list3.length) throw new Error("globe");
    return { k, at: kst3().toISOString().slice(0, 16).replace("T", " "), list: list3 };
  }
  if (k === "kamis") return kamis(env);
  if (k === "stock") {
    const s3 = await stock();
    if (!s3) throw new Error("no-stock");
    return s3;
  }
  if (k === "market") {
    const m = await market();
    if (!m) throw new Error("no-market");
    return m;
  }
  if (k === "news") {
    const [top, biz2] = await Promise.all([
      naverTop(),
      // 12-14 대표님 '네이버 위주로': 네이버 뉴스 속보·단독 먼저, 모자라면 구글 뉴스 첫 화면
      rss(GN("\uC790\uC601\uC5C5 OR \uC18C\uC0C1\uACF5\uC778 when:2d")).then((x) => gnews(x, 6)).catch(() => [])
    ]);
    const sum = await summarize2(env, top, biz2).catch(() => null);
    return { k, at: kst3().toISOString().slice(0, 16).replace("T", " "), sum, top, biz: biz2 };
  }
  if (k === "google") {
    const xml = await rss("https://trends.google.com/trending/rss?geo=KR");
    const list3 = items(xml).slice(0, 20).map((x) => {
      const n = (x.match(/<ht:news_item>[\s\S]*?<\/ht:news_item>/) || [""])[0];
      return { t: tag2(x, "title").slice(0, 40), traffic: tag2(x, "ht:approx_traffic"), news: n ? { t: tag2(n, "ht:news_item_title").slice(0, 100), src: tag2(n, "ht:news_item_source").slice(0, 30), url: tag2(n, "ht:news_item_url") } : null };
    }).filter((x) => x.t);
    return { k, at: kst3().toISOString().slice(0, 16).replace("T", " "), list: list3 };
  }
  if (k === "gov") {
    const [a, b] = await Promise.all([
      rss(GN("\uC9C0\uC6D0\uAE08 \uC2E0\uCCAD OR \uC815\uBD80 \uD61C\uD0DD when:7d")).then((x) => gnews(x, 10)),
      rss(GN("\uC5B4\uB974\uC2E0 OR \uB178\uC778 \uC9C0\uC6D0 \uD61C\uD0DD when:7d")).then((x) => gnews(x, 6)).catch(() => [])
    ]);
    return { k, at: kst3().toISOString().slice(0, 16).replace("T", " "), list: a, senior: b };
  }
  if (k === "world") {
    const SRC = [
      ["BBC", "https://feeds.bbci.co.uk/news/world/rss.xml"],
      ["NBC", "https://feeds.nbcnews.com/nbcnews/public/news"],
      ["NHK", "https://www3.nhk.or.jp/rss/news/cat0.xml"],
      ["\uC54C\uC790\uC9C0\uB77C", "https://www.aljazeera.com/xml/rss/all.xml"]
    ];
    const got = await Promise.all(SRC.map((s3) => rss(s3[1]).then((x) => items(x).slice(0, 5).map((it) => ({ src: s3[0], o: tag2(it, "title").slice(0, 160), url: tag2(it, "link") })).filter((n) => n.o && /^https?:\/\//.test(n.url))).catch(() => [])));
    const all2 = [].concat.apply([], got);
    if (!all2.length) throw new Error("world");
    await translate(env, all2);
    if (all2.some((n) => !n.t)) await translate(env, all2.filter((n) => !n.t));
    const done = all2.filter((n) => n.t).length;
    all2.forEach((n) => {
      n.ko = !!n.t;
      if (!n.t) n.t = n.o;
    });
    return { k, at: kst3().toISOString().slice(0, 16).replace("T", " "), list: all2, ko: done, total: all2.length };
  }
  if (k === "yt") {
    if (!env.YOUTUBE_API_KEY) return { k, need: "key" };
    const r = await fetch("https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&chart=mostPopular&regionCode=KR&hl=ko&maxResults=30&key=" + encodeURIComponent(env.YOUTUBE_API_KEY));
    if (!r.ok) throw new Error("yt " + r.status);
    const j = await r.json();
    const list3 = (j.items || []).map((v) => ({ id: v.id, t: String(v.snippet.title || "").slice(0, 100), ch: String(v.snippet.channelTitle || "").slice(0, 40), views: +((v.statistics || {}).viewCount || 0), img: ((v.snippet.thumbnails || {}).medium || {}).url || "" })).sort((a, b) => b.views - a.views);
    return { k, at: kst3().toISOString().slice(0, 16).replace("T", " "), list: list3 };
  }
  return null;
}
__name(build2, "build2");
__name2(build2, "build");
async function kamis(env) {
  const u = "https://www.kamis.or.kr/service/price/xml.do?action=dailySalesList&p_cert_key=" + encodeURIComponent(String(env.KAMIS_KEY).trim()) + "&p_cert_id=" + encodeURIComponent(String(env.KAMIS_ID).trim()) + "&p_returntype=json";
  const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (compatible; SavaToday/1.0; +https://sava.kr)" }, cf: { cacheTtl: 3600 } });
  const t = await r.text();
  let j;
  try {
    j = JSON.parse(t);
  } catch (e) {
    throw new Error("kamis-format");
  }
  const arr = Array.isArray(j.price) ? j.price : [];
  const num4 = /* @__PURE__ */ __name2((v) => {
    const n = Number(String(v == null ? "" : v).replace(/[^0-9.]/g, ""));
    return isFinite(n) && n > 0 ? n : 0;
  }, "num");
  const pct = /* @__PURE__ */ __name2((a, b) => a && b ? Math.round((a - b) / b * 1e3) / 10 : null, "pct");
  const rows = arr.map((x) => {
    const now = num4(x.dpr1), d1 = num4(x.dpr2), m1 = num4(x.dpr3);
    return {
      cls: String(x.product_cls_name || (x.product_cls_code === "02" ? "\uB3C4\uB9E4" : "\uC18C\uB9E4")),
      cat: String(x.category_name || ""),
      n: String(x.item_name || x.productName || ""),
      kind: String(x.productName || ""),
      unit: String(x.unit || ""),
      p: now,
      l1: String(x.day2 || "\uC5B4\uC81C"),
      c1: pct(now, d1),
      l2: String(x.day3 || "\uD55C \uB2EC \uC804"),
      c2: pct(now, m1),
      day: String(x.lastest_day || x.day1 || "")
    };
  }).filter((x) => x.n && x.p);
  return { k: "kamis", at: kst3().toISOString().slice(0, 16).replace("T", " "), rows: rows.slice(0, 400) };
}
__name(kamis, "kamis");
__name2(kamis, "kamis");
async function onRequestGet9({ request, env, waitUntil }) {
  setNaver(env);
  const u = new URL(request.url), k = u.searchParams.get("k") || "";
  if (!/^(news|google|gov|yt|world|market|stock|tp|music|globe|movie)$/.test(k)) return json27({ error: "bad-k" }, 400);
  const t = k === "tp" || k === "music" || k === "movie" ? u.searchParams.get("t") || "" : "";
  if (k === "music" && !MUSIC[t]) return json27({ error: "bad-t" }, 400);
  if (k === "movie" && !MOVIE[t]) return json27({ error: "bad-t" }, 400);
  if (k === "kamis" && !(env.KAMIS_KEY && env.KAMIS_ID)) return json27({ k, need: "key" });
  if (k === "tp" && !TP[t]) return json27({ error: "bad-t" }, 400);
  let ttl = k === "google" || k === "market" || k === "stock" ? 1800 : 3600;
  const slot = Math.floor(Date.now() / (ttl * 1e3));
  const ckey = new Request(u.origin + "/__today/" + k + (t ? "-" + t : "") + "/" + slot), cache = caches.default;
  const hit = await cache.match(ckey);
  if (hit) return hit;
  let data;
  try {
    data = await build2(k, env, t);
  } catch (e) {
    return json27({ error: "source", msg: String(e.message || e).slice(0, 80) }, 502);
  }
  if (k === "world" && data && !data.ko) ttl = 300;
  const res = json27(data, 200, 300);
  const store = new Response(res.clone().body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=" + ttl } });
  if (waitUntil) waitUntil(cache.put(ckey, store));
  else await cache.put(ckey, store);
  return res;
}
__name(onRequestGet9, "onRequestGet9");
__name2(onRequestGet9, "onRequestGet");
async function sumAI(arts, env, key) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 45e3);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: ac.signal,
      headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
      body: JSON.stringify({ model: env.TODAY_MODEL || MODEL_DEFAULT5, max_tokens: 3e3, system: SUM_RULE + "\n\uBC1B\uB294 \uC0AC\uB78C: \uC2F8\uBC14 \uBE0C\uB9AC\uD551\uC744 \uBCF4\uB294 \uB204\uAD6C\uB098(\uC5B4\uB974\uC2E0\xB7\uB300\uD45C\uB2D8\xB7\uC9C1\uC7A5\uC778\xB7\uD559\uC0DD\xB7\uD559\uBD80\uBAA8). \uC678\uAD6D\uC5B4 \uAE30\uC0AC\uB3C4 \uD55C\uAD6D\uC5B4\uB85C \uC694\uC57D\uD55C\uB2E4.", messages: [{ role: "user", content: arts.map((a) => "[" + a.n + "] \uC81C\uBAA9: " + a.t + "\n\uBCF8\uBB38: " + a.text).join("\n\n") }] })
    });
    if (!r.ok) return {};
    const j = await r.json(), txt = ((j.content || []).find((x) => x.type === "text") || {}).text || "", out2 = {};
    let cur = null;
    txt.split("\n").forEach((line) => {
      const m = line.match(/^\s*\[(\d+)\]\s*(.*)$/);
      if (m) {
        cur = m[1];
        out2[cur] = m[2];
      } else if (cur && line.trim()) out2[cur] += " " + line.trim();
    });
    Object.keys(out2).forEach((n) => {
      out2[n] = out2[n].replace(/\*/g, "").trim();
      if (out2[n].length < 15 || /^-+$/.test(out2[n])) delete out2[n];
      else out2[n] = clipSum(out2[n]);
    });
    return out2;
  } catch (e) {
    return {};
  } finally {
    clearTimeout(tm);
  }
}
__name(sumAI, "sumAI");
__name2(sumAI, "sumAI");
async function onRequestPost6({ request, env, waitUntil }) {
  setNaver(env);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return json27({ error: "bad" }, 400);
  }
  const list3 = (Array.isArray(b && b.sum) ? b.sum : []).filter((x) => x && /^https:\/\//.test(String(x.u || "")) && String(x.u).length < 1500).slice(0, 6).map((x) => ({ t: String(x.t || "").slice(0, 120), u: String(x.u) }));
  if (!list3.length) return json27({ sums: {} });
  const origin = new URL(request.url).origin, cache = caches.default, day = kst3().toISOString().slice(0, 10);
  const ck = /* @__PURE__ */ __name2((u) => new Request(origin + "/__tsum2/" + day + "/" + encodeURIComponent(u)), "ck");
  const sums = {}, todo = [];
  await Promise.all(list3.map(async (x) => {
    const h = await cache.match(ck(x.u));
    if (h) {
      const v = await h.text();
      if (v) sums[x.u] = v;
    } else todo.push(x);
  }));
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (todo.length && key) {
    const reads = await Promise.all(todo.map((x) => readOne({ url: x.u }).catch(() => null)));
    const arts = [];
    reads.forEach((rd, i) => {
      if (rd && rd.text) arts.push({ n: i + 1, t: todo[i].t, text: rd.text });
    });
    const m = arts.length ? await sumAI(arts, env, key) : {};
    const puts = todo.map((x, i) => {
      const v = (m[i + 1] || "").slice(0, 700);
      if (v) sums[x.u] = v;
      return cache.put(ck(x.u), new Response(v, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=" + (v ? 86400 : 21600) } }));
    });
    if (waitUntil) waitUntil(Promise.all(puts));
    else await Promise.all(puts);
  }
  return json27({ sums });
}
__name(onRequestPost6, "onRequestPost6");
__name2(onRequestPost6, "onRequestPost");
var MODEL_DEFAULT6 = "claude-haiku-5-5";
function json28(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json28, "json28");
__name2(json28, "json");
function clean8(s3, n) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
}
__name(clean8, "clean8");
__name2(clean8, "clean");
async function sha12(s3) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha12, "sha12");
__name2(sha12, "sha");
function kstDay4() {
  return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
}
__name(kstDay4, "kstDay4");
__name2(kstDay4, "kstDay");
async function overLimit3(db, keys) {
  const day = kstDay4();
  await db.prepare("CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))").run();
  for (const [k, lim] of keys) {
    const r = await db.prepare("SELECT n FROM blog_use WHERE k = ? AND day = ?").bind(k, day).first();
    if (r && r.n >= lim) return k === "vcall" ? "busy" : "limit";
  }
  for (const [k] of keys) await db.prepare("INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1").bind(k, day).run();
  return "";
}
__name(overLimit3, "overLimit3");
__name2(overLimit3, "overLimit");
var RULES3 = `\uB108\uB294 '\uC2F8\uBC14' \uC571\uC758 \uC548\uBD80 \uBB38\uC790 \uBE44\uC11C\uB2E4. \uC0AC\uC6A9\uC790\uAC00 \uB9D0\uB85C \uBD80\uD0C1\uD55C \uB0B4\uC6A9\uC744, \uBC1B\uB294 \uC0AC\uB78C\uC5D0\uAC8C \uCE74\uD1A1\uC73C\uB85C \uBCF4\uB0BC \uC9E7\uC740 \uC548\uBD80 \uB9D0\uB85C \uBC14\uAFBC\uB2E4.
- \uBD80\uD0C1\uD55C \uB0B4\uC6A9\uB9CC \uC4F4\uB2E4. \uB9D0\uD558\uC9C0 \uC54A\uC740 \uB0A0\uC9DC\xB7\uC7A5\uC18C\xB7\uC57D\uC18D\xB7\uC0AC\uC2E4\uC740 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4.
- '\uBC1B\uB294 \uC0AC\uB78C' \uAD00\uACC4\uC5D0 \uB9DE\uCD98\uB2E4. \uCE5C\uAD6C: \uB2E4\uC815\uD55C \uBC18\uB9D0, \uC0B4\uC9DD \uC7A5\uB09C\uC2A4\uB7EC\uC6CC\uB3C4 \uB428. \uC544\uB7AB\uC0AC\uB78C: \uB530\uB73B\uD55C \uBC18\uB9D0. \uC717\uC0AC\uB78C: \uACF5\uC190\uD55C \uC874\uB313\uB9D0(\uC120\uBC30\uB2D8\xB7\uC5B4\uB974\uC2E0\uAED8 \uB4DC\uB9AC\uB294 \uB9D0).
- \uBC1B\uB294 \uC0AC\uB78C \uC774\uB984\uC744 \uB9D0\uD588\uC73C\uBA74 \uCCAB\uBA38\uB9AC\uC5D0 \uC790\uC5F0\uC2A4\uB7FD\uAC8C \uBD80\uB978\uB2E4(\uCE5C\uAD6C "\uCCA0\uC218\uC57C", \uC717\uC0AC\uB78C "\uC120\uBC30\uB2D8" \uB610\uB294 "\u25CB\u25CB \uC120\uBC30\uB2D8").
- '\uD574 \uC918', '\uBCF4\uB0B4 \uC918' \uAC19\uC740 \uBD80\uD0C1 \uB9D0\uACFC '\uC2F8\uBC14\uD55C\uD14C' \uAC19\uC740 \uB9D0\uC740 \uBE7C\uACE0, \uB0B4\uAC00 \uC9C1\uC811 \uAC74\uB124\uB294 \uB9D0\uB85C \uC4F4\uB2E4.
- 70\uC790 \uC548\uD30E, \uB9CE\uC544\uB3C4 90\uC790. \uD55C\uB450 \uBB38\uC7A5. \uB05D\uC740 \uC0C1\uB300\uAC00 \uB2F5\uD558\uAE30 \uC26C\uC6B4 \uBB3C\uC74C\uC774\uBA74 \uC88B\uB2E4. \uC774\uBAA8\uD2F0\uCF58\uC740 \uB9CE\uC544\uC57C 1\uAC1C. \uBCC4\uD45C\xB7\uB530\uC634\uD45C \uAE08\uC9C0.
\uB2F5\uC740 JSON \uD558\uB098\uB9CC, \uCF54\uB4DC\uBE14\uB85D \uC5C6\uC774: {"to":"\uB9D0\uC5D0 \uB098\uC628 \uBC1B\uB294 \uC0AC\uB78C \uC774\uB984(\uC5C6\uC73C\uBA74 \uBE48\uCE78)","msg":"\uBCF4\uB0BC \uB9D0"}`;
async function onRequestPost7({ request, env }) {
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key) return json28({ error: "nokey" }, 503);
  let b;
  try {
    b = await request.json();
  } catch (e) {
    return json28({ error: "bad" }, 400);
  }
  const say2 = clean8(b.say, 200), who3 = clean8(b.who, 20) || "\uCE5C\uAD6C";
  if (say2.length < 2) return json28({ error: "short" }, 400);
  if (env.DB) {
    const ip = request.headers.get("cf-connecting-ip") || "";
    const e = await overLimit3(env.DB, [["vcall", +(env.VOICE_DAILY_CAP || 2e3)], ["vcip:" + await sha12(ip), 100], ["vcdev:" + clean8(b.dev, 40), 60]]);
    if (e) return json28({ error: e }, 429);
  }
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({
      model: env.VOICE_MODEL || MODEL_DEFAULT6,
      max_tokens: 300,
      system: RULES3,
      messages: [{ role: "user", content: "\uBC1B\uB294 \uC0AC\uB78C: " + who3 + "\n\uC0AC\uC6A9\uC790\uAC00 \uD55C \uB9D0: " + say2 }]
    })
  });
  if (!r.ok) return json28({ error: "ai", status: r.status }, 502);
  const j = await r.json();
  const txt = (j.content || []).map((c) => c.text || "").join("").trim();
  let o;
  try {
    o = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
  } catch (e) {
    return json28({ error: "parse" }, 502);
  }
  const msg = clean8(o.msg, 100);
  if (!msg) return json28({ error: "empty" }, 502);
  return json28({ to: clean8(o.to, 20), msg });
}
__name(onRequestPost7, "onRequestPost7");
__name2(onRequestPost7, "onRequestPost");
var BAD5 = [/카지노/, /바카라/, /슬롯\s*머신/, /온라인\s*슬롯/, /토토\s*사이트/, /먹튀/, /사설\s*토토/, /도박/, /베팅|배팅/, /급전/, /작업\s*대출/, /무직자\s*대출/, /당일\s*대출/, /신불자\s*대출/, /조건\s*만남/, /출장\s*(안마|마사지)/, /오피\s*(걸|방)/, /비아그라|시알리스/, /필로폰|대마초|마약\s*판매/, /리딩\s*방/, /(수익|원금)\s*보장/, /불법\s*(자금|환전)/, /t\.me\//i, /bit\.ly|tinyurl|han\.gl|me2\.kr|url\.kr|t\.ly\//i];
function textOf4(o, out2) {
  out2 = out2 || [];
  if (typeof o === "string") out2.push(o);
  else if (Array.isArray(o)) o.forEach((x) => textOf4(x, out2));
  else if (o && typeof o === "object") Object.keys(o).forEach((k) => textOf4(o[k], out2));
  return out2;
}
__name(textOf4, "textOf4");
__name2(textOf4, "textOf");
function isBad3(obj) {
  const t = textOf4(obj).join(" ").replace(/\s+/g, " ");
  return BAD5.some((r) => r.test(t));
}
__name(isBad3, "isBad3");
__name2(isBad3, "isBad");
async function tooMany10(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    if (Math.random() < 0.02) await db.prepare("DELETE FROM rate WHERE until < ?").bind(now).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany10, "tooMany10");
__name2(tooMany10, "tooMany");
async function ipKey4(request, tag3) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + tag3)));
  return tag3 + ":" + [...h].slice(0, 10).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(ipKey4, "ipKey4");
__name2(ipKey4, "ipKey");
function json29(o, s3, cc) {
  return new Response(JSON.stringify(o), { status: s3 || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": cc || "no-store" } });
}
__name(json29, "json29");
__name2(json29, "json");
function clean9(s3, n) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u0008\u000b-\u001f]/g, "").replace(/\r/g, "").trim().slice(0, n);
}
__name(clean9, "clean9");
__name2(clean9, "clean");
async function storyTable(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS stories (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT, title TEXT NOT NULL, by TEXT, text TEXT NOT NULL, line TEXT, contact TEXT, st TEXT NOT NULL DEFAULT 'new', at INTEGER NOT NULL, ok_at INTEGER)").run();
}
__name(storyTable, "storyTable");
__name2(storyTable, "storyTable");
function storyParas(text) {
  return String(text || "").split(/\n+/).map((s3) => s3.trim()).filter(Boolean).slice(0, 80);
}
__name(storyParas, "storyParas");
__name2(storyParas, "storyParas");
async function onRequest17({ request, env }) {
  const db = env.DB;
  if (!db) return json29({ error: "no-db" }, 503);
  await storyTable(db);
  if (request.method === "GET") {
    const r = (await db.prepare("SELECT id, kind, title, by, text, line, ok_at FROM stories WHERE st = 'ok' ORDER BY ok_at DESC LIMIT 60").all()).results || [];
    return json29({ items: r.map((x) => ({ id: "u" + x.id, title: x.title, by: x.by || "\uC775\uBA85", tag: x.kind === "real" ? "\uC2E4\uD654 \xB7 \uC2F8\uBC14\uC2A4\uD1A0\uB9AC" : "\uC2F8\uBC14\uC2A4\uD1A0\uB9AC", fiction: x.kind === "fic", line: x.line || "", paras: storyParas(x.text), at: x.ok_at })) }, 200, "public, max-age=60");
  }
  if (request.method !== "POST") return json29({ error: "bad" }, 405);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json29({ error: "origin" }, 403);
  let b = {};
  try {
    const t = await request.text();
    if (t.length > 24e3) return json29({ error: "big" }, 413);
    b = JSON.parse(t);
  } catch (e) {
    return json29({ error: "bad" }, 400);
  }
  const o = { kind: b.kind === "real" ? "real" : "fic", title: clean9(b.title, 40), by: clean9(b.by, 20), text: clean9(b.text, 8e3), line: clean9(b.line, 60), contact: clean9(b.contact, 60) };
  if (!b.agree) return json29({ error: "agree" }, 400);
  if (o.title.length < 1) return json29({ error: "title" }, 400);
  if (o.text.length < 30) return json29({ error: "short" }, 400);
  if (isBad3(o)) return json29({ error: "bad-words" }, 400);
  if (await tooMany10(db, await ipKey4(request, "story"), 5, 3600)) return json29({ error: "slow" }, 429);
  await db.prepare("INSERT INTO stories (kind, title, by, text, line, contact, at) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(o.kind, o.title, o.by, o.text, o.line, o.contact, Date.now()).run();
  try {
    await db.prepare("UPDATE stories SET contact = NULL WHERE contact IS NOT NULL AND contact <> '' AND at < ?").bind(Date.now() - 180 * 864e5).run();
  } catch (e) {
  }
  return json29({ ok: 1 });
}
__name(onRequest17, "onRequest17");
__name2(onRequest17, "onRequest");
var BAD6 = [/카지노/, /바카라/, /토토\s*사이트/, /도박/, /급전/, /조건\s*만남/, /t\.me\//i, /bit\.ly|tinyurl/i];
function json30(o, s3) {
  return new Response(JSON.stringify(o), { status: s3 || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json30, "json30");
__name2(json30, "json");
function clean10(s3, n) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u0008\u000b-\u001f]/g, "").replace(/\r/g, "").trim().slice(0, n);
}
__name(clean10, "clean10");
__name2(clean10, "clean");
async function promoTable(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS promo_req (id INTEGER PRIMARY KEY AUTOINCREMENT, plan TEXT, shop TEXT NOT NULL, ind TEXT, area TEXT, name TEXT, tel TEXT NOT NULL, msg TEXT, st TEXT NOT NULL DEFAULT 'new', at INTEGER NOT NULL, done_at INTEGER)").run();
}
__name(promoTable, "promoTable");
__name2(promoTable, "promoTable");
async function tooMany11(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany11, "tooMany11");
__name2(tooMany11, "tooMany");
async function ipKey5(request, tag3) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + tag3)));
  return tag3 + ":" + [...h].slice(0, 10).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(ipKey5, "ipKey5");
__name2(ipKey5, "ipKey");
var PLAN_NAME = { auto: "\u26A1 \uC790\uB3D9 \uBC1C\uD589 (\uC6D4 49,000\uC6D0)", care: "\u{1F91D} \uD568\uAED8 \uB300\uD589 (\uC6D4 99,000\uC6D0)", ask: "\u{1F4AC} \uBA3C\uC800 \uC0C1\uB2F4" };
function esc(s3) {
  return String(s3 || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}
__name(esc, "esc");
__name2(esc, "esc");
async function mailPromo(env, o) {
  if (!env.RESEND_API_KEY) return;
  const when = new Date(Date.now() + 9 * 36e5).toISOString().slice(5, 16).replace("-", "/").replace("T", " ");
  const rows = [["\uC0C1\uD488", PLAN_NAME[o.plan] || o.plan], ["\uAC00\uAC8C", o.shop], ["\uC5C5\uC885", o.ind], ["\uC9C0\uC5ED", o.area], ["\uC131\uD568", o.name], ["\uC5F0\uB77D\uCC98", o.tel], ["\uD55C\uB9C8\uB514", o.msg], ["\uBC1B\uC740 \uC2DC\uAC01", when]];
  const tel = o.tel.replace(/[^0-9+]/g, "");
  const html = '<div style="font-family:sans-serif;max-width:520px"><h2 style="color:#97090E;margin:0 0 12px">\u{1F4E3} \uC2F8\uBC14 \uD64D\uBCF4 \uC0C1\uB2F4 \uC2E0\uCCAD</h2><table style="border-collapse:collapse;width:100%;font-size:15px">' + rows.filter((r) => r[1]).map((r) => '<tr><td style="padding:8px 10px;background:#FBF1EC;color:#7a3b2e;font-weight:700;white-space:nowrap;border-bottom:1px solid #f3dcd2">' + r[0] + '</td><td style="padding:8px 10px;border-bottom:1px solid #f3dcd2;white-space:pre-wrap">' + esc(r[1]) + "</td></tr>").join("") + '</table><p style="margin:16px 0"><a href="tel:' + esc(tel) + `" style="display:inline-block;padding:12px 18px;background:#97090E;color:#fff;border-radius:10px;text-decoration:none;font-weight:800">\u{1F4DE} \uBC14\uB85C \uC804\uD654\uD558\uAE30</a> &nbsp; <a href="https://sava.kr/admin/#s-promo" style="color:#97090E;font-weight:700">\uAD00\uB9AC\uC790 \uD654\uBA74\uC5D0\uC11C \uBCF4\uAE30 \u203A</a></p><p style="color:#888;font-size:12px">\uC5F0\uB77D\uB4DC\uB9B0 \uB4A4 \uAD00\uB9AC\uC790 \uD654\uBA74\uC5D0\uC11C '\uC5F0\uB77D\uD568'\uC744 \uB20C\uB7EC \uC8FC\uC138\uC694 (90\uC77C \uB4A4 \uC800\uC808\uB85C \uC9C0\uC6CC\uC838\uC694).</p></div>`;
  const text = rows.filter((r) => r[1]).map((r) => r[0] + ": " + r[1]).join("\n") + "\n\n\uAD00\uB9AC\uC790 \uD654\uBA74: https://sava.kr/admin/#s-promo";
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ from: env.PROMO_MAIL_FROM || "\uC2F8\uBC14 <onboarding@resend.dev>", to: [env.PROMO_MAIL_TO || "directorjoo@gmail.com"], subject: "\u{1F4E3} \uD64D\uBCF4 \uC0C1\uB2F4 \uC2E0\uCCAD \u2014 " + o.shop + (o.area ? " (" + o.area + ")" : ""), html, text })
    });
    if (!r.ok) console.log("promo mail fail", r.status);
  } catch (e) {
    console.log("promo mail err");
  }
}
__name(mailPromo, "mailPromo");
__name2(mailPromo, "mailPromo");
async function onRequest18({ request, env, waitUntil }) {
  const db = env.DB;
  if (!db) return json30({ error: "no-db" }, 503);
  if (request.method !== "POST") return json30({ error: "bad" }, 405);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json30({ error: "origin" }, 403);
  let b = {};
  try {
    const t = await request.text();
    if (t.length > 8e3) return json30({ error: "big" }, 413);
    b = JSON.parse(t);
  } catch (e) {
    return json30({ error: "bad" }, 400);
  }
  const o = { plan: /^(auto|care|ask)$/.test(b.plan) ? b.plan : "", shop: clean10(b.shop, 40), ind: clean10(b.ind, 20), area: clean10(b.area, 40), name: clean10(b.name, 20), tel: clean10(b.tel, 40), msg: clean10(b.msg, 600) };
  if (!o.plan) return json30({ error: "plan" }, 400);
  if (!o.shop) return json30({ error: "shop" }, 400);
  if (o.tel.length < 4) return json30({ error: "tel" }, 400);
  if (!b.agree) return json30({ error: "agree" }, 400);
  if (BAD6.some((r) => r.test(Object.values(o).join(" ")))) return json30({ error: "bad-words" }, 400);
  await promoTable(db);
  if (await tooMany11(db, await ipKey5(request, "promo"), 5, 3600)) return json30({ error: "slow" }, 429);
  await db.prepare("INSERT INTO promo_req (plan, shop, ind, area, name, tel, msg, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(o.plan, o.shop, o.ind, o.area, o.name, o.tel, o.msg, Date.now()).run();
  const m = mailPromo(env, o);
  if (waitUntil) waitUntil(m);
  else await m;
  return json30({ ok: 1 });
}
__name(onRequest18, "onRequest18");
__name2(onRequest18, "onRequest");
function json31(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store" } });
}
__name(json31, "json31");
__name2(json31, "json");
function same3(a, b) {
  a = String(a || "");
  b = String(b || "");
  if (!a || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
__name(same3, "same3");
__name2(same3, "same");
function kday3(t) {
  return new Date((t || Date.now()) + 9 * 36e5).toISOString().slice(0, 10);
}
__name(kday3, "kday3");
__name2(kday3, "kday");
function kmid(t) {
  const d = new Date((t || Date.now()) + 9 * 36e5);
  d.setUTCHours(0, 0, 0, 0);
  return d.getTime() - 9 * 36e5;
}
__name(kmid, "kmid");
__name2(kmid, "kmid");
async function one(db, sql, ...a) {
  try {
    const r = await db.prepare(sql).bind(...a).first();
    return r ? r.n != null ? r.n : r : 0;
  } catch (e) {
    return null;
  }
}
__name(one, "one");
__name2(one, "one");
async function all(db, sql, ...a) {
  try {
    return (await db.prepare(sql).bind(...a).all()).results || [];
  } catch (e) {
    return [];
  }
}
__name(all, "all");
__name2(all, "all");
function decodeTitle(d) {
  try {
    let b = String(d).replace(/-/g, "+").replace(/_/g, "/");
    while (b.length % 4) b += "=";
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0))));
    return { title: String(o.title || "").slice(0, 50), design: String(o.design || "").slice(0, 40) };
  } catch (e) {
    return { title: "", design: "" };
  }
}
__name(decodeTitle, "decodeTitle");
__name2(decodeTitle, "decodeTitle");
function clean11(s3, n) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, n);
}
__name(clean11, "clean11");
__name2(clean11, "clean");
async function isAdmin(request, env, db) {
  const key = request.headers.get("x-admin-key");
  if (key && env.ADMIN_KEY && same3(key, env.ADMIN_KEY)) return { ok: true, by: "key" };
  if (!env.SAVA_ADMIN_UID) return { ok: false, setup: !env.ADMIN_KEY };
  try {
    const me = await currentUser(request, db);
    if (me && String(env.SAVA_ADMIN_UID || "").replace(/["'\s]/g, "").split(",").map((x) => x.trim()).filter(Boolean).includes(String(me.id))) return { ok: true, by: "login", nick: me.alias || me.nick || "" };
    return { ok: false, login: !!me };
  } catch (e) {
    return { ok: false };
  }
}
__name(isAdmin, "isAdmin");
__name2(isAdmin, "isAdmin");
async function onRequest19({ request, env }) {
  const db = env.DB;
  if (!db) return json31({ error: "no-db" }, 503);
  const ad = await isAdmin(request, env, db);
  if (!ad.ok) return json31({ error: ad.setup ? "setup" : "forbidden", login: !!ad.login }, 403);
  if (request.method === "GET" && new URL(request.url).searchParams.get("me") === "1") return json31({ ok: true, by: ad.by });
  await db.prepare("CREATE TABLE IF NOT EXISTS admin_reqs (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, place TEXT, st TEXT NOT NULL DEFAULT 'open', at INTEGER NOT NULL, done_at INTEGER)").run();
  if (request.method === "POST") {
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) return json31({ error: "origin" }, 403);
    let b = {};
    try {
      const t = await request.text();
      if (t.length > 12e3) return json31({ error: "big" }, 413);
      b = JSON.parse(t);
    } catch (e) {
      return json31({ error: "bad" }, 400);
    }
    const cid = String(b.cid || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 16);
    if (b.op === "block" && cid) {
      await db.prepare("CREATE TABLE IF NOT EXISTS blocked (cid TEXT PRIMARY KEY, why TEXT, at INTEGER)").run();
      await db.prepare("INSERT OR REPLACE INTO blocked (cid, why, at) VALUES (?, ?, ?)").bind(cid, "admin", Date.now()).run();
      return json31({ ok: 1 });
    }
    if (b.op === "unblock" && cid) {
      try {
        await db.prepare("DELETE FROM blocked WHERE cid = ?").bind(cid).run();
      } catch (e) {
      }
      try {
        await db.prepare("DELETE FROM reports WHERE cid = ?").bind(cid).run();
      } catch (e) {
      }
      return json31({ ok: 1 });
    }
    if (b.op === "dismiss" && cid) {
      try {
        await db.prepare("DELETE FROM reports WHERE cid = ?").bind(cid).run();
      } catch (e) {
      }
      return json31({ ok: 1 });
    }
    if (b.op === "req") {
      const text = clean11(b.text, 3e3);
      if (text.length < 2) return json31({ error: "short" }, 400);
      const r = await db.prepare("INSERT INTO admin_reqs (text, place, at) VALUES (?, ?, ?)").bind(text, clean11(b.where, 60), Date.now()).run();
      return json31({ ok: 1, id: r.meta && r.meta.last_row_id });
    }
    const id = parseInt(b.id, 10);
    if (id > 0 && b.op === "reqdone") {
      await db.prepare("UPDATE admin_reqs SET st = 'done', done_at = ? WHERE id = ?").bind(Date.now(), id).run();
      return json31({ ok: 1 });
    }
    if (id > 0 && b.op === "reqopen") {
      await db.prepare("UPDATE admin_reqs SET st = 'open', done_at = NULL WHERE id = ?").bind(id).run();
      return json31({ ok: 1 });
    }
    if (id > 0 && /^story(ok|no|new|del)$/.test(b.op)) {
      await storyTable(db);
      if (b.op === "storydel") await db.prepare("DELETE FROM stories WHERE id = ?").bind(id).run();
      else {
        const st = b.op.slice(5);
        await db.prepare("UPDATE stories SET st = ?, ok_at = CASE WHEN ? = 'ok' THEN ? ELSE ok_at END WHERE id = ?").bind(st, st, Date.now(), id).run();
      }
      return json31({ ok: 1 });
    }
    if (id > 0 && /^promo(done|new|del)$/.test(b.op)) {
      await promoTable(db);
      if (b.op === "promodel") await db.prepare("DELETE FROM promo_req WHERE id = ?").bind(id).run();
      else await db.prepare("UPDATE promo_req SET st = ?, done_at = ? WHERE id = ?").bind(b.op === "promodone" ? "done" : "new", b.op === "promodone" ? Date.now() : null, id).run();
      return json31({ ok: 1 });
    }
    if (id > 0 && b.op === "reqdel") {
      await db.prepare("DELETE FROM admin_reqs WHERE id = ?").bind(id).run();
      return json31({ ok: 1 });
    }
    return json31({ error: "bad" }, 400);
  }
  const now = Date.now(), today0 = kmid(now), week0 = today0 - 6 * 864e5, d14 = today0 - 13 * 864e5;
  const users = {
    total: await one(db, "SELECT COUNT(*) AS n FROM users"),
    agreed: await one(db, "SELECT COUNT(*) AS n FROM users WHERE agreed_at IS NOT NULL"),
    today: await one(db, "SELECT COUNT(*) AS n FROM users WHERE created >= ?", today0),
    week: await one(db, "SELECT COUNT(*) AS n FROM users WHERE created >= ?", week0),
    active: await one(db, "SELECT COUNT(*) AS n FROM users WHERE last >= ?", week0),
    marketing: await one(db, "SELECT COUNT(*) AS n FROM users WHERE marketing = 1")
  };
  const cards = {
    total: await one(db, "SELECT COUNT(*) AS n FROM cards"),
    today: await one(db, "SELECT COUNT(*) AS n FROM cards WHERE created >= ?", today0),
    week: await one(db, "SELECT COUNT(*) AS n FROM cards WHERE created >= ?", week0),
    members: await one(db, "SELECT COUNT(*) AS n FROM card_owner WHERE uid IS NOT NULL")
  };
  const wk = kday3(week0), td = kday3(now);
  const views = {
    today: await one(db, "SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE ev = 'view' AND day = ?", td),
    week: await one(db, "SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE ev = 'view' AND day >= ?", wk),
    acts: await one(db, "SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE ev IN ('call','map','kakaomap','navermap','googlemap','reserve','rsvp','save') AND day >= ?", wk),
    shares: await one(db, "SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE ev IN ('share','sms') AND day >= ?", wk)
  };
  const other = {
    posts: await one(db, "SELECT COUNT(*) AS n FROM blog_posts"),
    ideasNew: await one(db, "SELECT COUNT(*) AS n FROM ideas WHERE st = 'new'"),
    rosters: await one(db, "SELECT COUNT(*) AS n FROM roster_meta"),
    rosterPeople: await one(db, "SELECT COUNT(*) AS n FROM roster"),
    kimchiWeek: await one(db, "SELECT COUNT(*) AS n FROM kimchi_orders WHERE created >= ?", week0),
    // 11-22: 언니김치 페이지(sava.kr/kimchi/)는 만든 카드가 아니라 따로 셈 — cid 'kimchi'
    kimchiViewToday: await one(db, "SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE cid = 'kimchi' AND ev = 'view' AND day = ?", td),
    kimchiViewWeek: await one(db, "SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE cid = 'kimchi' AND ev = 'view' AND day >= ?", wk),
    kimchiShareWeek: await one(db, "SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE cid = 'kimchi' AND ev IN ('share','copy') AND day >= ?", wk),
    kimchiOrderTapWeek: await one(db, "SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE cid = 'kimchi' AND ev = 'order' AND day >= ?", wk)
  };
  const trend = [];
  const uRows = await all(db, "SELECT created FROM users WHERE created >= ?", d14);
  const cRows = await all(db, "SELECT created FROM cards WHERE created >= ?", d14);
  const vRows = await all(db, "SELECT day, SUM(n) AS n FROM card_stats WHERE ev = 'view' AND day >= ? GROUP BY day", kday3(d14));
  const vm = {};
  vRows.forEach((r) => {
    vm[r.day] = r.n;
  });
  for (let i = 0; i < 14; i++) {
    const s3 = d14 + i * 864e5, e = s3 + 864e5, day = kday3(s3);
    trend.push({ day, users: uRows.filter((r) => r.created >= s3 && r.created < e).length, cards: cRows.filter((r) => r.created >= s3 && r.created < e).length, views: vm[day] || 0 });
  }
  const topRows = await all(db, "SELECT s.cid, SUM(s.n) AS n, c.d FROM card_stats s LEFT JOIN cards c ON c.id = s.cid WHERE s.ev = 'view' AND s.day >= ? GROUP BY s.cid ORDER BY n DESC LIMIT 10", wk);
  const PAGES = { kimchi: { title: "\u{1F96C} \uC5B8\uB2C8\uAE40\uCE58 \uD2B9\uD310 \uD398\uC774\uC9C0", design: "sava.kr/kimchi", href: "/kimchi/" } };
  const top = topRows.map((r) => PAGES[r.cid] ? Object.assign({ cid: r.cid, n: r.n }, PAGES[r.cid]) : Object.assign({ cid: r.cid, n: r.n, gone: !r.d }, r.d ? decodeTitle(r.d) : { title: "", design: "" }));
  const repRows = await all(db, "SELECT r.cid, COUNT(*) AS n, MAX(r.at) AS at, GROUP_CONCAT(DISTINCT r.why) AS why, c.d, b.why AS bwhy FROM reports r LEFT JOIN cards c ON c.id = r.cid LEFT JOIN blocked b ON b.cid = r.cid GROUP BY r.cid ORDER BY at DESC LIMIT 50");
  const reports = repRows.map((r) => Object.assign({ cid: r.cid, n: r.n, at: r.at, why: String(r.why || "").slice(0, 80), blocked: !!r.bwhy }, r.d ? decodeTitle(r.d) : { title: "" }));
  const blRows = await all(db, "SELECT b.cid, b.why, b.at, c.d FROM blocked b LEFT JOIN cards c ON c.id = b.cid ORDER BY b.at DESC LIMIT 50");
  const blocked = blRows.map((r) => Object.assign({ cid: r.cid, why: r.why, at: r.at }, r.d ? decodeTitle(r.d) : { title: "" }));
  try {
    await storyTable(db);
  } catch (e) {
  }
  const stories = await all(db, "SELECT id, kind, title, by, text, line, contact, st, at FROM stories ORDER BY (st = 'new') DESC, at DESC LIMIT 60");
  try {
    await promoTable(db);
    await db.prepare("DELETE FROM promo_req WHERE st = 'done' AND done_at < ?").bind(now - 90 * 864e5).run();
  } catch (e) {
  }
  const promos = await all(db, "SELECT id, plan, shop, ind, area, name, tel, msg, st, at FROM promo_req ORDER BY (st = 'new') DESC, at DESC LIMIT 100");
  const reqs = await all(db, "SELECT id, text, place, st, at, done_at FROM admin_reqs ORDER BY (st = 'open') DESC, at DESC LIMIT 100");
  return json31({
    ok: 1,
    by: ad.by,
    nick: ad.nick || "",
    at: now,
    users,
    cards,
    views,
    other,
    trend,
    top,
    reports,
    blocked,
    reqs,
    stories,
    promos,
    // 설정 점검: 값은 절대 내보내지 않고 '넣었는지'만
    setup: [
      ["\uAD00\uB9AC\uC790 \uACC4\uC815 (SAVA_ADMIN_UID)", !!env.SAVA_ADMIN_UID],
      ["\uAD00\uB9AC \uBE44\uBC00\uBC88\uD638 (ADMIN_KEY)", !!env.ADMIN_KEY],
      ["AI \uAE00\uC4F0\uAE30 \uD0A4 (ANTHROPIC_API_KEY)", !!(env.ANTHROPIC_API_KEY || env.BLOG_AI_KEY)],
      ["\uC804\uD654\uBC88\uD638 \uC554\uD638 \uD0A4 (PHONE_KEY)", !!env.PHONE_KEY],
      ["\uAE30\uC5C5\uB9C8\uB2F9 (BIZINFO_API_KEY)", !!env.BIZINFO_API_KEY],
      ["\uD55C\uAD6D\uAD00\uAD11\uACF5\uC0AC (TOUR_API_KEY)", !!env.TOUR_API_KEY],
      ["\uACF5\uACF5\uB370\uC774\uD130 (DATA_API_KEY)", !!env.DATA_API_KEY],
      ["\uC720\uD29C\uBE0C (YOUTUBE_API_KEY)", !!env.YOUTUBE_API_KEY],
      ["\uC2DD\uC790\uC7AC \uC2DC\uC138 KAMIS (KAMIS_KEY\xB7KAMIS_ID)", !!(env.KAMIS_KEY && env.KAMIS_ID)],
      ["\uC601\uD654 \uD765\uD589 KOBIS (KOBIS_KEY)", !!env.KOBIS_KEY],
      ["\uD64D\uBCF4 \uC2E0\uCCAD \uC774\uBA54\uC77C \uC54C\uB9BC (RESEND_API_KEY)", !!env.RESEND_API_KEY],
      ["\uB124\uC774\uBC84 \uB274\uC2A4 \uAC80\uC0C9 (NAVER_ID\xB7NAVER_SECRET)", !!(env.NAVER_ID && env.NAVER_SECRET)],
      ["\uC601\uC0C1 \uC800\uC7A5\uC18C (R2 VIDEO)", !!env.VIDEO],
      ["\uCE74\uCE74\uC624 \uD0C8\uD1F4 \uC5F0\uACB0\uB04A\uAE30 (KAKAO_ADMIN_KEY)", !!env.KAKAO_ADMIN_KEY]
    ]
  });
}
__name(onRequest19, "onRequest19");
__name2(onRequest19, "onRequest");
var MODEL_DEFAULT7 = "claude-sonnet-5-5";
var MAX_TEXT = 3e3;
var MAX_IMAGE_BYTES = 4 * 1024 * 1024;
var MAX_BODY_BYTES = 6 * 1024 * 1024;
function json32(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}
__name(json32, "json32");
__name2(json32, "json");
function clean12(value, max) {
  return String(value == null ? "" : value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").trim().slice(0, max);
}
__name(clean12, "clean12");
__name2(clean12, "clean");
function kstDay5() {
  return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
}
__name(kstDay5, "kstDay5");
__name2(kstDay5, "kstDay");
async function hash(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(value)));
  return [...new Uint8Array(bytes)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(hash, "hash");
__name2(hash, "hash");
async function reserveUse(db, request, device) {
  if (!db) return "setup";
  const day = kstDay5();
  await db.prepare("CREATE TABLE IF NOT EXISTS ai_studio_use (k TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (k, day))").run();
  await db.prepare("DELETE FROM ai_studio_use WHERE day < ?").bind(day).run();
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const keys = [
    ["all", 500],
    ["ip:" + await hash(ip), 20],
    ["dev:" + await hash(device || ip), 12]
  ];
  for (const [key, limit] of keys) {
    const row = await db.prepare("SELECT n FROM ai_studio_use WHERE k = ? AND day = ?").bind(key, day).first();
    if (row && row.n >= limit) return "limit";
  }
  for (const [key] of keys) {
    await db.prepare("INSERT INTO ai_studio_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1").bind(key, day).run();
  }
  return "";
}
__name(reserveUse, "reserveUse");
__name2(reserveUse, "reserveUse");
function parseImage(data, mimeType) {
  let raw = String(data || "");
  let mime = String(mimeType || "").toLowerCase();
  const match2 = raw.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,(.*)$/is);
  if (match2) {
    mime = match2[1].toLowerCase();
    raw = match2[2];
  }
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(mime)) return { error: "image-type" };
  raw = raw.replace(/\s/g, "");
  if (!raw || !/^[A-Za-z0-9+/]*={0,2}$/.test(raw) || raw.length % 4 !== 0) return { error: "image-data" };
  const bytes = Math.floor(raw.length * 3 / 4) - (raw.endsWith("==") ? 2 : raw.endsWith("=") ? 1 : 0);
  if (bytes > MAX_IMAGE_BYTES) return { error: "image-big" };
  return { data: raw, mime, bytes };
}
__name(parseImage, "parseImage");
__name2(parseImage, "parseImage");
var PROMPT_RULES = `\uB108\uB294 \uC2F8\uBC14 AI \uC2A4\uD29C\uB514\uC624\uC758 \uC774\uBBF8\uC9C0 \uC544\uD2B8\uB514\uB809\uD130\uB2E4.
\uC0AC\uC6A9\uC790\uC758 \uC124\uBA85\uC744 \uC2E4\uC81C \uC774\uBBF8\uC9C0 \uC0DD\uC131 \uBAA8\uB378\uC774 \uC774\uD574\uD560 \uC218 \uC788\uB294 \uAD6C\uCCB4\uC801\uC778 \uC81C\uC791 \uC9C0\uC2DC\uBB38\uC73C\uB85C \uBC14\uAFBC\uB2E4.
\uC0AC\uC6A9\uC790\uAC00 \uB9D0\uD558\uC9C0 \uC54A\uC740 \uC0C1\uD638\uBA85, \uBB38\uAD6C, \uAC00\uACA9, \uB0A0\uC9DC, \uC778\uBB3C, \uB85C\uACE0\uB97C \uC784\uC758\uB85C \uB9CC\uB4E4\uC9C0 \uC54A\uB294\uB2E4.
\uC0AC\uC9C4\uC774\uB098 \uC0C1\uD488\uC744 \uCC38\uACE0\uD560 \uB54C \uD575\uC2EC \uD615\uD0DC\uC640 \uC2E4\uC81C \uD2B9\uC9D5\uC744 \uC720\uC9C0\uD558\uACE0, \uACFC\uB3C4\uD55C \uC7A5\uC2DD\xB7\uAC00\uC9DC \uAE00\uC790\xB7\uBD88\uD544\uC694\uD55C \uC18C\uD488\uC744 \uD53C\uD55C\uB2E4.
\uD55C\uAD6D\uC5B4\uB85C \uAC04\uACB0\uD558\uAC8C \uB2F5\uD55C\uB2E4. \uC544\uB798 \uC21C\uC11C\uB85C \uC791\uC131\uD55C\uB2E4.
1. \uC81C\uC791 \uBC29\uD5A5: \uD55C \uC904
2. \uCD5C\uC885 \uC774\uBBF8\uC9C0 \uD504\uB86C\uD504\uD2B8: \uC7A5\uBA74, \uB300\uC0C1, \uAD6C\uB3C4, \uC870\uBA85, \uC7AC\uC9C8, \uC0C9\uAC10, \uBC30\uACBD, \uCE74\uBA54\uB77C \uC2DC\uC810\uAE4C\uC9C0 \uAD6C\uCCB4\uC801\uC73C\uB85C
3. \uC81C\uC678\uD560 \uC694\uC18C: \uC65C\uACE1, \uAC00\uC9DC \uAE00\uC790, \uC6CC\uD130\uB9C8\uD06C \uB4F1
4. \uAD8C\uC7A5 \uBE44\uC728: 1:1, 4:5, 16:9 \uC911 \uC801\uD569\uD55C \uAC83
\uC774\uBBF8\uC9C0\uB97C \uC9C1\uC811 \uC0DD\uC131\uD588\uB2E4\uACE0 \uB9D0\uD558\uC9C0 \uC54A\uB294\uB2E4. `;
var ANALYZE_RULES = `\uB108\uB294 \uC2F8\uBC14 AI \uC2A4\uD29C\uB514\uC624\uC758 \uC0AC\uC9C4 \uBD84\uC11D\xB7\uD3B8\uC9D1 \uB514\uB809\uD130\uB2E4.
\uCCA8\uBD80\uB41C \uC774\uBBF8\uC9C0\uC5D0\uC11C \uC2E4\uC81C\uB85C \uBCF4\uC774\uB294 \uB0B4\uC6A9\uB9CC \uC124\uBA85\uD55C\uB2E4. \uC778\uBB3C\uC758 \uC2E0\uC6D0\uC774\uB098 \uBBFC\uAC10\uD55C \uD2B9\uC131\uC744 \uCD94\uCE21\uD558\uC9C0 \uC54A\uB294\uB2E4.
\uB2E4\uC74C \uC21C\uC11C\uB85C \uD55C\uAD6D\uC5B4\uB85C \uB2F5\uD55C\uB2E4.
1. \uC0AC\uC9C4\uC5D0\uC11C \uD655\uC778\uB418\uB294 \uB300\uC0C1\uACFC \uC7A5\uBA74
2. \uD604\uC7AC \uC0AC\uC9C4\uC758 \uC88B\uC740 \uC810
3. \uAC1C\uC120\uD558\uBA74 \uC88B\uC744 \uC810(\uBC30\uACBD, \uBC1D\uAE30, \uC0C9\uAC10, \uAD6C\uB3C4, \uC798\uB77C\uB0B4\uAE30 \uB4F1)
4. \uC6D0\uBCF8\uC758 \uD575\uC2EC \uD2B9\uC9D5\uC744 \uBCF4\uC874\uD558\uB294 \uD3B8\uC9D1 \uC9C0\uC2DC\uBB38
5. \uC774 \uC0AC\uC9C4\uC744 \uD64D\uBCF4\uBB3C\xB7\uCD08\uB300\uC7A5\xB7\uD504\uB85C\uD544\xB7\uC0C1\uD488 \uC774\uBBF8\uC9C0 \uC911 \uC5B4\uB514\uC5D0 \uD65C\uC6A9\uD558\uAE30 \uC88B\uC740\uC9C0
\uC0AC\uC9C4\uC5D0 \uC5C6\uB294 \uC694\uC18C\uB97C \uC0AC\uC2E4\uCC98\uB7FC \uCD94\uAC00\uD558\uC9C0 \uC54A\uB294\uB2E4. \uC774\uBBF8\uC9C0\uB97C \uC9C1\uC811 \uC218\uC815\uD588\uB2E4\uACE0 \uB9D0\uD558\uC9C0 \uC54A\uB294\uB2E4. `;
async function onRequest20({ request, env }) {
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY || "";
  const model = env.AI_STUDIO_MODEL || env.BLOG_MODEL || MODEL_DEFAULT7;
  if (request.method === "GET" && new URL(request.url).searchParams.has("check")) {
    return json32({ ok: true, key: !!key, db: !!env.DB, model, service: "claude-assist-only" });
  }
  if (request.method !== "POST") return json32({ error: "method" }, 405);
  if (!key) return json32({ error: "no-key" }, 503);
  if (!env.DB) return json32({ error: "no-db" }, 503);
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) return json32({ error: "request-big" }, 413);
  let body4;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json32({ error: "request-big" }, 413);
    body4 = JSON.parse(raw);
  } catch (e) {
    return json32({ error: "bad-json" }, 400);
  }
  const mode2 = body4.mode === "analyze" ? "analyze" : body4.mode === "prompt" ? "prompt" : "";
  if (!mode2) return json32({ error: "bad-mode" }, 400);
  const device = clean12(body4.device, 80);
  const limited = await reserveUse(env.DB, request, device);
  if (limited === "setup") return json32({ error: "no-db" }, 503);
  if (limited) return json32({ error: "daily-limit" }, 429);
  let userContent;
  if (mode2 === "prompt") {
    const requestText = clean12(body4.prompt, MAX_TEXT);
    if (requestText.length < 5) return json32({ error: "prompt-short" }, 400);
    const kind = clean12(body4.kind || "general", 40);
    userContent = "\uC81C\uC791 \uC885\uB958: " + kind + "\n\uC0AC\uC6A9\uC790 \uC694\uCCAD: " + requestText;
  } else {
    const img = parseImage(body4.image, body4.mimeType);
    if (img.error) return json32({ error: img.error }, img.error === "image-big" ? 413 : 400);
    const note = clean12(body4.note || "\uC774 \uC0AC\uC9C4\uC744 \uBD84\uC11D\uD558\uACE0 \uAC00\uC7A5 \uC801\uD569\uD55C \uD65C\uC6A9 \uBC0F \uD3B8\uC9D1 \uBC29\uD5A5\uC744 \uC81C\uC548\uD574 \uC8FC\uC138\uC694.", 1200);
    userContent = [
      { type: "image", source: { type: "base64", media_type: img.mime, data: img.data } },
      { type: "text", text: note }
    ];
  }
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model,
        max_tokens: mode2 === "analyze" ? 1200 : 1e3,
        system: mode2 === "analyze" ? ANALYZE_RULES : PROMPT_RULES,
        messages: [{ role: "user", content: userContent }]
      })
    });
    if (!response.ok) {
      let type = "";
      try {
        type = String((await response.json()).error?.type || "");
      } catch (e) {
      }
      return json32({ error: "claude-error", status: response.status, type }, 502);
    }
    const result = await response.json();
    const text = (result.content || []).filter((x) => x.type === "text").map((x) => x.text).join("").trim();
    if (!text) return json32({ error: "empty-result" }, 502);
    return json32({ ok: true, mode: mode2, model, result: text });
  } catch (e) {
    return json32({ error: "upstream-failed" }, 502);
  }
}
__name(onRequest20, "onRequest20");
__name2(onRequest20, "onRequest");
var PATTERNS = {
  "academy": {
    "q": [
      "\uB0B4\uC2E0 \uD559\uC6D0 \uCD94\uCC9C",
      "\uC911\uB4F1 \uC218\uD559\uD559\uC6D0",
      "\uBCF4\uC2B5\uD559\uC6D0 \uCD94\uCC9C"
    ],
    "n": 18,
    "chars": 2257,
    "imgs": 7,
    "mapPct": 50,
    "qTitle": 11,
    "numTitle": 72,
    "bracket": 22,
    "titles": [
      "\uACBD\uAE30\uC5EC\uACE0 \uC218\uD559\uD559\uC6D0 \uCD94\uCC9C (\uC218\uD559 \uB0B4\uC2E0\uACFC \uC9C4\uB3C4 \uB300\uCE58\uB3D9 \uAC1C\uBCC4 \uAD00\uB9AC\uD615 \uC804\uBB38)",
      "[\uC9113\xB7\uC608\uBE44 \uACE01] \uC608\uBE44\uACE01 \uC601\uC5B4\uD559\uC6D0 \uBE44\uAD50\uFF5C\uAE40\uC6D0\uC8FC\xB7\uAE00\uB85C\uB9AC\uC544\xB7\uC724\uC6D0\uC911\xB7\uC2E0\uC900\uC6D0\xB7\uC120\uC81C\uC601\uC5B4 \uC120\uC0DD\uB2D8\uBCC4 \uB9AC\uBDF0\uC640 \uD559\uAD50\uBCC4 \uC601\uC5B4 \uB0B4\uC2E0 \uC120\uC0DD\uB2D8 \uC815\uB9AC",
      "[\uB9CC\uC218\uB3D9 \uC218\uD559\uD559\uC6D0] 2028 \uD55C\uC591\uB300 \uC785\uC2DC, \uCD94\uCC9C\uD615\uC740 \uB0B4\uC2E0\uB9CC \uBCF4\uBA74 \uB420\uAE4C\uC694?",
      "\uB300\uCE58\uB3D9 \uC218\uD559\uD559\uC6D0 \uCD94\uCC9C | \uC790\uB9AC \uBABB \uC7A1\uB358 \uC9112 \uB538, \uC11D \uB2EC \uB9CC\uC5D0 \uB0B4\uC2E0 92\uC810 \uBC1B\uC744 \uC218 \uC788\uC5C8\uB358 \uC774\uC720",
      "\uD654\uC815\uC911\uC601\uC5B4\uD559\uC6D0 \uCD94\uCC9C, \uC911\uD559 \uAE30\uCD08\uB97C \uD0C4\uD0C4\uD788 \uD558\uB294 \uB0B4\uC2E0\uC601\uC5B4 \uC804\uBB38",
      "\uC219\uBA85\uC5EC\uACE0 \uC218\uD559\uD559\uC6D0 1:1 \uAD00\uB9AC\uD615 \uCD94\uCC9C (\uC219\uBA85\uC5EC\uC790\uACE0\uB4F1\uD559\uAD50 \uC218\uD559 \uB0B4\uC2E0 \uBC0F \uC9C4\uB3C4 \uC804\uBB38)",
      "[\uBAA9\uB3D9 \uC218\uD559]\uC608\uBE44 \uC9111 \uC911\uB4F1 \uC218\uD559\uD559\uC6D0 \uC120\uD0DD, \uCD086 \uD559\uBD80\uBAA8\uAC00 \uD655\uC778\uD560 4\uAC00\uC9C0",
      "\uB300\uCE58\uB3D9 \uC911\uB4F1\uC218\uD559\uD559\uC6D0 \uAE30\uB9D0\uACE0\uC0AC \uB300\uBE44 \uC804\uBB38, \uC2EC\uD654 \uC11C\uC220\uD615\uAE4C\uC9C0 \uAC1C\uBCC4 \uB9DE\uCDA4 \uAC1C\uAC15 \uCD94\uCC9C",
      "\uB300\uCE58\uB3D9\uC911\uB4F1\uC218\uD559\uD559\uC6D0 \uB9CC\uC810 \uBD80\uB2F4 \uC774\uACA8\uB0B4\uACE0 \uC9113 \uAE30\uB9D0 100\uC810",
      "\uC790\uC720\uD559\uAE30\uC81C \uC9111, 2\uD559\uAE30 \uCCAB \uC2DC\uD5D8 \uACB0\uACFC\uB97C \uC5B4\uB5BB\uAC8C \uBC1B\uC544\uB4E4\uC5EC\uC57C \uD560\uAE4C? \uB300\uCE58\uB3D9 \uC911\uB4F1 \uC218\uD559\uD559\uC6D0",
      "\uBC18\uD3EC\uC911\uB4F1\uC218\uD559\uD559\uC6D0 \uACA8\uC6B8\uBC29\uD559 \uC608\uBE44\uC9111 \uC5B4\uB514\uAE4C\uC9C0 \uC900\uBE44\uD574\uC57C \uD560\uAE4C",
      '\uB300\uCE58\uB3D9\uC911\uB4F1\uC218\uD559\uD559\uC6D0 "\uC9111\uB418\uB294 \uCD086 \uB300\uC0C1" (\uC9111.\uC9112.\uC9113 \uAE30\uCD08\uBD80\uD130 \uC2EC\uD654) \uAC1C\uBCC4 \uAC1C\uAC15 \uCD94\uCC9C'
    ],
    "openers": [
      "\uACBD\uAE30\uC5EC\uACE0 \uC218\uD559\uD559\uC6D0 \uCD94\uCC9C (\uC218\uD559 \uB0B4\uC2E0\uACFC \uC9C4\uB3C4 \uB300\uCE58\uB3D9 \uAC1C\uBCC4 \uAD00\uB9AC\uD615 \uC804\uBB38) \uD6C4\uAE30.\uBE44\uAD50.\uC21C\uC704\uB3C4 \uC6B0\uC218",
      "\uC548\uB155\uD558\uC138\uC694, \uBD04\uC778\uC785\uB2C8\uB2E4.",
      "JS\uBBF8\uB798\uC9C4\uD559\uC13C\uD130\xB7JS\uB3C5\uD559\uC7AC\uC218&\uB300\uC9C0\uD559\uC6D0\uC785\uB2C8\uB2E4.",
      "\uB300\uCE58\uB3D9 \uC218\uD559\uD559\uC6D0 \uCD94\uCC9C, \uC5B4\uB5A4 \uAE30\uC900\uC73C\uB85C \uBC1B\uC544\uC57C \uD560\uAE4C\uC694?\v\uC5EC\uB7EC \uACF3\uC744 \uC62E\uACA8 \uBCF8 \uB05D\uC5D0 \uC54C\uAC8C \uB41C \uAC74, \uC774\uB984\uAC12\uBCF4\uB2E4 \uC544\uC774\uC640 \uB9DE\uB294 \uD658\uACBD\uC774 \uBA3C",
      "\uD654\uC815 \uC601\uC5B4\uB9DB\uC9D1 \uC81C\uB9AC\uD0B9 \uC785\uB2C8\uB2E4^^",
      "\uC219\uBA85\uC5EC\uACE0 \uC218\uD559\uD559\uC6D0 1:1 \uAD00\uB9AC\uD615 \uCD94\uCC9C (\uC219\uBA85\uC5EC\uC790\uACE0\uB4F1\uD559\uAD50 \uC218\uD559 \uB0B4\uC2E0 \uBC0F \uC9C4\uB3C4 \uC804\uBB38) \uD6C4\uAE30. \uBE44\uAD50. \uC21C\uC704\uB3C4 \uC6B0\uC218"
    ],
    "heads": [
      "\u2461 \uAE40\uC6D0\uC8FCT",
      "\u2462 \uAE00\uB85C\uB9AC\uC544T",
      "\u2463 \uC724\uC6D0\uC911T",
      "\uC544\uC774\uC640 \uB9DE\uB294 \uD658\uACBD\uC774 \uBA3C\uC800\uB77C\uB294",
      "\uC62E\uAE38 \uB54C\uB9C8\uB2E4 \uCC98\uC74C\uBD80\uD130 \uB2E4\uC2DC \uC2DC\uC791\uC774\uC5C8\uB358 1\uD559\uAE30",
      "\uC774\uBC88\uC5D4 \uD559\uC6D0 \uACE0\uB974\uB294 \uAE30\uC900\uBD80\uD130 \uBC14\uAFE8\uC2B5\uB2C8\uB2E4",
      "\uB2E8\uC5B4\uB294 \uC678\uC6B0\uB294\uB370",
      "\uCD08\uBC18\uC5D0 \uBC30\uC6B4 \uB0B4\uC6A9",
      "\uB2E8\uC21C\uD788 \uBB38\uC81C\uB97C \uB9CE\uC774 \uD478\uB294 \uACF3",
      "\uC219\uBA85\uC5EC\uACE0 \uC218\uD559 \uB0B4\uC2E0\uC740?",
      "\uC219\uBA85\uC5EC\uACE0 \uC218\uD559 \uB0B4\uC2E0\uC740",
      "\uC774\uB7F0 \uC219\uBA85\uC5EC\uACE0 \uD559\uC0DD\uC774\uBA74 \uAF2D \uCC3E\uC544\uC624\uC138\uC694!",
      "\uC608\uBE44 \uC9111 \uC911\uB4F1 \uC218\uD559\uD559\uC6D0 \uC120\uD0DD,",
      "\uCD086 \uD559\uBD80\uBAA8\uAC00 \uD655\uC778\uD560 5\uAC00\uC9C0"
    ],
    "words": [
      "\uC218\uD559",
      "\uC2DC\uAC04",
      "\uD559\uB144",
      "\uB2E4\uB978",
      "\uD544\uC694\uD55C",
      "\uC218\uC5C5",
      "\uD2C0\uB9B0",
      "\uD559\uC2B5",
      "\uC2A4\uC2A4\uB85C",
      "\uB530\uB77C",
      "\uD559\uC6D0",
      "\uC54C\uACE0",
      "\uBB38\uC81C\uB97C",
      "\uAC1C\uB150",
      "\uC2DC\uD5D8",
      "\uC788\uB294\uC9C0",
      "\uC2DC\uAC04\uC744",
      "\uC54A\uB294",
      "\uD559\uC0DD",
      "\uB0B4\uC2E0",
      "\uBC30\uC6B4",
      "\uC54A\uACE0",
      "\uD480\uC774",
      "\uBC29\uC2DD\uC73C\uB85C",
      "\uACF5\uBD80\uB97C"
    ],
    "tags": [
      "\uB9CC\uC218\uB3D9\uC218\uD559\uD559\uC6D0",
      "\uD55C\uC591\uB300\uD559\uAD50",
      "2028\uB300\uC785",
      "\uD55C\uC591\uB300\uCD94\uCC9C\uD615",
      "\uD55C\uC591\uB300\uD559\uC0DD\uBD80\uC885\uD569",
      "\uD55C\uC591\uB300\uB17C\uC220",
      "\uC218\uB2A5\uCD5C\uC800",
      "\uC778\uCC9C\uC785\uC2DC\uC0C1\uB2F4",
      "JS\uBBF8\uB798\uC9C4\uD559\uC13C\uD130",
      "JS\uB3C5\uD559\uC7AC\uC218\uB300\uC9C0\uD559\uC6D0",
      "\uD654\uC815\uC911\uC601\uC5B4\uD559\uC6D0\uCD94\uCC9C",
      "\uD654\uC815\uC601\uC5B4\uD559\uC6D0",
      "\uACE0\uC591\uC2DC\uC601\uC5B4\uD559\uC6D0",
      "\uB355\uC591\uAD6C\uC601\uC5B4\uD559\uC6D0",
      "\uC911\uD559\uC0DD\uC601\uC5B4"
    ]
  },
  "actor": {
    "q": [
      "\uBC30\uC6B0 \uD504\uB85C\uD544 \uCD2C\uC601",
      "\uC624\uB514\uC158 \uD6C4\uAE30",
      "\uC5F0\uAE30\uD559\uC6D0 \uCD94\uCC9C"
    ],
    "n": 18,
    "chars": 1880,
    "imgs": 7,
    "mapPct": 61,
    "qTitle": 0,
    "numTitle": 33,
    "bracket": 11,
    "titles": [
      "\uAC15\uC11C \uC591\uCC9C \uBC30\uC6B0 \uD504\uB85C\uD544\uC0AC\uC9C4 \uC804\uBB38 \uC2A4\uD29C\uB514\uC624\uFF5C\uBC30\uC6B0\uD504\uB85C\uD544 \uCD2C\uC601 \uC2A4\uD29C\uB514\uC624 \uC18C\uD53C\uC544",
      "\uBC30\uC6B0\uD504\uB85C\uD544 \uCD2C\uC601, \uC637\uC740 \uD55C \uBC8C\uC778\uB370 \uC7A5\uBA74\uC740 \uC5EC\uB7EC \uAC1C\uC778 \uC774\uC720",
      "\uBC30\uC6B0\uD504\uB85C\uD544\uC0AC\uC9C4 \uC794\uBA38\uB9AC\xB7\uBC30\uACBD \uC815\uB9AC \uCCB4\uD06C\uB9AC\uC2A4\uD2B8 \u2014 \uCD2C\uC601 \uB2F9\uC77C\uBD80\uD130 \uC140\uB809 \uD6C4\uAE4C\uC9C0",
      "\uAC15\uB0A8 \u3163 \uD504\uB85C\uD544 \uC0AC\uC9C4\uCD2C\uC601 \u3163\uBC30\uC6B0\u2219\uAC15\uC0AC\u2219\uC5F0\uC8FC\uC790\u2219\uBCD1\uC6D0 \uC6D0\uC7A5\uB2D8\u2219\uC804\uBB38\uC9C1 \uD504\uB85C\uD544\u3163 \uD53C\uB178\uC2A4\uD29C\uB514\uC624",
      "\uD504\uB85C\uD544 \uC0AC\uC9C4 \uC798 \uCC0D\uB294 \uBC29\uBC95 ft. \uBC30\uC6B0\uD504\uB85C\uD544",
      "\uC2E0\uC778 \uBC30\uC6B0 \uD504\uB85C\uD544 \uC601\uC0C1 \uC81C\uC791\uBE44, \uC678\uC8FC \uB300\uC2E0 \uC140\uD504 \uCD2C\uC601\uC73C\uB85C 24\uB9CC\uC6D0 \uC544\uB07C\uB294 \uC21C\uC11C",
      "\uB81B\uCE20\uD321\uD321 \uC2DC\uC98C5 \uC624\uB514\uC158 \uD6C4\uAE30 \uCC3E\uB294 \uBD80\uBAA8\uB2D8\uAED8 | \uD0A4\uC988 \uC624\uB514\uC158 \uBE44\uC6A9\xB7\uC9C4\uD589 \uBC29\uC2DD \uC815\uB9AC",
      "\uCCAD\uC8FC\uC624\uB514\uC158\uD559\uC6D0 \uACE0\uB97C \uB54C \uD6C4\uAE30\uB9CC \uBBFF\uAE30 \uC804\uC5D0 \uD655\uC778\uD560 \uCCB4\uD06C\uD3EC\uC778\uD2B8",
      "\uB9E4\uCCB4\uC5F0\uAE30 \uAC1C\uC778\uB808\uC2A8 \uBC1B\uB294 \uC624\uB514\uC158 \uC900\uBE44 \uC5F0\uAE30\uC218\uC5C5\uD6C4\uAE30 - \uBD80\uC0B0 \uC5D0\uC11C \uC11C\uC6B8\uC655\uBCF5\uD558\uB294 \uD559\uC0DD\uC785\uB2C8\uB2E4.",
      "[\uC624\uB514\uC158\uD6C4\uAE30] \uC601\uD654 '\uD53D\uBBF8'",
      "\uD0A4\uC988\uC624\uB514\uC158 \uC2E4\uC81C TV \uBC29\uC1A1 \uCD9C\uC5F0\u3163\uC720\uCE58\uC6D0 \uD504\uB85C\uADF8\uB7A8 \uACF5\uAC1C \uBAA8\uC9D1 \uB81B\uCE20\uD321\uD321 \uC9C0\uC6D0 \uD301 \uD6C4\uAE30",
      "11\uC6D4 \uCCAB\uC9F8\uC8FC \uB2E8\uD3B8\uC601\uD654 \uC624\uB514\uC158 \uD6C4\uAE30"
    ],
    "openers": [
      "\uC548\uB155\uD558\uC138\uC694, \uC2A4\uD29C\uB514\uC624 \uC18C\uD53C\uC544\uC785\uB2C8\uB2E4. \u{1F49C}",
      "\uBC30\uC6B0\uD504\uB85C\uD544 \uC0C1\uB2F4\uC744 \uD558\uB2E4 \uBCF4\uBA74",
      "\uCD2C\uC601\uC744 \uB9C8\uCE58\uACE0 \uD30C\uC77C\uC744 \uC5F4\uC5B4\uBCF4\uBA74, \uC5BC\uAD74\uBCF4\uB2E4 \uBA3C\uC800 \uB208\uC5D0 \uB4E4\uC5B4\uC624\uB294 \uAC8C \uB530\uB85C \uC788\uC5B4\uC694.",
      "\uC548\uB155\uD558\uC138\uC694:) \uAC15\uB0A8 \uD504\uB85C\uD544 \uC2A4\uD29C\uB514\uC624 \uD53C\uB178\uC2A4\uD29C\uB514\uC624 \uC785\uB2C8\uB2E4:)",
      "\uC548\uB155\uD558\uC138\uC694 \uC7A5\uC791\uAC00\uC5D0\uC694 \u{1F60A}",
      "\uC2E0\uC778 \uBC30\uC6B0\uC5D0\uAC8C \uD504\uB85C\uD544 \uC601\uC0C1\uC740 \uC120\uD0DD\uC774 \uC544\uB2C8\uB77C \uC624\uB514\uC158 \uC81C\uCD9C \uC790\uB8CC\uC758 \uAE30\uBCF8\uC785\uB2C8\uB2E4."
    ],
    "heads": [
      "\uBC30\uC6B0\uC758 \uC5BC\uAD74\uACFC \uC778\uC0C1, \uBD84\uC704\uAE30\uB97C \uC815\uD655\uD558\uAC8C \uBCF4\uC5EC\uC8FC\uB294 \uC0AC\uC9C4",
      "\uC2A4\uD29C\uB514\uC624 \uC18C\uD53C\uC544",
      "01. \uBC30\uC6B0 \uD504\uB85C\uD544\uC0AC\uC9C4, \uC77C\uBC18 \uD504\uB85C\uD544\uC0AC\uC9C4\uACFC \uBB34\uC5C7\uC774 \uB2E4\uB97C\uAE4C\uC694?",
      "\uC624\uB298\uC740 \uC794\uBA38\uB9AC\uC640 \uBC30\uACBD\uC744 \uC5B4\uB290 \uC21C\uC11C\uB85C, \uC5B4\uB514\uAE4C\uC9C0 \uBCF4\uBA74 \uC88B\uC740\uC9C0 \uC815\uB9AC\uD574\uBCFC\uAC8C\uC694.",
      "\uC548\uB155\uD558\uC138\uC694:) \uAC15\uB0A8 \uD504\uB85C\uD544 \uC2A4\uD29C\uB514\uC624 \uD53C\uB178\uC2A4\uD29C\uB514\uC624 \uC785\uB2C8\uB2E4:)",
      "1. \uC2A4\uD29C\uB514\uC624 \uC2E4\uB0B4\uC678 \uACF5\uAC04",
      "100\uD3C9\uC5D0 \uAC00\uAE4C\uC6B4 \uB113\uC740 \uC2A4\uD29C\uB514\uC624 \uACF5\uAC04",
      "\uC548\uB155\uD558\uC138\uC694 \uC7A5\uC791\uAC00\uC5D0\uC694 \u{1F60A}",
      "\uC624\uB298\uC740 \uC81C \uBCF8\uC5C5 \uC774\uC57C\uAE30 \uC785\uB2C8\uB2E4, \uD504\uB85C\uD544\uC0AC\uC9C4 \uCD2C\uC601\uC744 \uD558\uB2E4 \uBCF4\uBA74",
      "\uB81B\uCE20\uD321\uD321 \uC2DC\uC98C5 \uC624\uB514\uC158 \uBE44\uC6A9 0\uC6D0 \uC9E7\uAC8C \uC694\uC57D \uBA3C\uC800",
      "\uB81B\uCE20\uD321\uD321 \uC624\uB514\uC158 \uD6C4\uAE30, \uCC3E\uC544\uBCF4\uB2C8 \uC774\uB7AC\uC5B4\uC694",
      "\uB81B\uCE20\uD321\uD321\uC740 \uC5B4\uB5A4 \uD0A4\uC988 \uD504\uB85C\uADF8\uB7A8? \uC2DC\uC98C\uBCC4 \uBC29\uC601 \uC815\uB9AC",
      "\uC8FC\uC18C \uBC0F \uC5F0\uB77D\uCC98",
      "\uB354\uBB38\uBCF4\uCEEC \uB304\uC2A4"
    ],
    "words": [
      "\uC624\uB514\uC158",
      "\uC5F0\uAE30",
      "\uB2E4\uB978",
      "\uBCF4\uBA74",
      "\uBC30\uC6B0",
      "\uB9CE\uC740",
      "\uBAA8\uB4E0",
      "\uB530\uB77C",
      "\uC791\uC740",
      "\uCD2C\uC601",
      "\uB3C4\uC6C0\uC774",
      "\uACBD\uC6B0\uAC00",
      "\uB54C\uB294",
      "\uC5BC\uB9C8\uB098",
      "\uD544\uC694\uD55C",
      "\uBCF4\uB294",
      "\uADF8\uB7F0\uB370",
      "\uB9DE\uCDB0",
      "\uC624\uB298\uC740",
      "\uC11C\uC6B8",
      "\uC790\uC5F0\uC2A4\uB7FD\uAC8C",
      "\uC544\uB2CC",
      "\uACB0\uAD6D",
      "\uC900\uBE44",
      "\uCDA9\uBD84\uD788"
    ],
    "tags": [
      "\uBC30\uC6B0\uD504\uB85C\uD544",
      "\uD504\uB85C\uD544\uC0AC\uC9C4",
      "\uBC30\uC6B0\uD504\uB85C\uD544\uC0AC\uC9C4",
      "\uBC30\uC6B0\uD504\uB85C\uD544\uCD2C\uC601",
      "\uD504\uB85C\uD544\uCD2C\uC601",
      "\uBC30\uC6B0\uD504\uB85C\uD544\uC591\uC2DD",
      "\uC11C\uC6B8\uD504\uB85C\uD544\uC0AC\uC9C4",
      "\uD504\uB85C\uD544\uC0AC\uC9C4\uC798\uCC0D\uB294\uACF3",
      "\uB354\uB514\uC5B4\uD504\uB808\uC784",
      "\uD718\uB958",
      "\uCC9C\uC548\uD504\uB85C\uD544\uC0AC\uC9C4",
      "\uCC9C\uC548\uBC30\uC6B0\uD504\uB85C\uD544",
      "\uCC9C\uC548\uD504\uB85C\uD544\uCD2C\uC601",
      "\uCC9C\uC548\uC2E0\uBD80\uB3D9\uC0AC\uC9C4\uAD00",
      "\uCC9C\uC548\uC0AC\uC9C4\uAD00"
    ]
  },
  "arts": {
    "q": [
      "\uCF54\uB529\uD559\uC6D0 \uCD94\uCC9C",
      "\uD53C\uC544\uB178\uD559\uC6D0",
      "\uBBF8\uC220\uD559\uC6D0 \uCD94\uCC9C"
    ],
    "n": 18,
    "chars": 1968,
    "imgs": 8,
    "mapPct": 61,
    "qTitle": 17,
    "numTitle": 28,
    "bracket": 6,
    "titles": [
      "\uCF54\uB529\uD559\uC6D0 \uBE44\uC804\uACF5\uC790 \uD30C\uC774\uC36C \uAE30\uCD08 \uC218\uC5C5\uACFC\uC815 \uC120\uD0DD\uAE30\uC900 \uD6C4\uAE30",
      "\uCF54\uB529\uC790\uACA9\uC99D \uC900\uBE44 \uCD08\uBCF4\uC790\uB3C4 \uC27D\uAC8C \uBC30\uC6B4 \uCF54\uB529\uD559\uC6D0 \uC218\uC5C5 \uCEE4\uB9AC\uD058\uB7FC",
      "\uBD80\uC0B0\uAE30\uCD08\uCF54\uB529\uD559\uC6D0 \uCF54\uB529\uC744 \uC88B\uC544\uD558\uB294 \uC544\uC774\uB4E4 \uC5B4\uB5BB\uAC8C \uAD50\uC721\uC2DC\uD0AC\uAE4C",
      "\uCF54\uB529\uD559\uC6D0 \uAD6D\uBE44\uC9C0\uC6D0 \uACFC\uC815\uACFC \uC77C\uBC18 \uACFC\uC815 \uCC28\uC774, \uBE44\uC804\uACF5\uC790 \uC5B8\uC5B4 \uACE0\uB974\uB294 \uC21C\uC11C \uD6C4\uAE30",
      "\uAD11\uC8FC\uAD11\uC5ED\uC2DC\uCF54\uB529\uD559\uC6D0, \uCCAB \uC904\uC744 \uC785\uB825\uD558\uAE30 \uC804\uC5D0 \uBB38\uC81C\uBD80\uD130 \uB098\uB220\uBCF4\uC138\uC694",
      "\uCD08\uB4F1 \uCF54\uB529 \uBB34\uB8CC \uC0AC\uC774\uD2B8 \uCD94\uCC9C5\uACF3! \uD559\uC6D0\uC5C6\uC774 \uC9D1\uC5D0\uC11C \uC2DC\uC791\uD558\uB294 \uC5B4\uB9B0\uC774 \uCF54\uB529 \uD6C4\uAE30!",
      "\uB9C8\uD3EC\uAD6C \uC131\uC0B0\uB3D9 \uD53C\uC544\uB178 \uD559\uC6D0 \uC120\uD0DD \uAE30\uC900, \uC131\uC778\xB7\uD559\uBD80\uBAA8\uB2D8 \uC8FC\uBAA9! [\uC0C1\uC554 \uC5D0\uB179\uC2E4\uC6A9\uC74C\uC545\uD559\uC6D0]",
      "\uB3D9\uD0C4\uD53C\uC544\uB178\uD559\uC6D0\uFF5C\uCD08\uB4F1 \uACE0\uD559\uB144 \uD53C\uC544\uB178\uD559\uC6D0 \uACE0\uB97C \uB54C \uC9C4\uB3C4 vs \uAE30\uBCF8\uAE30, \uC0C1\uB2F4\uC5D0\uC11C \uD655\uC778\uD560 4\uAC00\uC9C0",
      "\uAC15\uB0A8 \uC131\uC778 \uD53C\uC544\uB178 \uD559\uC6D0 \uBC29\uC74C \uC608\uC57D \uC2DC\uC2A4\uD15C\uC774 \uC798 \uB418\uC5B4 \uC788\uB294 \uD53C\uC544\uB178 \uB808\uC2A8",
      "\uCC9C\uC548 \uC2E0\uBD80\uB3D9 \uC131\uC778 \uD53C\uC544\uB178 \uD559\uC6D0 3\uB144 \uCC28 \uC194\uC9C1 \uD6C4\uAE30",
      "\uB300\uC804\uD53C\uC544\uB178\uD559\uC6D0 \uC131\uC778 \uCDE8\uBBF8\uB85C \uB2E4\uC2DC \uC2DC\uC791\uD55C \uD53C\uC544\uB178 \uB808\uC2A8 \uD6C4\uAE30",
      "\uC11C\uBA74\uD53C\uC544\uB178\uD559\uC6D0 \uC9C1\uC7A5\uC778 \uCDE8\uBBF8\uB85C \uC2DC\uC791\uD55C \uBAA8\uB450\uC758\uD53C\uC544\uB178 \uC131\uC778 \uB808\uC2A8\uD6C4\uAE30"
    ],
    "openers": [
      "\uC624\uB298\uC740 \uCF54\uB529\uD559\uC6D0 \uBE44\uC804\uACF5\uC790 \uD6C4\uAE30\uB97C",
      "\uBE44\uC804\uACF5\uC790\uB85C IT \uBD84\uC57C \uC804\uD5A5\uC744 \uAFC8\uAFB8\uBA74\uC11C \uAC00\uC7A5 \uD070 \uB9C9\uB9C9\uD568\uC740 '\uBB34\uC5C7\uBD80\uD130 \uC2DC\uC791\uD574\uC57C \uD560\uAE4C'\uB77C\uB294 \uACE0\uBBFC\uC774\uC5C8\uC2B5\uB2C8\uB2E4. \uC694\uC998 \uCDE8\uC5C5 \uC2DC\uC7A5\uC5D0\uC11C \uCF54\uB529",
      "\uCF54\uB529\uC740 \uD30C\uC774\uC36C \uD558\uB098\uB85C \uC2DC\uC791\uD558\uBA74 \uB41C\uB2E4\uB294",
      "\uCF54\uB529\uD559\uC6D0 \uAD6D\uBE44\uC9C0\uC6D0 \uACFC\uC815\uACFC \uC77C\uBC18 \uACFC\uC815 \uCC28\uC774, \uBE44\uC804\uACF5\uC790 \uC5B8\uC5B4 \uACE0\uB974\uB294 \uC21C\uC11C \uD6C4\uAE30",
      "\uCF54\uB529\uC744 \uCC98\uC74C \uC811\uD558\uBA74 \uD0A4\uBCF4\uB4DC\uB85C \uBA85\uB839\uC5B4\uB97C \uBE60\uB974\uAC8C \uC785\uB825\uD558\uB294 \uC0AC\uB78C\uC774 \uC798\uD55C\uB2E4\uACE0 \uC0DD\uAC01\uD558\uAE30 \uC27D\uC2B5\uB2C8\uB2E4. \uD558\uC9C0\uB9CC \uB9C9\uC0C1 \uAC04\uB2E8\uD55C \uD504\uB85C\uADF8\uB7A8\uC744 \uB9CC\uB4E4\uB824",
      "\uCD08\uB4F1 \uCF54\uB529 \uC5B4\uB514\uC11C \uBC30\uC6B8\uAE4C?"
    ],
    "heads": [
      "\uCF54\uB529\uD559\uC6D0 \uBE44\uC804\uACF5\uC790 \uD30C\uC774\uC36C \uAE30\uCD08 \uC218\uC5C5\uACFC\uC815 \uC120\uD0DD\uAE30\uC900 \uD6C4\uAE30",
      "\uCF54\uB529\uD559\uC6D0 \uD6C4\uBCF4\uB97C \uCD94\uB9B0 \uAE30\uC900",
      "\uCCAB \uB2EC\uC740 \uC124\uCE58\uC640 \uBCC0\uC218\uBD80\uD130 \uBC30\uC6E0\uC5B4\uC694",
      "\uB458\uC9F8 \uB2EC\uC5D0\uB294 \uC81C \uC5C5\uBB34 \uD30C\uC77C\uB85C \uC2E4\uC2B5\uD588\uC5B4\uC694",
      "\uCF54\uB529\uC740 \uD30C\uC774\uC36C \uD558\uB098\uB85C \uC2DC\uC791\uD558\uBA74 \uB41C\uB2E4\uB294",
      "\uB9D0\uC744 \uC790\uC8FC \uB4E3\uC2B5\uB2C8\uB2E4.",
      "\uC138 \uC5B8\uC5B4\uB294 \uD0DC\uC5B4\uB09C \uBAA9\uC801\uBD80\uD130 \uB2E4\uB985\uB2C8\uB2E4",
      "\uC2E4\uC81C\uB85C\uB294 \uB9CC\uB4E4\uC5B4\uC9C4 \uC774\uC720\uAC00 \uAF64 \uB2E4\uB985\uB2C8\uB2E4.",
      "\uCF54\uB529\uD559\uC6D0 \uAD6D\uBE44\uC9C0\uC6D0 \uACFC\uC815\uACFC \uC77C\uBC18 \uACFC\uC815 \uBE44\uAD50",
      "\uAD6D\uBE44\uC9C0\uC6D0 \uACFC\uC815",
      "\uC785\uB825\uACFC \uCD9C\uB825\uC744 \uBA3C\uC800 \uAD6C\uBD84\uD558\uAE30",
      "\uC758\uC0AC\uCF54\uB4DC\uB294 \uC0DD\uAC01\uC758 \uC124\uACC4\uB3C4",
      "\uBB38\uC7A5\uC744 \uC2E4\uD589 \uAC00\uB2A5\uD55C \uCF54\uB4DC\uB85C",
      "\uCD08\uB4F1 \uCF54\uB529 \uC5B4\uB514\uC11C \uBC30\uC6B8\uAE4C?"
    ],
    "words": [
      "\uC2DC\uAC04",
      "\uB530\uB77C",
      "\uC218\uC5C5",
      "\uBCF4\uBA74",
      "\uB2E4\uB978",
      "\uCC98\uC74C\uBD80\uD130",
      "\uC5EC\uB7EC",
      "\uAC00\uC9C0",
      "\uC788\uC5B4\uC11C",
      "\uD63C\uC790",
      "\uC5B4\uB5BB\uAC8C",
      "\uBCF4\uACE0",
      "\uBE60\uB974\uAC8C",
      "\uAC1C\uC778",
      "\uC0C1\uB2F4\uC744",
      "\uAE30\uCD08",
      "\uB530\uB85C",
      "\uC624\uB298\uC740",
      "\uC81C\uAC00",
      "\uBC30\uC6B0\uB294",
      "\uACFC\uC815\uC744",
      "\uC804\uC5D0",
      "\uC0C1\uB2F4",
      "\uC2F6\uC740",
      "\uD559\uC6D0"
    ],
    "tags": [
      "\uC138\uC885\uC2DC\uBBF8\uC220\uD559\uC6D0",
      "\uC138\uC885\uC785\uC2DC\uBBF8\uC220\uD559\uC6D0",
      "\uC138\uC885\uC2DC\uC608\uACE0\uC785\uC2DC\uBBF8\uC220\uD559\uC6D0",
      "\uC608\uACE0\uC785\uC2DC",
      "\uBBF8\uB300\uC785\uC2DC",
      "\uACE0\uAD50\uD559\uC810\uC81C",
      "5\uB4F1\uAE09\uC81C",
      "\uC785\uC2DC\uC81C\uB3C4",
      "\uC138\uC885\uD558\uC774\uD30C\uC774\uBE0C\uBBF8\uC220\uD559\uC6D0",
      "\uC815\uBB3C\uC18C\uBB18",
      "\uAE30\uCD08\uB514\uC790\uC778",
      "\uBBF8\uC220\uD559\uC6D0",
      "\uC785\uC2DC\uBBF8\uC220\uD559\uC6D0",
      "\uC138\uC885\uC2DC\uBBF8\uC220\uD559\uC6D0\uCD94\uCC9C",
      "\uCF54\uB529\uD559\uC6D0"
    ]
  },
  "beauty": {
    "q": [
      "\uBBF8\uC6A9\uC2E4 \uCD94\uCC9C",
      "\uB124\uC77C\uC0F5 \uCD94\uCC9C",
      "\uD38C \uC798\uD558\uB294 \uBBF8\uC6A9\uC2E4"
    ],
    "n": 18,
    "chars": 1606,
    "imgs": 22,
    "mapPct": 89,
    "qTitle": 0,
    "numTitle": 6,
    "bracket": 11,
    "titles": [
      "\uC0B0\uBCF8\uC5ED \uBBF8\uC6A9\uC2E4 \uCD94\uCC9C : \uC81C\uC774\uC564\uD4E8\uC5B4 \uD5E4\uC5B4\uC0B4\uB871 \uC724\uC2AC \uC810\uC7A5\uB2D8 \uD1A4\uB2E4\uC6B4 \uC5FC\uC0C9 & \uD074\uB9AC\uB2C9 \uC194\uC9C1 \uD6C4\uAE30",
      "\uC1A1\uB3C4 \uBBF8\uC6A9\uC2E4 \uCD94\uCC9C \uC900\uC624\uD5E4\uC5B4 \uC1A1\uB3C4\uD06C\uB9AC\uC2A4\uD0C8\uC624\uC158\uC810 \uC900\uBCF4 \uB514\uC790\uC774\uB108 \uB0A8\uC790 \uBA38\uB9AC \uC804\uBB38 \uB514\uC790\uC778\uD38C \uD6C4\uAE30",
      "\uC11C\uC6B8\uC232 \uC131\uC218 \uB69D\uC12C\uC5ED \uBBF8\uC6A9\uC2E4 \uCD94\uCC9C \uAC15\uC0AC\uB791 \uB514\uC790\uC774\uB108\uB2D8\uAED8 \uB9E4\uC9C1, \uCEE4\uD2B8 \uBC1B\uC558\uC5B4\uC694",
      "\uBA85\uB3D9 \uBBF8\uC6A9\uC2E4 \uCD94\uCC9C \uC608\uB9AC\uB4DC \uD074\uB9AC\uB2C9 \uC5FC\uC0C9 \uD5E4\uB4DC\uC2A4\uD30C \uD6C4\uAE30",
      "\uAC15\uB0A8\uC5ED \uBBF8\uC6A9\uC2E4 \uCD94\uCC9C \uC601\uBBFC \uB514\uC790\uC774\uB108 Re-born \uBCF5\uAD6C \uD38C",
      "\uD150\uC988\uD790 \uBBF8\uC6A9\uC2E4 \uCD94\uCC9C \uC0B4\uB871\uB4DC\uC5D8\uFF5C\uC2E0\uC124\uB3D9\uC5ED \uBBF8\uC6A9\uC2E4 \uD1A4\uB2E4\uC6B4 \uC5FC\uC0C9 \uD6C4\uAE30",
      "\uC11C\uC6B8 \uC800\uB834\uD55C \uB124\uC77C\uC0F5 \uCD94\uCC9C 5\uACF3, 2\uB9CC\uC6D0\uB300 \uC824\uB124\uC77C \uAC00\uACA9 \uBE44\uAD50",
      "\uAC15\uB0A8\uC5ED \uB124\uC77C \uC798\uD558\uB294 \uACF3 \uAC15\uB0A8\uB124\uC77C\uB9D1\uC74C \uAC15\uB0A8 \uB124\uC77C\uC0F5 \uCD94\uCC9C",
      "[\uC11C\uC6B8/\uD61C\uD654] \uD61C\uD654 \uB124\uC77C\uC0F5 \uCD94\uCC9C \uB124\uC77C\uC9C0\uB2C8, \uC601\uB871\uD55C \uC790\uC11D\uB124\uC77C \uBC1B\uACE0 \uC628 \uD6C4\uAE30 \u{1F485}\u{1F3FB}",
      "\uC548\uC0B0 \uB2EC\uBBF8\uC5ED \uB124\uC77C\uC0F5 \uCD94\uCC9C\uFF5C\uC6E8\uB529\uB124\uC77C\uBD80\uD130 \uC774\uB2EC\uC758 \uC544\uD2B8\uAE4C\uC9C0, \uC624\uBE0C\uBDF0\uD2F0 \uC194\uC9C1 \uD6C4\uAE30",
      "\uC548\uC0B0 \uC2E0\uC0C1 \uB124\uC77C\uC0F5 \uCD94\uCC9C! \uAE54\uB054\uD558\uACE0 \uC608\uBEE4\uB358 \uC721\uC6D4\uB124\uC77C \uBC29\uBB38 \uD6C4\uAE30",
      "\uAE38\uC74C\uC5ED \uB124\uC77C\uC0F5 \uCD94\uCC9C \uAF43\uB2E8\uC7A5, \uC190\uB05D\uAE4C\uC9C0 \uC608\uC058\uAC8C \uAC00\uAFB8\uACE0 \uC2F6\uC744 \uB54C"
    ],
    "openers": [
      "\uC0B0\uBCF8\uC5ED \uBBF8\uC6A9\uC2E4 \uCD94\uCC9C : \uC81C\uC774\uC564\uD4E8\uC5B4 \uD5E4\uC5B4\uC0B4\uB871 \uC724\uC2AC \uC810\uC7A5\uB2D8 \uD1A4\uB2E4\uC6B4 \uC5FC\uC0C9 & \uD074\uB9AC\uB2C9 \uC194\uC9C1 \uD6C4\uAE30",
      "\uC624\uB298\uC740 \uB108\uBB34 \uB108\uBB34 \uB9CC\uC871\uC2A4\uB7EC\uC6E0\uB358",
      "\uC548\uB155\uD558\uC138\uC694 \uC6C5\uB514\uB2C8 \uC785\uB2C8\uB2E4",
      "\uB098\uC5D0\uAC8C \uBCF4\uC0C1\uC744 \uC8FC\uB294 \uB0A0\uC774 \uC788\uB2E4.",
      "\uC694\uC998 \uC7A6\uC740 \uD38C\uACFC \uC5FC\uC0C9\uC73C\uB85C \uC778\uD574 \uBA38\uB9AC\uAC00 \uB108\uBB34 \uC0C1\uD574\uC11C \u3160\u3160 \uD074\uB9AC\uB2C9\uB9CC \uBC1B\uC744\uAE4C? \uACE0\uBBFC\uD558\uB2E4\uAC00",
      "\uCE5C\uC5B8\uB2C8\uC758 \uACB0\uD63C\uC2DD\uC744 \uC55E\uB450\uACE0"
    ],
    "heads": [
      "\uAE30\uBD84 \uC804\uD658\uC774 \uD544\uC694\uD55C \uB0A0, \uB2E8\uBC1C\uB85C \uC790\uB974\uACE0 \uC0B0\uBCF8\uC5ED \uBBF8\uC6A9\uC2E4\uB85C \uD5A5\uD558\uB2E4",
      "\uC724\uC2AC \uC810\uC7A5\uB2D8\uC758 \uC12C\uC138\uD55C 1:1 \uB9DE\uCDA4 \uC0C1\uB2F4\uACFC \uD1A4\uB2E4\uC6B4 \uC2DC\uC220 \uACFC\uC815",
      "\uC548\uB9C8\uC758\uC790\uC5D0\uC11C \uC990\uAE30\uB294 \uADF9\uB77D \uD074\uB9AC\uB2C9\uACFC \uAC10\uB3D9\uC801\uC778 \uC704\uC0DD \uC11C\uBE44\uC2A4",
      "\uC900\uC624\uD5E4\uC5B4 \uC1A1\uB3C4 \uD06C\uB9AC\uC2A4\uD0C8\uC624\uC158\uC810\uC758",
      "\uC900\uBCF4 \uB514\uC790\uC774\uB108 \uC120\uC0DD\uB2D8",
      "\uC778\uCC9C\uAD11\uC5ED\uC2DC \uC5F0\uC218\uAD6C \uB79C\uB4DC\uB9C8\uD06C\uB85C360\uBC88\uAE38 40",
      "\uBA85\uB3D9 \uBBF8\uC6A9\uC2E4 \uC608\uB9AC\uB4DC \uC18C\uAC1C",
      "\uD074\uB9AC\uB2C9 \uC5FC\uC0C9 \uBE44\uD3EC",
      "\uC5B4\uB5A4 \uC0C9\uC774 \uC88B\uC744\uAE4C?",
      "\uC11C\uBE44\uC2A4 \uB77C\uAD6C\uC694?",
      "\uD150\uC988\uD790 \uBBF8\uC6A9\uC2E4",
      "\uC2E0\uC124\uB3D9\uC5ED \uBBF8\uC6A9\uC2E4 \uC0B4\uB871\uB4DC\uC5D8 \uC601\uC5C5\uC815\uBCF4",
      "\uC11C\uC6B8 2\uB9CC\uC6D0\uB300 \uB124\uC77C\uC0F5, \uAC00\uACA9\uBD80\uD130 \uBE44\uAD50\uD574 \uBD24\uC5B4\uC694",
      "\uC655\uC2ED\uB9AC \uBABD\uADF8\uB9AC\uB124\uC77C, \uC6D0\uCEEC\uB7EC 25,000\uC6D0"
    ],
    "words": [
      "\uC2DC\uC220",
      "\uC81C\uAC00",
      "\uBBF8\uC6A9\uC2E4",
      "\uC6D0\uD558\uB294",
      "\uC800\uB294",
      "\uB9C8\uC74C\uC5D0",
      "\uD3C9\uC18C",
      "\uAC19\uC544\uC694",
      "\uAE54\uB054\uD55C",
      "\uBA38\uB9AC\uB97C",
      "\uB3D9\uC548",
      "\uC788\uC5B4\uC11C",
      "\uC788\uC5C8\uC5B4\uC694",
      "\uBAA8\uBC1C",
      "\uAE30\uBD84",
      "\uC790\uC5F0\uC2A4\uB7FD\uAC8C",
      "\uC6D0\uD588\uB358",
      "\uAC74\uBB3C",
      "\uBC1B\uACE0",
      "\uBCF4\uB2C8",
      "\uC601\uC5C5\uC2DC\uAC04",
      "\uC2A4\uD0C0\uC77C\uC744",
      "\uBA38\uB9AC",
      "\uC774\uBC88\uC5D0",
      "\uC804\uCCB4\uC801\uC73C\uB85C"
    ],
    "tags": [
      "\uC0B0\uBCF8\uBBF8\uC6A9\uC2E4",
      "\uC0B0\uBCF8\uBBF8\uC6A9\uC2E4\uCD94\uCC9C",
      "\uC81C\uC774\uC564\uD4E8\uC5B4\uD5E4\uC5B4\uC0B4\uB871",
      "\uC0B0\uBCF8\uC5ED\uBBF8\uC6A9\uC2E4",
      "\uC0B0\uBCF8\uD1A4\uB2E4\uC6B4\uC5FC\uC0C9",
      "\uC0B0\uBCF8\uD5E4\uC5B4\uC0F5",
      "\uB2E8\uBC1C\uD1A4\uB2E4\uC6B4",
      "\uB2E8\uBC1C\uC5FC\uC0C9",
      "\uD5E4\uC5B4\uD074\uB9AC\uB2C9",
      "\uC0B0\uBCF8\uD074\uB9AC\uB2C9",
      "\uC724\uC2AC\uC810\uC7A5\uB2D8",
      "\uB0B4\uB3C8\uB0B4\uC0B0\uD6C4\uAE30",
      "\uC0B0\uBCF8\uBA38\uB9AC\uC798\uD558\uB294\uACF3",
      "\uC11C\uC6B8\uC232\uBBF8\uC6A9\uC2E4",
      "\uC131\uC218\uBBF8\uC6A9\uC2E4"
    ]
  },
  "bigacademy": {
    "q": [
      "\uC601\uC5B4\uD559\uC6D0 \uCD94\uCC9C",
      "\uC5B4\uD559\uC6D0 \uB808\uBCA8\uD14C\uC2A4\uD2B8",
      "\uCD08\uB4F1 \uC601\uC5B4\uD559\uC6D0"
    ],
    "n": 18,
    "chars": 2152,
    "imgs": 7,
    "mapPct": 50,
    "qTitle": 22,
    "numTitle": 56,
    "bracket": 11,
    "titles": [
      "\uC77C\uC0B0\uC601\uC5B4\uD559\uC6D0\uCD94\uCC9C \uBC1B\uC740 \uACF3\uC774 \uC6B0\uB9AC \uC544\uC774\uC640 \uB9DE\uC9C0 \uC54A\uC558\uB358 \uC774\uC720",
      "[\uACF5\uC9C0] \uC21C\uCC9C \uC601\uC5B4\uD559\uC6D0 \uCD94\uCC9C | \uB514\uC5D4\uC5D0\uC774(DNA) \uC5B4\uD559\uC6D0, 2026 \uC21C\uCC9C\uC2DC \uC6B0\uC218 \uC601\uC5B4\uD559\uC6D0 \uC120\uC815 \u{1F3C6}",
      "\uD654\uC815\uC911\uC601\uC5B4\uD559\uC6D0 \uCD94\uCC9C, \uC911\uD559 \uAE30\uCD08\uB97C \uD0C4\uD0C4\uD788 \uD558\uB294 \uB0B4\uC2E0\uC601\uC5B4 \uC804\uBB38",
      "\uB300\uAD6C \uC601\uC5B4\uD559\uC6D0 \uC21C\uC704, \uCD94\uCC9C \uB9AC\uC2A4\uD2B8 5\uAC00\uC9C0 \uC815\uB9AC\uD574\uBCF4\uC558\uC2B5\uB2C8\uB2E4",
      "\uCE60\uACE13\uC9C0\uAD6C \uC601\uC5B4\uD559\uC6D0 \uCD94\uCC9C \uB178\uBE14\uC601\uC5B4\uD559\uC6D0 \uC911\uD559\uAD50 \uC785\uD559\uC804 \uC900\uBE44\uD574\uBD10\uC694",
      "\uC11C\uC815\uC601\uC5B4\uD559\uC6D0 \uCD94\uCC9C, \uB0B4\uC2E0\uBD80\uD130 \uC785\uC2DC\uAE4C\uC9C0 \uC804\uBB38\uC801\uC73C\uB85C \uC9C0\uB3C4\uBC1B\uAE30",
      "\uCCAD\uB2F4\uC5B4\uD559\uC6D0 \uB808\uBCA8\uD14C\uC2A4\uD2B8 \uCD1D\uC815\uB9AC\uFF5CMEGA\uBD80\uD130 MASTER\uAE4C\uC9C0, \uC785\uD559\uD559\uB144, \uB808\uBCA8\uC5C5 \uAE30\uC900, \uC219\uC81C\uAE4C\uC9C0",
      "\uCCAD\uB2F4\uC5B4\uD559\uC6D0 \uB808\uBCA8\uD14C\uC2A4\uD2B8 3\uD559\uB144, \uC9C0\uAE08 \uBD10\uB3C4 \uB420\uAE4C\uC694?",
      "\uC1A1\uB3C4 \uCCAD\uB2F4\uC5B4\uD559\uC6D0 \uB808\uBCA8\uD14C\uC2A4\uD2B8 \uD6C4\uAE30, \uC608\uBE44 \uCD085 \uBC84\uB514(Birdie) \uB808\uBCA8 \uB2EC\uC131! (feat. \uB355\uC2A4\uC5B4\uD559\uC6D0 \uBE44\uAD50)",
      "\uCCAD\uB2F4\uC5B4\uD559\uC6D0 \uACA8\uC6B8\uD559\uAE30 \uC2E0\uC785\uC0DD \uCEE4\uB9AC\uD058\uB7FC\uACFC \uC785\uD559\uD14C\uC2A4\uD2B8 \uC815\uB9AC",
      "\uCCAD\uB2F4\uC5B4\uD559\uC6D0 \uB808\uBCA8\uD14C\uC2A4\uD2B8 \uCD1D\uC815\uB9AC\uFF5C\uB808\uBCA8\xB7\uC785\uD559\uD559\uB144\xB7\uC219\uC81C\xB7\uD559\uBE44\uAE4C\uC9C0",
      "\uCCAD\uB2F4\uC5B4\uD559\uC6D0 5\uD559\uB144 \uB808\uBCA8\uD14C\uC2A4\uD2B8, \uBCF4\uAE30 \uC804\uC5D0 \uC54C\uC544\uB450\uBA74 \uC88B\uC740 \uAC83\uB4E4"
    ],
    "openers": [
      "\uC606\uC9D1 \uC544\uC774\uAC00 \uC798 \uB2E4\uB2CC\uB2E4\uB294 \uD559\uC6D0\uC5D0",
      "\uC21C\uCC9C \uC601\uC5B4\uD559\uC6D0 \uB514\uC5D4\uC5D0\uC774(DNA) \uC5B4\uD559\uC6D0\uC785\uB2C8\uB2E4!",
      "\uD654\uC815 \uC601\uC5B4\uB9DB\uC9D1 \uC81C\uB9AC\uD0B9 \uC785\uB2C8\uB2E4^^",
      "\uC624\uB298\uC740 \uB300\uAD6C \uC601\uC5B4\uD559\uC6D0 \uC21C\uC704\uC640 \uCD94\uCC9C \uB9AC\uC2A4\uD2B8 5\uAC00\uC9C0\uB97C \uC815\uB9AC\uD574\uBCF4\uC558\uC2B5\uB2C8\uB2E4. \uB300\uAD6C\uC5D0\uB9CC \uC601\uC5B4\uD559\uC6D0\uC774 1,800\uACF3\uC774 \uB118\uB2E4 \uBCF4\uB2C8, \uAC80\uC0C9\uD574\uB3C4 \uAD11",
      "\uB458\uC9F8 \uB140\uC11D \uCD08\uB4F1\uD559\uC0DD\uC774\uC5C8\uB358 \uAC8C \uC5CA\uADF8\uC81C \uAC19\uC740\uB370",
      "\uD654\uC815 \uC601\uC5B4\uB9DB\uC9D1 \uC81C\uB9AC\uD0B9 \uC785\uB2C8\uB2E4^^"
    ],
    "heads": [
      "\uC606\uC9D1 \uC544\uC774\uAC00 \uC798 \uB2E4\uB2CC\uB2E4\uB294 \uD559\uC6D0\uC5D0",
      "\uAC19\uC740 \uD559\uC6D0\uC774 \uC544\uC774\uB9C8\uB2E4 \uB2E4\uB974\uAC8C \uB290\uAEF4\uC9C0\uB294 \uAE4C\uB2ED",
      "\uC544\uC774 \uC720\uD615\uBCC4\uB85C \uBA3C\uC800 \uBCFC \uBD80\uBD84",
      "\uC548\uB155\uD558\uC138\uC694 \u{1F60A}",
      "\uC21C\uCC9C \uC601\uC5B4\uD559\uC6D0 \uB514\uC5D4\uC5D0\uC774(DNA) \uC5B4\uD559\uC6D0\uC785\uB2C8\uB2E4!",
      "\uC624\uB298\uC740 \uAE30\uC05C \uC18C\uC2DD\uC744 \uC804\uD574\uB4DC\uB9B4\uAC8C\uC694 \u{1F389}",
      "\uBCA0\uC2A4\uD2B8\uD0C0\uC784\uC988 **\u20192026 \uB85C\uCEEC \uC5B4\uC6CC\uC988'**\uC5D0\uC11C",
      "\uB2E8\uC5B4\uB294 \uC678\uC6B0\uB294\uB370",
      "\uCD08\uBC18\uC5D0 \uBC30\uC6B4 \uB0B4\uC6A9",
      "\uB2E8\uC21C\uD788 \uBB38\uC81C\uB97C \uB9CE\uC774 \uD478\uB294 \uACF3",
      "\uB300\uAD6C \uC601\uC5B4\uD559\uC6D0 \uC21C\uC704\uB97C \uBCFC \uB54C \uAF2D \uAC78\uB7EC\uC57C \uD560 3\uAC00\uC9C0",
      "2. \uC544\uCE74\uBC14\uC601\uC5B4\uD559\uC6D0 \u2014 \uC9113\xB7\uACE0\uB4F1 \uC785\uC2DC\uC640 \uACF5\uC778\uC2DC\uD5D8\uC744 \uD568\uAED8 \uC7A1\uB294 \uACF3",
      "3. \uCCAD\uB2F4\uC5B4\uD559\uC6D0 \uB300\uAD6C\uC218\uC131\uBE0C\uB79C\uCE58 \u2014 \uC804\uAD6D \uB2E8\uC704 \uB808\uBCA8 \uCCB4\uACC4\uB97C \uC4F0\uB294 \uD504\uB79C\uCC28\uC774\uC988",
      "\uB458\uC9F8 \uB140\uC11D \uCD08\uB4F1\uD559\uC0DD\uC774\uC5C8\uB358 \uAC8C \uC5CA\uADF8\uC81C \uAC19\uC740\uB370"
    ],
    "words": [
      "\uC601\uC5B4",
      "\uC218\uC5C5",
      "\uC601\uC5B4\uB97C",
      "\uC544\uC774\uAC00",
      "\uB530\uB77C",
      "\uC544\uC774\uC758",
      "\uC0C1\uB2F4",
      "\uD559\uB144",
      "\uCD08\uB4F1",
      "\uC790\uC8FC",
      "\uC788\uB294\uC9C0",
      "\uC5B4\uB5BB\uAC8C",
      "\uD559\uC6D0",
      "\uC2DC\uAC04\uC774",
      "\uD559\uC6D0\uC744",
      "\uBCF4\uB294",
      "\uC77D\uACE0",
      "\uC601\uC5B4\uB85C",
      "\uC544\uC774",
      "\uB9DE\uB294",
      "\uB3C4\uC6C0\uC774",
      "\uB54C\uB294",
      "\uD544\uC694\uD55C",
      "\uD559\uC2B5",
      "\uBB38\uC7A5\uC744"
    ],
    "tags": [
      "\uCD08\uB4F1\uC601\uC5B4",
      "\uD654\uC815\uC601\uC5B4\uD559\uC6D0",
      "\uACE0\uC591\uC2DC\uC601\uC5B4\uD559\uC6D0",
      "\uB355\uC591\uAD6C\uC601\uC5B4\uD559\uC6D0",
      "\uC911\uB4F1\uC601\uC5B4",
      "\uB0B4\uC2E0\uC601\uC5B4",
      "\uC911\uB4F1\uB0B4\uC2E0",
      "\uC601\uC5B4\uBB38\uBC95",
      "\uC601\uC5B4\uB3C5\uD574",
      "\uC601\uC5B4\uB2E8\uC5B4",
      "\uACE0\uB4F1\uC601\uC5B4",
      "\uC785\uC2DC\uC601\uC5B4",
      "\uD559\uC0DD\uAD00\uB9AC",
      "\uD654\uC815\uB3D9\uC601\uC5B4\uD559\uC6D0",
      "\uC81C\uB9AC\uD0B9\uC601\uC5B4\uD559\uC6D0"
    ]
  },
  "cafe": {
    "q": [
      "\uCE74\uD398 \uCD94\uCC9C",
      "\uBCA0\uC774\uCEE4\uB9AC \uCE74\uD398",
      "\uB514\uC800\uD2B8 \uCE74\uD398"
    ],
    "n": 18,
    "chars": 1496,
    "imgs": 24,
    "mapPct": 100,
    "qTitle": 0,
    "numTitle": 6,
    "bracket": 11,
    "titles": [
      "[\uC11C\uC6B8/\uAC15\uC11C\uAD6C]\uB9C8\uACE1 \uC791\uC5C5 \uCE74\uD398 \uCD94\uCC9C\uFF5C\uD50C\uB77C\uC6CC\uD50C\uB85C\uC6B0, \uC2DD\uBB3C\uC6D0 \uAC19\uC740 \uBD84\uC704\uAE30\uC758 \uB300\uD615\uCE74\uD398 \uB370\uC774\uD2B8 \uD6C4\uAE30",
      "\uAD11\uD654\uBB38 \uCE74\uD398 \uCD94\uCC9C\uFF5C\uC624\uCE20\uCEE4\uD53C \uAD11\uD654\uBB38\uAD11\uC7A5 \uBDF0 \uC88B\uC740 \uC544\uC778\uC288\uD398\uB108 \uB9DB\uC9D1",
      "\uC81C\uC8FC\uB3C4 \uC131\uC0B0\uC77C\uCD9C\uBD09 \uC608\uC05C \uC624\uC158\uBDF0 \uB9DB\uC9D1 \uCE74\uD398 \uCD94\uCC9C! \uC81C\uC8FC \uCE74\uD398\uB354\uB77C\uC774\uD2B8",
      "\uAE40\uD3EC \uB300\uD615\uCE74\uD398 \uCD94\uCC9C! \uC0C9\uB2E4\uB978 \uBD80\uC704\uAE30\uC758 \uC544\uBCF4\uACE0\uAC00 \uBCA0\uC774\uCEE4\uB9AC \uCE74\uD398",
      "\uB300\uC804 \uCE74\uD398 \uCD94\uCC9C \uC774\uB7F0\uB0A0, \uD604\uC9C0\uC778\uC774 \uCC3E\uB294 \uAC08\uB9C8\uB3D9 \uC18C\uAE08\uBE75 \uB9DB\uC9D1 \uC194\uC9C1\uD6C4\uAE30 (\uB9DB\xB7\uC8FC\uCC28\xB7\uAC00\uACA9)",
      "\uC81C\uC8FC \uC11C\uADC0\uD3EC \uCE74\uD398 \uCD94\uCC9C \uBBC8\uCEE4\uD53C \uC2A4\uD398\uC15C\uD2F0\uC810, \uCE58\uC720\uC758\uC232 \uADFC\uCC98 \uCEE4\uD53C \uB9DB\uC9D1",
      "\uAD11\uBA85 \uBCA0\uC774\uCEE4\uB9AC \uCE74\uD398 \uBA85\uC7A5\uC2DC\uB300 \uBC24\uC77C\uB9C8\uC744 \uB300\uD615 \uC560\uACAC\uB3D9\uBC18 \uCE74\uD398 \uCD94\uCC9C",
      "\uBE75\uC774 \uB9DB\uC788\uB294 \uBCA0\uC774\uCEE4\uB9AC \uCE74\uD398 5\uACF3 [\uC77C\uC0B0\xB7\uACE0\uC591\xB7\uC81C\uC8FC, \uC18C\uAE08\uBE75\xB7\uC2A4\uCF58\xB7\uBE91\uC624\uC1FC\uCF5C\uB77C]\u2615",
      "\uB300\uAD6C \uB2E4\uC0AC \uC11C\uC7AC \uB300\uD615 \uBCA0\uC774\uCEE4\uB9AC \uCE74\uD398 \uCD94\uCC9C: \uBE7D\uB2E4\uBC29 \uBE75\uC5F0\uAD6C\uC18C",
      "\uAE40\uD3EC \uB300\uD615 \uCE74\uD398 \uCD94\uCC9C, \uC544\uBCF4\uACE0\uAC00 \uBCA0\uC774\uCEE4\uB9AC \uCE74\uD398",
      "\uD558\uB0A8 \uB300\uD615 \uBCA0\uC774\uCEE4\uB9AC \uCE74\uD398 \uC774\uC625\uC9C4 \uC2DC\uC778\uB9C8\uC744 \uC81C\uBE75\uC18C\uFF5C\uCE60\uC21C\uC794\uCE58 \uD6C4 \uB2E4\uB140\uC628 \uC57C\uC678 \uC815\uC6D0\uC774 \uC788\uB294 \uACF3!",
      "\uC544\uD2F0\uC2A4\uD2B8\uBCA0\uC774\uCEE4\uB9AC \uC548\uAD6D, \uC6E8\uC774\uD305\uB3C4 \uC544\uAE5D\uC9C0 \uC54A\uC558\uB358 \uC548\uAD6D \uBCA0\uC774\uCEE4\uB9AC \uCE74\uD398 \uC18C\uAE08\uBE75 \uB9DB\uC9D1 \uC194\uC9C1 \uD6C4\uAE30"
    ],
    "openers": [
      "\uC148\uC774\uC19F\uC544\uB9AC\uC624\uB808\uC774\uBE44\uC785\uB2C8\uB2E4 ^_^",
      "\uAD11\uD654\uBB38\uC5D0\uC11C KT \uC628\uB9C8\uB8E8 \uC804\uC2DC\uB97C \uBCF4\uACE0 \uADFC\uCC98 \uCE74\uD398\uB97C",
      "\uC81C\uC8FC \uC5EC\uD589 \uB54C \uC131\uC0B0\uC77C\uCD9C\uBD09 \uCABD\uC740 \uB2E4\uB4E4 \uB4E4\uB824\uBCF4\uC2E4\uD150\uB370\uC694, \uC131\uC0B0\uC77C\uCD9C\uBD09 \uAD00\uB78C \uD6C4 \uC8FC\uBCC0\uC5D0 \uC608\uC05C \uCE74\uD398\uB97C \uCC3E\uB2E4\uAC00 \uC624\uC158\uBDF0 + \uC131\uC0B0\uC77C\uCD9C\uBD09 \uBDF0\uAC00 ",
      "\uC624\uB298\uC740 \uD574\uC678 \uC5EC\uD589\uC744 \uD558\uB294 \uB4EF\uD55C \uB290\uB08C\uC744 \uC8FC\uB294 \uC0C9\uB2E4\uB978 \uBD84\uC704\uAE30\uC758",
      "\uC8FC\uC18C : \uB300\uC804\uAD11\uC5ED\uC2DC \uC11C\uAD6C \uAC08\uB9C8\uB85C 9 1\uCE35 \uC774\uB7F0\uB0A0",
      "\uCE58\uC720\uC758\uC232 \uC0B0\uCC45 \uD6C4 \uB4E4\uB974\uAE30 \uC88B\uC740 \uCE74\uD398"
    ],
    "heads": [
      "\uD50C\uB77C\uC6CC\uD50C\uB85C\uC6B0(Flowerflow)",
      "\u{1F4CD} \uD50C\uB77C\uC6CC\uD50C\uB85C\uC6B0 \uAE30\uBCF8\uC815\uBCF4",
      "\u{1F33F} \uC785\uAD6C\uBD80\uD130 \uC2DD\uBB3C\uC6D0 \uAC19\uC740 \uD50C\uB77C\uC6CC\uD50C\uB85C\uC6B0",
      "\u{1F333} \uCE74\uD398 \uC548\uC5D0 \uC232\uC744 \uB9CC\uB4E4\uC5B4 \uB193\uC740 \uB4EF\uD55C \uB0B4\uBD80",
      "\uAD11\uD654\uBB38\uAD11\uC7A5\uC774 \uBCF4\uC774\uB294 \uBDF0 \uC88B\uC740 \uCE74\uD398",
      "\uAD11\uD654\uBB38 \uC544\uC778\uC288\uD398\uB108 \uB9DB\uC9D1 \uC624\uCE20\uCEE4\uD53C",
      "\uAD11\uD654\uBB38 \uB2E8\uD48D \uAD6C\uACBD\uD558\uAE30 \uC88B\uC740 \uCE74\uD398",
      "\uC131\uC0B0\uC77C\uCD9C\uBD09 \uB3C4\uBCF4 5\uBD84\uAC70\uB9AC \uC704\uCE58",
      "\u203B \uC601\uC5C5\uC2DC\uAC04",
      "09:00 ~ 19:00\uAE4C\uC9C0 \uC601\uC5C5 \u2714 \uB9E4\uC8FC \uC77C\uC694\uC77C \uD734\uBB34",
      "1. \uC774\uB7F0\uB0A0 \uB9E4\uC7A5 \uC678\uBD80 \uBD84\uC704\uAE30",
      "2. \uC774\uB7F0\uB0A0 \uB9E4\uC7A5 \uB0B4\uBD80 \uBD84\uC704\uAE30",
      "\uD654\uC7A5\uC2E4 \uC774\uC6A9",
      "3. \uB300\uC804 \uCE74\uD398 \uCD94\uCC9C \uC774\uB7F0\uB0A0 \uBA54\uB274"
    ],
    "words": [
      "\uC601\uC5C5\uC2DC\uAC04",
      "\uC8FC\uCC28",
      "\uC74C\uB8CC",
      "\uCE74\uD398",
      "\uCEE4\uD53C",
      "\uB9E4\uC7A5",
      "\uBA54\uB274",
      "\uBC29\uBB38",
      "\uC8FC\uC18C",
      "\uCE74\uD398\uB97C",
      "\uC544\uBA54\uB9AC\uCE74\uB178",
      "\uC88B\uC744",
      "\uB514\uC800\uD2B8",
      "\uB9DB\uC788\uB294",
      "\uC788\uC5B4\uC11C",
      "\uBD84\uC704\uAE30",
      "\uC788\uC5C8\uC5B4\uC694",
      "\uBCA0\uC774\uCEE4\uB9AC",
      "\uB9E4\uC77C",
      "\uAC00\uB2A5",
      "\uB9C8\uB828\uB418\uC5B4",
      "\uCF00\uC774\uD06C",
      "\uCD94\uCC9C",
      "\uC704\uCE58",
      "\uCE35\uC5D0"
    ],
    "tags": [
      "\uB9C8\uACE1\uCE74\uD398",
      "\uB9C8\uACE1\uCE74\uD398\uCD94\uCC9C",
      "\uD50C\uB77C\uC6CC\uD50C\uB85C\uC6B0",
      "\uB9C8\uACE1\uD50C\uB77C\uC6CC\uD50C\uB85C\uC6B0",
      "\uB9C8\uACE1\uB370\uC774\uD2B8",
      "\uB9C8\uACE1\uB370\uC774\uD2B8\uCF54\uC2A4",
      "\uB9C8\uACE1\uB300\uD615\uCE74\uD398",
      "\uB9C8\uACE1\uB098\uB8E8\uCE74\uD398",
      "\uB9C8\uACE1\uBD84\uC704\uAE30\uC88B\uC740\uCE74\uD398",
      "\uB9C8\uACE1\uB514\uC800\uD2B8\uCE74\uD398",
      "\uB9C8\uACE1\uB178\uD2B8\uBD81\uCE74\uD398",
      "\uB9C8\uACE1\uC791\uC5C5\uCE74\uD398",
      "\uB9C8\uACE1\uC2E4\uB0B4\uB370\uC774\uD2B8",
      "\uC11C\uC6B8\uB300\uD615\uCE74\uD398",
      "\uC11C\uC6B8\uCE74\uD398\uCD94\uCC9C"
    ]
  },
  "director": {
    "q": [
      "\uC601\uC0C1 \uC81C\uC791 \uC5C5\uCCB4",
      "\uD64D\uBCF4\uC601\uC0C1 \uC81C\uC791",
      "\uC720\uD29C\uBE0C \uCD2C\uC601 \uB300\uD589"
    ],
    "n": 18,
    "chars": 2110,
    "imgs": 9,
    "mapPct": 56,
    "qTitle": 39,
    "numTitle": 11,
    "bracket": 0,
    "titles": [
      "\uD64D\uBCF4\uC601\uC0C1\uC81C\uC791\uC5C5\uCCB4, \uAE30\uC5C5\uC758 \uBAA9\uC801\uC5D0 \uB9DE\uB294 \uC601\uC0C1 \uC81C\uC791\uC744 \uC704\uD55C \uC120\uD0DD \uAE30\uC900",
      "\uD64D\uBCF4\uC601\uC0C1\uC81C\uC791\uC5C5\uCCB4, \uACF5\uACF5\uAE30\uAD00\uC740 \uACC4\uC57D\uBD80\uD130 \uB0A9\uD488\uAE4C\uC9C0 \uBB34\uC5C7\uC744 \uD655\uC778\uD558\uB098\uC694? (\uC2E4\uC81C \uB0A9\uD488 \uC0AC\uB840)",
      "3D\uC601\uC0C1\uC81C\uC791 \uC5C5\uCCB4 \uC120\uD0DD, \uD3EC\uD2B8\uD3F4\uB9AC\uC624 \uB9D0\uACE0 \uAF2D \uD655\uC778\uD574\uC57C \uD560 5\uAC00\uC9C0",
      "\uAD11\uACE0 \uC601\uC0C1\uC81C\uC791 \uC5C5\uCCB4 \uD3EC\uD2B8\uD3F4\uB9AC\uC624, \uD654\uB824\uD55C \uC1FC\uB9B4\uB9CC \uBCF4\uACE0 \uACB0\uC815\uD574\uB3C4 \uB420\uAE4C\uC694?",
      "\uCC3D\uC6D0 \uAE30\uC5C5 \uD64D\uBCF4\uC601\uC0C1 \uCD2C\uC601, \uC81C\uC870\uC5C5\uCCB4 \uD589\uC0AC \uC601\uC0C1 \uC81C\uC791 \uC55E\uB450\uACE0 \uC788\uB2E4\uBA74",
      "\uC601\uC0C1\uC81C\uC791\uC5C5\uCCB4, \uC5B4\uB5A4 \uC720\uD615\uC5D0 \uB9E1\uAE30\uACE0 \uACAC\uC801\uC11C\uB294 \uC5B4\uB5BB\uAC8C \uBCFC\uAE4C\uC694? (\uC2E4\uC81C \uB0A9\uD488 \uC0AC\uB840)",
      "\uD64D\uBCF4\uC601\uC0C1\uC81C\uC791\uBE44\uC6A9 \uC608\uC0B0 \uB300\uBE44 \uD004\uB9AC\uD2F0 \uB192\uC774\uB294 \uBC29\uBC95",
      "\uAE30\uC5C5\uD64D\uBCF4\uC601\uC0C1\uC81C\uC791, \uBA87 \uBD84\uC73C\uB85C \uB9CC\uB4E4\uACE0 \uBB34\uC5C7\uBD80\uD130 \uBCF4\uC5EC \uC904\uAE4C\uC694? (\uC2E4\uC81C \uB0A9\uD488 \uC0AC\uB840)",
      "\uB300\uC804\uD64D\uBCF4\uC601\uC0C1\uC81C\uC791, \uB9CC\uB4E4\uACE0 \uB098\uC11C \uC5B4\uB514\uC5D0 \uC4F0\uC2E4 \uAC74\uAC00\uC694?",
      "\uD64D\uBCF4\uC601\uC0C1\uC81C\uC791\uC5C5\uCCB4, \uC758\uB8B0 \uBAA9\uC801\uC5D0 \uB530\uB77C \uC81C\uC791 \uBC29\uC2DD\uC774 \uB2EC\uB77C\uC9C0\uB294 \uC774\uC720",
      "\uAD00\uACF5\uC11C \uD64D\uBCF4\uC601\uC0C1 \uC81C\uC791, \uB2F4\uB2F9\uC790\uAC00 \uC5C5\uCCB4 \uC120\uC815 \uC804 \uD655\uC778\uD560 \uAE30\uC900",
      "\uCC3D\uC6D0\uD64D\uBCF4\uC601\uC0C1\uC81C\uC791, \uCCAB \uC0C1\uB2F4\uC774 \uC644\uC131\uBCF8\uC774 \uB418\uAE30\uAE4C\uC9C0 \u2014 \uAE30\uD68D\xB7\uCD2C\uC601\xB7\uC601\uC0C1 \uD3B8\uC9D1 \uACFC\uC815"
    ],
    "openers": [
      "\uAE30\uC5C5\uC758 \uBAA9\uC801\uC5D0 \uB9DE\uB294 \uC601\uC0C1 \uC81C\uC791\uC744 \uC704\uD55C",
      "\uC548\uB155\uD558\uC138\uC694. \uC62C\uC778\uC6D0\uB514\uC790\uC778\uC785\uB2C8\uB2E4.",
      "\uC548\uB155\uD558\uC138\uC694, \uBE44\uC96C\uC5BC\uC6CD\uC2A4 MAGE\uC608\uC694",
      "\uAD11\uACE0 \uC601\uC0C1\uC81C\uC791\uC5C5\uCCB4\uB97C \uACE0\uB974\uC2E4 \uB54C \uAC00\uC7A5 \uBA3C\uC800 \uD655\uC778\uD558\uB294 \uC790\uB8CC\uAC00 \uD3EC\uD2B8\uD3F4\uB9AC\uC624\uC77C \uAC81\uB2C8\uB2E4. \uC5EC\uB7EC \uC791\uD488\uC744 \uC9E7\uAC8C \uC774\uC5B4 \uBD99\uC778 \uC1FC\uB9B4\uC744 \uBCF4\uBA74 \uCD2C\uC601\uB3C4",
      "\uCC3D\uC6D0 \uAE30\uC5C5 \uD64D\uBCF4\uC601\uC0C1 \uCD2C\uC601, \uC81C\uC870\uC5C5\uCCB4 \uD589\uC0AC \uC601\uC0C1 \uC81C\uC791 \uC55E\uB450\uACE0 \uC788\uB2E4\uBA74",
      "\uC548\uB155\uD558\uC138\uC694. \uC62C\uC778\uC6D0\uB514\uC790\uC778\uC785\uB2C8\uB2E4."
    ],
    "heads": [
      "\uD64D\uBCF4\uC601\uC0C1\uC81C\uC791\uC5C5\uCCB4,",
      "\uAE30\uC5C5\uC758 \uBAA9\uC801\uC5D0 \uB9DE\uB294 \uC601\uC0C1 \uC81C\uC791\uC744 \uC704\uD55C",
      "\uACE0\uB978 \uB4A4\uC758 \uD655\uC778",
      "\uACC4\uC57D \uC790\uACA9, \uACFC\uC5C5 \uBC94\uC704, \uB2E8\uACC4\uBCC4 \uC2DC\uC548 \uAC80\uC218,",
      "\uB0A9\uD488 \uD30C\uC77C\uACFC \uACB0\uACFC\uBCF4\uACE0 \uC790\uB8CC",
      "\uBA4B\uC9C4 \uACB0\uACFC\uBB3C\uBCF4\uB2E4, \uADF8 \uACB0\uACFC\uBB3C\uC774 \uC5B4\uB5BB\uAC8C \uB9CC\uB4E4\uC5B4\uC9C0\uB294\uC9C0\uB97C \uBCF4\uBA74 \uC5C5\uCCB4\uAC00 \uBCF4\uC5EC\uC694.",
      "\uCCB4\uD06C 1. \uB204\uAC00 '\uC9C4\uC9DC\uB85C' \uB9CC\uB4DC\uB294\uC9C0 \uBB3C\uC5B4\uBCF4\uC138\uC694",
      "- \uAE30\uD68D\xB7\uC5F0\uCD9C \uB2F4\uB2F9\uC790\uAC00 \uB530\uB85C \uC788\uB098\uC694?",
      "- \uBAA8\uB378\uB9C1\uACFC \uC560\uB2C8\uBA54\uC774\uC158\uC740 \uB0B4\uBD80 \uD300\uC774 \uD558\uB098\uC694?",
      "\uC1FC\uB9B4\uC5D0\uC11C \uD655\uC778\uD560 \uC218 \uC788\uB294 \uAC83\uACFC \uC5C6\uB294 \uAC83",
      "\uCC3D\uC6D0 \uAE30\uC5C5 \uD64D\uBCF4\uC601\uC0C1 \uCD2C\uC601, \uC81C\uC870\uC5C5\uCCB4 \uD589\uC0AC \uC601\uC0C1 \uC81C\uC791 \uC55E\uB450\uACE0 \uC788\uB2E4\uBA74",
      "1. \uD68C\uC0AC \uADDC\uBAA8, \uCCAB 10\uCD08 \uC548\uC5D0 \uBCF4\uC5EC\uC8FC\uC138\uC694",
      "2. \uC124\uBE44, \uC774\uB984\uBCF4\uB2E4 \uD558\uB294 \uC77C\uC744 \uBCF4\uC5EC\uC8FC\uC138\uC694",
      "3. \uACF5\uC815, \uC6D0\uC790\uC7AC\uBD80\uD130 \uCD9C\uACE0\uAE4C\uC9C0 \uC21C\uC11C\uB300\uB85C \uB2F4\uC544\uC8FC\uC138\uC694"
    ],
    "words": [
      "\uC601\uC0C1",
      "\uCD2C\uC601",
      "\uBB34\uC5C7\uC744",
      "\uC81C\uC791",
      "\uB530\uB77C",
      "\uC804\uC5D0",
      "\uC601\uC0C1\uC744",
      "\uC5B4\uB5BB\uAC8C",
      "\uD544\uC694\uD55C",
      "\uC5EC\uB7EC",
      "\uD3B8\uC9D1",
      "\uC7A5\uBA74\uC744",
      "\uC601\uC0C1\uC740",
      "\uC790\uC8FC",
      "\uAE30\uD68D\uBD80\uD130",
      "\uD575\uC2EC",
      "\uAE30\uD68D",
      "\uBCF4\uBA74",
      "\uC790\uB9C9",
      "\uB9DE\uCDB0",
      "\uBC94\uC704",
      "\uC54A\uC2B5\uB2C8\uB2E4",
      "\uB2EC\uB77C\uC9D1\uB2C8\uB2E4",
      "\uC81C\uD488",
      "\uBC94\uC704\uB97C"
    ],
    "tags": [
      "\uAE30\uC5C5\uD64D\uBCF4\uC601\uC0C1",
      "3D\uC601\uC0C1\uC81C\uC791",
      "\uD64D\uBCF4\uC601\uC0C1\uC81C\uC791",
      "\uC81C\uD488\uD64D\uBCF4\uC601\uC0C1",
      "\uC601\uC0C1\uC81C\uC791\uC5C5\uCCB4",
      "\uB514\uC5D4\uD06C\uB8E8",
      "3D\uC601\uC0C1\uC81C\uC791\uC5C5\uCCB4",
      "3D\uC601\uC0C1\uC81C\uC791\uC0AC",
      "3D\uC560\uB2C8\uBA54\uC774\uC158",
      "\uC81C\uD4883D\uC560\uB2C8\uBA54\uC774\uC158",
      "\uC758\uB8CC3D\uC601\uC0C1",
      "\uC804\uC2DC\uC601\uC0C1\uC81C\uC791",
      "\uAE30\uC220\uC2DC\uAC01\uD654",
      "3D\uBAA8\uB378\uB9C1",
      "\uBE44\uC96C\uC5BC\uC6CD\uC2A4"
    ]
  },
  "entrance": {
    "q": [
      "\uC218\uB2A5 \uD559\uC6D0 \uCD94\uCC9C",
      "\uC7AC\uC218\uD559\uC6D0",
      "\uC785\uC2DC \uCEE8\uC124\uD305"
    ],
    "n": 18,
    "chars": 1928,
    "imgs": 8,
    "mapPct": 56,
    "qTitle": 28,
    "numTitle": 50,
    "bracket": 0,
    "titles": [
      "\uC608\uBE44\uACE03 \uC708\uD130\uC2A4\uCFE8 \uC218\uB2A5\uC900\uBE44\uAC00 \uAC00\uB2A5\uD55C \uD559\uC6D0 \uCD94\uCC9C\uD569\uB2C8\uB2E4.",
      "\uAC80\uC815\uACE0\uC2DC \uD569\uACA9\uC0DD\uC758 \uC218\uB2A5 \uC900\uBE44 \uAE30\uC219\uD559\uC6D0 \uC120\uD0DD \uC804\uC5D0 \uBB34\uC5C7\uC744 \uD655\uC778\uD574\uC57C \uD560\uAE4C\uC694",
      "\uAC80\uC815\uACE0\uC2DC \uD6C4 \uCCAB \uC218\uB2A5\uBD80\uD130 \uC7AC\uC218\uAE4C\uC9C0, \uC218\uB2A5 \uC900\uBE44\uB294 \uC5B4\uB514\uC11C \uC2DC\uC791\uD560\uAE4C\uC694?",
      "\uB3D9\uD0C4\uB3C5\uD559\uC7AC\uC218\uD559\uC6D0 \uCD94\uCC9C 2027 \uC218\uB2A5\uC120\uBC30 \uC708\uD130\uC2A4\uCFE8 8\uC8FC \uD504\uB85C\uADF8\uB7A8 \uB4F1\uB85D \uC624\uD508! \uC870\uAE30 \uB9C8\uAC10 \uC804 \uD655\uC778\uD558\uC138\uC694",
      "\uB3D9\uD0C4\uB3C5\uD559\uC7AC\uC218\uD559\uC6D0 \uCD94\uCC9C, \uC218\uB2A5\uC120\uBC30 \uC708\uD130\uC2A4\uCFE8 \uB4F1\uB85D \uC2DC\uC791! \uC870\uAE30 \uB9C8\uAC10 \uC804 \uC0B4\uD3B4\uBCFC 8\uC8FC \uD504\uB85C\uADF8\uB7A8",
      "\uC218\uB2A5 \uB05D\uB098\uACE0 \uBBF8\uC220 \uC2DC\uC791\uD574\uB3C4 \uB420\uAE4C? \uAC00\xB7\uB098\xB7\uB2E4\uAD70 \uC870\uD569\uBD80\uD130 \uADF8\uB824\uBCF4\uC138\uC694 | \uC138\uC885\uC2DC \uC785\uC2DC \uBBF8\uC220\uD559\uC6D0 \uCD94\uCC9C",
      "\uC7AC\uC218\uD559\uC6D0\uBE44\uC6A9, \uC218\uAC15\uB8CC\uB9CC \uBCF4\uBA74 \uB193\uCE58\uB294 \uC2E4\uC81C \uC6D4 \uBD80\uB2F4\uACFC \uC720\uD615\uBCC4 \uAE08\uC561 \uACC4\uC0B0\uBC95",
      "\uC7AC\uC218\uD559\uC6D0\uBE44\uAD50, \uC774\uB984\uB09C \uC138 \uACF3 \uB7EC\uC140\xB7\uAC15\uB0A8\uB300\uC131\xB7\uAC15\uC548\uAD50\uC721 \uD2B9\uC9D5\uACFC 2027\uD559\uB144\uB3C4 \uBE44\uC6A9 \uC815\uB9AC",
      "\uC7AC\uC218\uD559\uC6D0 \uC120\uD0DD\uAE30\uC900, \uB4F1\uB85D \uC804 \uB9C8\uC9C0\uB9C9\uC5D0 \uCCB4\uD06C\uD560 4\uAC00\uC9C0",
      "\uC7AC\uC218\uC815\uADDC\uBC18 5\uB4F1\uAE09\uC5D0\uC11C \uC0C1\uC704\uAD8C\uAE4C\uC9C0? \uC7AC\uC218\uD559\uC6D0 \uC131\uC801 \uD5A5\uC0C1\uC744 \uC704\uD55C \uC218\uC5C5\uACFC \uC810\uAC80 \uBC29\uC2DD",
      "\uC7A0\uC2E4 \uC1A1\uD30C \uB3C5\uD559\uC7AC\uC218\uD559\uC6D0 \uC644\uC131\uB3C4 \uB192\uC740 \uB3C5\uC7AC \uC2DC\uC2A4\uD15C",
      "\uAE30\uC219\uC7AC\uC218\uD559\uC6D0 \uC2DC\uC124\uBE44\uAD50, \uC6D0\uD558\uB294 \uD559\uC6D0 \uC27D\uAC8C \uCC3E\uB294 \uBC29\uBC95[\uAE30\uC219\uD1B5]"
    ],
    "openers": [
      "\uC608\uBE44\uACE03 \uC708\uD130\uC2A4\uCFE8 \uC218\uB2A5\uC900\uBE44\uAC00 \uAC00\uB2A5\uD55C \uD559\uC6D0 \uCD94\uCC9C\uD569\uB2C8\uB2E4.",
      "\uAC80\uC815\uACE0\uC2DC \uD569\uACA9\uC0DD\uC758 \uC218\uB2A5 \uC900\uBE44, \uAE30\uC219\uD559\uC6D0 \uC120\uD0DD \uC804\uC5D0 \uBB34\uC5C7\uC744 \uD655\uC778\uD574\uC57C \uD560\uAE4C\uC694?",
      "\uC548\uB155\uD558\uC138\uC694. \uD55C\uC591\uD559\uC6D0\uC785\uB2C8\uB2E4. \u{1F60A}",
      "\uB3D9\uD0C4\uB3C5\uD559\uC7AC\uC218\uD559\uC6D0 \uCD94\uCC9C, 2027 \uC218\uB2A5\uC120\uBC30 \uC708\uD130\uC2A4\uCFE8 8\uC8FC \uD504\uB85C\uADF8\uB7A8 \uB4F1\uB85D \uC624\uD508!",
      "\uB3D9\uD0C4\uB3C5\uD559\uC7AC\uC218\uD559\uC6D0 \uCD94\uCC9C, \uC218\uB2A5\uC120\uBC30 \uC708\uD130\uC2A4\uCFE8 \uB4F1\uB85D \uC2DC\uC791! \uC870\uAE30 \uB9C8\uAC10 \uC804 \uC0B4\uD3B4\uBCFC 8\uC8FC \uD504\uB85C\uADF8\uB7A8",
      "\uC138\uC885 \uC785\uC2DC\uBBF8\uC220\uD559\uC6D0 \uD558\uC774\uD30C\uC774\uBE0C \uBBF8\uC220\uD559\uC6D0"
    ],
    "heads": [
      "\uC608\uBE44\uACE03 \uC708\uD130\uC2A4\uCFE8 \uC218\uB2A5\uC900\uBE44\uAC00 \uAC00\uB2A5\uD55C \uD559\uC6D0 \uCD94\uCC9C\uD569\uB2C8\uB2E4.",
      "1. 26\uB144 \uC7AC\uC218\uBC18 \uC6B4\uC601 \uB178\uD558\uC6B0, \uC608\uBE44\uACE03\uC5D0\uAC8C \uC801\uC6A9\uD558\uB2E4",
      "1. \uC815\uD574\uC9C4 \uC2DC\uAC04\uD45C\uB300\uB85C \uC0DD\uD65C\uD558\uBA74 \uACF5\uBD80\uAC00 \uB420 \uC904 \uC54C\uC558\uC2B5\uB2C8\uB2E4",
      "2. \uAD6D\uC5B4\uC640 \uC218\uD559, \uACF5\uBD80\uC2DC\uAC04\uBCF4\uB2E4 \uBA3C\uC800 \uD655\uC778\uD574\uC57C \uD560 \uAE30\uCD08\uD559\uB825",
      "\uAD6D\uC5B4\uB294 \uAE00\uC744 \uC77D\uB294 \uBC29\uBC95\uBD80\uD130 \uB2E4\uC2DC \uBC30\uC6CC\uC57C \uD558\uB294 \uCE5C\uAD6C\uB4E4\uC774 \uC788\uC2B5\uB2C8\uB2E4.",
      "\uBC30\uC6B4 \uB0B4\uC6A9\uC744 \uC2A4\uC2A4\uB85C \uC124\uBA85\uD558\uACE0 \uAE30\uBCF8 \uBB38\uC81C\uC5D0 \uC801\uC6A9\uD558\uB294 \uC5F0\uC2B5",
      "\uACA8\uC6B8\uBC29\uD559, \uC218\uB2A5 \uC900\uBE44\uC758 \uBC29\uD5A5\uC744 \uC7A1\uC544\uC57C \uD560 \uB54C",
      "\uB9E4\uC8FC \uC704\uD074\uB9AC \uD14C\uC2A4\uD2B8\uC640 1:1 \uB300\uBA74 \uD559\uC2B5 \uC0C1\uB2F4",
      "\uBB34\uC5C7\uC744 \uC5B4\uB5A4 \uC21C\uC11C\uB85C \uACF5\uBD80\uD560\uC9C0 \uC815\uD558\uACE0 \uB9E4\uC77C \uC2E4\uCC9C\uD558\uB294 \uACFC\uC815",
      "\uC218\uB2A5\uC120\uBC30 2027 \uC708\uD130\uC2A4\uCFE8 8\uC8FC \uD504\uB85C\uADF8\uB7A8",
      "\uC218\uB2A5 \uB54C\uAE4C\uC9C0 \uACF5\uBD80\uB9CC \uD588\uB294\uB370 \uC9C0\uAE08 \uBBF8\uC220\uC744 \uC2DC\uC791\uD574\uB3C4 \uB420\uAE4C\uC694?",
      "\uB2A6\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4!",
      "\uC6B0\uB9AC \uC544\uC774\uAC00 \uC5B4\uB5A4 \uC0C1\uD669\uC778\uC9C0 \uD655\uC778\uD558\uACE0 \uC9C0\uAE08 \uBB34\uC5C7\uC744 \uD574\uC57C \uD558\uB294\uC9C0",
      "\uC6B0\uB9AC \uC544\uC774\uC758 \uAC00, \uB098, \uB2E4\uAD70 \uC870\uD569\uC744 \uBBF8\uB9AC \uADF8\uB824\uBCF4\uB294 \uAC83."
    ],
    "words": [
      "\uB2E4\uB978",
      "\uD559\uC2B5",
      "\uC5B4\uB5BB\uAC8C",
      "\uD559\uC0DD\uC774",
      "\uC2DC\uAC04\uC774",
      "\uAD00\uB9AC",
      "\uC0C1\uB2F4",
      "\uD559\uC0DD\uC758",
      "\uC2DC\uAC04\uC5D0",
      "\uC2DC\uAC04\uC744",
      "\uD655\uC778\uD558\uB294",
      "\uBCF4\uBA74",
      "\uB530\uB77C",
      "\uD559\uC0DD",
      "\uBD80\uC871\uD55C",
      "\uC5EC\uB7EC",
      "\uACFC\uC815\uC774",
      "\uC218\uB2A5",
      "\uC218\uC5C5",
      "\uB9DE\uB294",
      "\uBB34\uC5C7\uC744",
      "\uC2E4\uC81C\uB85C",
      "\uC0C1\uB2F4\uC744",
      "\uC790\uC2B5",
      "\uD544\uC694\uD569\uB2C8\uB2E4"
    ],
    "tags": [
      "\uC785\uC2DC\uCEE8\uC124\uD305",
      "\uB3D9\uD0C4\uB3C5\uD559\uC7AC\uC218",
      "\uB3D9\uD0C4\uAD00\uB9AC\uD615\uB3C5\uC11C\uC2E4",
      "\uB3D9\uD0C4\uC708\uD130\uC2A4\uCFE8",
      "\uB3D9\uD0C4\uB3C5\uC11C\uC2E4",
      "\uC708\uD130\uC2A4\uCFE8",
      "\uB3C5\uD559\uC7AC\uC218\uC804\uBB38",
      "\uB3C5\uD559\uC7AC\uC218",
      "\uCD08\uD638\uD654\uBA58\uD1A0\uC9C4",
      "\uCCA0\uC800\uD55C\uAD00\uB9AC",
      "\uCCA0\uC800\uD55C\uC0DD\uD65C\uAD00\uB9AC",
      "\uC218\uD5D8\uC0DD\uB8E8\uD2F4",
      "\uC7AC\uC218\uC0DD\uB8E8\uD2F4",
      "1\uB3001\uBA58\uD1A0\uB9C1",
      "\uB9DE\uCDA4\uD615\uBA58\uD1A0\uB9C1"
    ]
  },
  "fitness": {
    "q": [
      "\uD544\uB77C\uD14C\uC2A4 \uCD94\uCC9C",
      "PT \uD6C4\uAE30",
      "\uD5EC\uC2A4\uC7A5 \uCD94\uCC9C"
    ],
    "n": 18,
    "chars": 2192,
    "imgs": 24,
    "mapPct": 78,
    "qTitle": 0,
    "numTitle": 44,
    "bracket": 33,
    "titles": [
      "[\uB0B4\uB3C8\uB0B4\uC0B0] \uD654\uACE1\uB3D9\xB7\uB4F1\uCD0C\uB3D9 \uC694\uAC00\xB7\uD544\uB77C\uD14C\uC2A4 \uCD94\uCC9C\uFF5C\uC544\uC774\uC5D4\uC694\uAC00&\uD544\uB77C\uD14C\uC2A4 \uAC15\uC11C\uAD6C\uCCAD\uC810 4\uB144 \uC194\uC9C1\uD6C4\uAE30",
      "[\uB0B4\uB3C8\uB0B4\uC0B0 \uBB38\uC815 \uD544\uB77C\uD14C\uC2A4 \uCD94\uCC9C] \uB7EC\uBE14\uB9AC\uD544\uB77C\uD14C\uC2A4 3\uD68C \uC194\uC9C1 \uD6C4\uAE30! \uC6B4\uB3D9\uC120\uC218 \uCD9C\uC2E0 \uC324\uD55C\uD14C \uC18D\uADFC\uC721 \uD138\uB9B0 \uB0A0",
      "\uD544\uB77C\uD14C\uC2A4 \uC591\uB9D0 \uCD94\uCC9C | \uC544\uBB34\uAC70\uB098 \uC2E0\uC5C8\uB294\uB370\u2026 2\uB144\uC9F8 \uD1A0\uC0AD\uC2A4\uB9CC \uCC3E\uB294 \uC774\uC720",
      "[ \uD654\uC131 \uC0C8\uC194\uB3D9 \uD544\uB77C\uD14C\uC2A4 \uCD94\uCC9C ] \uD544\uB77C\uD14C\uC2A4\uCC44 \uB0B4\uB3C8\uB0B4\uC0B0 \uC194\uC9C1\uD6C4\uAE30 \u2665",
      "\uB9AC\uB124\uC544\uD544\uB77C\uD14C\uC2A4 \uC2E0\uB2F9\uB3D9 \uD544\uB77C\uD14C\uC2A4 \uB3D9\uB300\uBB38 \uD544\uB77C\uD14C\uC2A4 \uCD94\uCC9C",
      "\uD638\uD638\uD544\uB77C\uD14C\uC2A4 \uB9CC\uC218\uC810 \uCE90\uD3EC\uBA38 \uADF8\uB8F9\uB808\uC2A8 \uB9CC\uC218\uB3D9\uD544\uB77C\uD14C\uC2A4 \uCD94\uCC9C (+\uAC15\uC138\uC544 \uAC15\uC0AC\uB2D8)",
      "\uC555\uAD6C\uC815\uD5EC\uC2A4\uC7A5 PT | \uC721\uC544\uB9D8\uC758 PT 5~6\uD68C\uCC28 \uC194\uC9C1\uD6C4\uAE30",
      "\uBC29\uD559\uB3D9\uD5EC\uC2A4\uC7A5 \uB098\uB4DC\uC9D0 24\uC2DC\uAC04 \uC6B4\uC601 \uD504\uB77C\uC774\uBE57\uD55C \uC0E4\uC6CC\uC2DC\uC124 PT \uD6C4\uAE30",
      "\uC885\uB85C3\uAC00\uD5EC\uC2A4\uC7A5 36\uB144\uCC28 \uAD00\uC7A5\uB2D8 PT \uD6C4\uAE30 \uB9C8\uC2A4\uD130\uD53C\uD2B8\uB2C8\uC2A4",
      "\uACC4\uB8E1 PT \uC6D0\uC54C\uC5E0 \uC7AC\uB4F1\uB85D \uC0C1\uB2F4 \uD6C4\uAE30\uFF5C\uAC00\uACA9\xB7\uC2DC\uC124\xB7\uAD00\uB9AC \uBC29\uC2DD \uBE44\uAD50",
      "\uB300\uCE58\uB3D9 \uC7AC\uD65C pt \uD6C4\uAE30\u3163\uD5C8\uB9AC \uD611\uCC29\uC99D \uD658\uC790 \uD6A8\uACFC \uBCF8 \uADFC\uB825 \uC6B4\uB3D9 & \uCCB4\uD615 \uAD50\uC815 \uBC95",
      "[\uC2E0\uCD0C\uC5EDPT \uD5EC\uC2A4\uC7A5 \uCD94\uCC9C] '\uD1B5\uC99D \uC774\uC720\uBD80\uD130 \uC124\uBA85\uD574\uC8FC\uB294 PT' \uC7A5\uC591\uC900 \uD2B8\uB808\uC774\uB108 \uD6C4\uAE30\xB7\uAC00\uACA9"
    ],
    "openers": [
      "\uC774\uBC88 \uC8FC\uBD80\uD130 \uB0A0\uC528\uAC00 \uAE09\uACA9\uD788 \uCD94\uC6CC\uC9C0\uB354\uB77C\uACE0\uC694.",
      "\uC694\uC998 \uB0A0\uC528\uB3C4 \uC300\uC300\uD574\uC9C0\uACE0 \uBAB8\uB3C4 \uCC0C\uBFCC\uB465\uD574\uC11C",
      '" \uD544\uB77C\uD14C\uC2A4 \uC591\uB9D0 \uD1A0\uC0AD\uC2A4 2\uB144 \uC0AC\uC6A9 \uD6C4\uAE30\uFF5C\uD480\uD1A0 vs \uD558\uD504\uD1A0, \uC624\uB798 \uC2E0\uC5B4\uBCF4\uB2C8 \uB2EC\uB790\uC5B4\uC694 "',
      "\uAE50\uAE50\uD55C -25kg \uAC10\uB7C9 \uC720\uC9C0\uC5B4\uD130\uAC00 \uC815\uCC29\uD55C \uACF3",
      "\uC548\uB155\uD558\uC138\uC694, \uB7EC\uBE14\uB514\uC785\uB2C8\uB2E4 :)",
      "\uC815\uC791 \uC81C \uBAB8\uC744 \uB3CC\uBCFC \uC2DC\uAC04\uC740"
    ],
    "heads": [
      "\uC548\uB155\uD558\uC138\uC694.",
      "\uADF8\uB9AC\uB2DD\uC785\uB2C8\uB2E4.",
      "\uC774\uBC88 \uC8FC\uBD80\uD130 \uB0A0\uC528\uAC00 \uAE09\uACA9\uD788 \uCD94\uC6CC\uC9C0\uB354\uB77C\uACE0\uC694.",
      "\uB7EC\uBE14\uB9AC\uD544\uB77C\uD14C\uC2A4",
      "\u{1F4CD} \uC704\uCE58 :",
      "\u23F0 \uC601\uC5C5\uC2DC\uAC04 :",
      "\u201C\uC591\uB9D0\uC774 \uBB50 \uADF8\uB807\uAC8C \uC911\uC694\uD558\uACA0\uC5B4?\u201D",
      "\uD1A0\uC0AD\uC2A4(ToeSox)",
      "\uC704\uCE58 \uBC0F \uC815\uBCF4",
      "\uB9AC\uD3EC\uBA38\uB85C \uC9C4\uD589\uD55C \uAE30\uAD6C \uC218\uC5C5",
      "\uD0C8\uC758\uC2E4\uBD80\uD130 \uC2A4\uD29C\uB514\uC624\uAE4C\uC9C0",
      "\uB77C\uC6B4\uC9C0\uC640 \uD3B8\uC758 \uACF5\uAC04",
      "\uB9CC\uC218\uB3D9\uD544\uB77C\uD14C\uC2A4 \uCD94\uCC9C",
      "\uD638\uD638\uD544\uB77C\uD14C\uC2A4 \uB9CC\uC218\uC810"
    ],
    "words": [
      "\uC6B4\uB3D9",
      "\uC6B4\uB3D9\uC744",
      "\uAFB8\uC900\uD788",
      "\uC800\uB294",
      "\uC788\uC5B4\uC11C",
      "\uB2E4\uB978",
      "\uBAB8\uC744",
      "\uC2F6\uC740",
      "\uC218\uC5C5",
      "\uB530\uB77C",
      "\uAC19\uC544\uC694",
      "\uC54A\uACE0",
      "\uAE30\uAD6C",
      "\uC81C\uAC00",
      "\uC218\uC5C5\uC744",
      "\uC774\uC6A9\uD560",
      "\uBCF4\uB2C8",
      "\uC5C6\uC774",
      "\uD5EC\uC2A4\uC7A5",
      "\uB530\uB85C",
      "\uC704\uCE58",
      "\uAC1C\uC778",
      "\uD544\uB77C\uD14C\uC2A4",
      "\uC6B4\uB3D9\uD560",
      "\uC788\uB2E4\uB294"
    ],
    "tags": [
      "\uB9AC\uB124\uC544\uD544\uB77C\uD14C\uC2A4",
      "\uC2E0\uB2F9\uB3D9\uD544\uB77C\uD14C\uC2A4",
      "\uB3D9\uB300\uBB38\uD544\uB77C\uD14C\uC2A4",
      "\uAE30\uAD6C\uD544\uB77C\uD14C\uC2A4",
      "\uB9AC\uD3EC\uBA38\uD544\uB77C\uD14C\uC2A4",
      "\uB3D9\uB300\uBB38\uC5ED\uC0AC\uBB38\uD654\uACF5\uC6D0\uC5ED",
      "\uC744\uC9C0\uB85C\uD544\uB77C\uD14C\uC2A4",
      "\uC11C\uC774\uCD94",
      "\uBC29\uD559\uB3D9\uD5EC\uC2A4\uC7A5",
      "\uBC29\uD559\uB3D9PT",
      "\uBC29\uD559\uC5EDPT",
      "\uBC29\uD559\uC5ED\uD5EC\uC2A4",
      "\uB3C4\uBD09\uAD6C\uD5EC\uC2A4",
      "\uBC29\uD559\uB3D9\uD5EC\uC2A4",
      "\uBC29\uD559\uB3D9\uD53C\uD2F0"
    ]
  },
  "flower": {
    "q": [
      "\uAF43\uC9D1 \uCD94\uCC9C",
      "\uAF43\uB2E4\uBC1C \uC8FC\uBB38",
      "\uACF5\uBC29 \uC6D0\uB370\uC774\uD074\uB798\uC2A4"
    ],
    "n": 18,
    "chars": 1738,
    "imgs": 23,
    "mapPct": 72,
    "qTitle": 0,
    "numTitle": 39,
    "bracket": 11,
    "titles": [
      "\uB3D9\uD0C4\uAF43\uC9D1 \uCD94\uCC9C \uAF43\uC815\uC6D0 \uB3D9\uD0C4 \uC11C\uD504\uB77C\uC774\uC988 \uAF43\uB2E4\uBC1C \uCD94\uCC9C",
      "\uB3D9\uD0C4 \uAF43\uC9D1 \uCD94\uCC9C\uFF5C24\uC2DC\uAC04 \uC6B4\uC601, \uAF43\uC815\uC6D0 \uB3D9\uD0C4 \uAF43\uB2E4\uBC1C \uD6C4\uAE30",
      "\uC591\uC7AC\uAF43\uC2DC\uC7A5 \uAF43\uB2E4\uBC1C \uC120\uBB3C \uB9DB\uC9D1, \uC2EC\uD50C\uB77C\uC6CC \uAF43\uC9D1 \uCD94\uCC9C",
      "\uB3D9\uD0C4\uAF43\uC9D1 \uCD94\uCC9C 1\uB3D9\uD0C4 \uC13C\uD2B8\uB7F4\uD30C\uD06C \uCE74\uD398\uAC70\uB9AC \uB77C \uB04C\uB77C\uB974\uB5BC \uBBF8\uB2C8 \uAF43\uB2E4\uBC1C \uD6C4\uAE30",
      "\uAD11\uBA85\uC5ED\uAF43\uC9D1 \uAF43\uBE14\uB9AC \uAD11\uBA85\uC5ED\uC77C\uC9C1\uB3D9\uC810 \uACB0\uD63C\uAE30\uB150\uC77C 5\uB9CC\uC6D0\uB300 \uAF43\uB2E4\uBC1C \uD48D\uC131\uD55C \uAF43\uC9D1 \uCD94\uCC9C",
      "\uCCAD\uC8FC \uAF43\uB2E4\uBC1C \uCD94\uCC9C \uB9C8\uC824\uD50C\uB77C\uC6CC \uAF43\uC9D1 \uC2DC\uC5B4\uBA38\uB2C8 \uC120\uBB3C \uD6C4\uAE30",
      "\uC628\uB77C\uC778\uAF43\uC9D1 \uC0DD\uD654 \uAF43\uB2E4\uBC1C \uC8FC\uBB38 \uBC29\uBC95\uFF5C\uC0AC\uC6A9\uC77C\xB7\uAC00\uACA9\xB7\uBC30\uC1A1\uAE4C\uC9C0 \uD655\uC778\uD560 7\uAC00\uC9C0",
      "\uC591\uC7AC\uC5ED/\uC591\uC7AC\uCC9C 5\uB9CC\uC6D0 \uAF43\uB2E4\uBC1C \uCD94\uCC9C/ \uD2F0\uD30C\uB2C8\uD50C\uB77C\uC6CC/\uB124\uC774\uBC84\uC608\uC57D \uC8FC\uBB38 \uAC00\uB2A5(\uB0B4\uB3C8\uB0B4\uC0B0)",
      "\uAD00\uC545\uAD6C \uC11C\uC6B8\uB300\uC785\uAD6C \uAF43\uC9D1 | \uD551\uD06C \uC7A5\uBBF8 100\uC1A1\uC774 \uB300\uD615 \uAF43\uB2E4\uBC1C \uC8FC\uBB38 \uD6C4\uAE30",
      "\uC2E0\uB300\uBC29\uAF43\uC9D1 \uAF43\uCF54\uC9C0, \uAE30\uB150\uC77C \uBE14\uB8E8 \uAF43\uB2E4\uBC1C \uC8FC\uBB38 \uD6C4\uAE30, \uB124\uC774\uBC84 \uC608\uC57D \uD560\uC778 \uAFC0\uD301!",
      "\uC591\uC7AC \uAF43\uC2DC\uC7A5 \uAF43\uB2E4\uBC1C \uB9CC\uB4E4\uAE30: \uC8FC\uBB38 \uC81C\uC791 \uBC29\uBC95, \uAC00\uACA9, \uB2F9\uC77C \uD035 \uBC30\uB2EC, \uCD94\uCC9C \uC5C5\uCCB4",
      "\uAE30\uC5C5\xB7\uAD00\uACF5\uC11C \uB2E8\uCCB4 \uAF43\uB2E4\uBC1C \uC8FC\uBB38\uFF5C1\uB9CC\xB72\uB9CC\xB73\uB9CC\uC6D0\uB300 \uD589\uC0AC \uAF43\uB2E4\uBC1C \uBE44\uAD50"
    ],
    "openers": [
      "\uC624\uB298\uC740 \uC720\uC778\uACFC \uBB34\uC778 \uBAA8\uB450 \uB450 \uBC29\uC2DD\uC73C\uB85C",
      "\uC548\uB155\uD558\uC138\uC694 \uAFC0\uBBFC\uC785\uB2C8\uB2E4 :)",
      "\uC591\uC7AC\uAF43\uC9D1 \uC2EC\uD50C\uB77C\uC6CC \uC591\uC7AC\uAF43\uC2DC\uC7A5 \uAF43\uB2E4\uBC1C \uC9D1\uB4E4\uC774 \uC120\uBB3C\uC900\uBE44",
      "\uAE30\uBD84 \uC804\uD658\uC774 \uD544\uC694\uD560 \uB54C\uB098",
      "\uAD11\uBA85\uC5ED\uAF43\uC9D1 \uAF43\uBE14\uB9AC \uAD11\uBA85\uC5ED\uC77C\uC9C1\uB3D9\uC810",
      "\uC774\uBC88 \uD3EC\uC2A4\uD305\uC740 \uB0B4\uB3C8\uB0B4\uC0B0 \uCCAD\uC8FC\uAF43\uC9D1"
    ],
    "heads": [
      "\uB3D9\uD0C4\uAF43\uC9D1 \uCD94\uCC9C \uAF43\uC815\uC6D0 \uB3D9\uD0C4 \uC704\uCE58 \uC601\uC5C5\uC2DC\uAC04",
      "\uB3D9\uD0C4\uAF43\uC9D1 \uCD94\uCC9C",
      "\uAF43\uC815\uC6D0 \uB3D9\uD0C4 \uC704\uCE58 \uC601\uC5C5\uC2DC\uAC04",
      "\uB3D9\uD0C4\uAF43\uC9D1 \uCD94\uCC9C \uAF43\uC815\uC6D0 \uB3D9\uD0C4 \uB9E4\uC7A5 \uBAA8\uC2B5",
      "\uD654\uC774\uD2B8 \uADF8\uB9B0 \uC870\uD569",
      "\uAF43\uC815\uC6D0 \uB3D9\uD0C4 \uCD94\uCC9C\uB4DC\uB9BD\uB2C8\uB2E4!",
      "\uC11C\uC6B8\uC591\uC7AC\uAF43\uC2DC\uC7A5",
      "AT\uC13C\uD130, \uC591\uC7AC\uAF43\uC2DC\uC7A5",
      "#\uB77C\uB04C\uB77C\uB974\uB5BC",
      "\uB77C \uB04C\uB77C\uB974\uB5BC(La Clart\xE9)",
      "\uC77C\uC694\uC77C \uC815\uAE30\uD734\uBB34",
      "\uAD11\uBA85\uC5ED\uAF43\uC9D1 \uAF43\uBE14\uB9AC \uAD11\uBA85\uC5ED\uC77C\uC9C1\uB3D9\uC810",
      "\uACB0\uD63C\uAE30\uB150\uC77C 5\uB9CC\uC6D0\uB300 \uAF43\uB2E4\uBC1C \uD48D\uC131\uD55C \uAF43\uC9D1 \uCD94\uCC9C",
      "\uD48D\uC131\uD558\uACE0 \uD004\uB9AC\uD2F0\uB3C4 \uC88B\uC544\uC11C"
    ],
    "words": [
      "\uC788\uC5B4\uC11C",
      "\uD2B9\uBCC4\uD55C",
      "\uAF43\uB2E4\uBC1C",
      "\uC6D0\uD558\uB294",
      "\uAF43\uC774",
      "\uAF43\uB2E4\uBC1C\uC744",
      "\uC788\uC5C8\uC5B4\uC694",
      "\uC870\uAE08",
      "\uB9C8\uC74C\uC5D0",
      "\uBBF8\uB9AC",
      "\uAC00\uB2A5",
      "\uC800\uB294",
      "\uC608\uC05C",
      "\uAC19\uC544\uC694",
      "\uC5EC\uB7EC",
      "\uC2DC\uAC04",
      "\uC0DD\uAC01\uBCF4\uB2E4",
      "\uB530\uB77C",
      "\uC774\uBC88\uC5D0",
      "\uB2E4\uB978",
      "\uB9E4\uC7A5",
      "\uC900\uBE44\uB418\uC5B4",
      "\uC601\uC5C5\uC2DC\uAC04",
      "\uC120\uBB3C",
      "\uCD94\uCC9C"
    ],
    "tags": [
      "\uAF43\uB2E4\uBC1C\uCD94\uCC9C",
      "\uAE30\uB150\uC77C\uAF43\uB2E4\uBC1C",
      "\uC591\uC7AC\uAF43\uC2DC\uC7A5",
      "\uC591\uC7AC\uAF43\uC9D1",
      "\uC591\uC7AC\uAF43\uC2DC\uC7A5\uAF43\uC9D1",
      "\uC591\uC7AC\uAF43\uC2DC\uC7A5\uAF43\uB2E4\uBC1C",
      "\uC591\uC7AC\uAF43\uC2DC\uC7A5\uAF43\uBC14\uAD6C\uB2C8",
      "\uC591\uC7AC\uAF43\uBC30\uB2EC",
      "\uC591\uC7AC\uAF43\uC2DC\uC7A5\uC0DD\uD654",
      "\uC591\uC7AC\uAF43\uC2DC\uC7A5\uC140\uD504\uBD80\uCF00",
      "\uC591\uC7AC\uAF43\uC2DC\uC7A5\uC0DD\uD654\uC2DC\uAC04",
      "\uC591\uC7AC\uAF43\uC2DC\uC7A5\uAF43\uB2E4\uBC1C5\uB9CC\uC6D0",
      "\uC591\uC7AC\uAF43\uC2DC\uC7A5\uC140\uD504\uBD80\uCF00\uB9CC\uB4E4\uAE30",
      "\uC140\uD504\uBD80\uCF00\uB9CC\uB4E4\uAE30\uC900\uBE44\uBB3C",
      "\uC591\uC7AC\uC2EC\uD50C\uB77C\uC6CC"
    ]
  },
  "freelancer": {
    "q": [
      "\uAC15\uC0AC \uC12D\uC678",
      "\uAE30\uC5C5 \uAC15\uC758 \uD6C4\uAE30",
      "\uD504\uB9AC\uB79C\uC11C \uAC15\uC0AC"
    ],
    "n": 18,
    "chars": 2498,
    "imgs": 6,
    "mapPct": 22,
    "qTitle": 17,
    "numTitle": 44,
    "bracket": 22,
    "titles": [
      "\uAC15\uC0AC\uC12D\uC678, \uC720\uBA85\uD55C \uAC15\uC0AC\uBCF4\uB2E4 \uC6B0\uB9AC \uD589\uC0AC\uC5D0 \uB9DE\uB294 \uAC15\uC0AC\uB97C \uCC3E\uB294 \uBC29\uBC95",
      "\uAE00\uC4F0\uAE30 \uAC15\uC0AC \uC12D\uC678, \uAE30\uC5C5\uACFC \uAE30\uAD00\uC774 \uAD50\uC721 \uD6A8\uACFC\uB97C \uB192\uC774\uB824\uBA74 \uD655\uC778\uD574\uC57C \uD560 \uAC83\uB4E4",
      "\uAC15\uC0AC\uC12D\uC678 \uCD94\uCC9C | \uAE30\uC5C5\xB7\uACF5\uACF5\uAE30\uAD00 \uAC15\uC5F0 \uC8FC\uC81C\uBCC4 \uAC15\uC0AC \uACE0\uB974\uB294 \uBC95 (\uB9AC\uB354\uC2ED\xB7AI\xB7\uD2B8\uB80C\uB4DC\xB7\uC778\uBB38\xB7\uD790\uB9C1)",
      "AI \uAD00\uB828 \uAD50\uC721 \uAC15\uC0AC\uB97C \uC12D\uC678\uD558\uAE30 \uC804 \uD655\uC778\uD560 12\uAC00\uC9C0",
      "\uAC15\uC0AC \uC12D\uC678\uBE44\uC6A9, \uC5BC\uB9C8\uBA74 \uB420\uAE4C?\uB2F4\uB2F9\uC790\uAC00 \uAF2D \uC54C\uC544\uC57C \uD560 \uAE08\uC561 \uAE30\uC900\uACFC \uC808\uCC28",
      "\uB9C8\uCF00\uD305 \uAC15\uC0AC \uC12D\uC678, \uAE30\uC5C5\uAD50\uC721 \uB2F4\uB2F9\uC790\uB294 \uCEE4\uB9AC\uD058\uB7FC\uBD80\uD130 \uD655\uC778\uD558\uC138\uC694",
      "\uD55C\uD654\uC2DC\uC2A4\uD15C \uC11C\uB958 \uC2A4\uD399, \uC790\uAE30\uC18C\uAC1C\uC11C \uD569\uACA9\uC218\uAE30 (\uB300\uAE30\uC5C5 \uC790\uC18C\uC11C \uC791\uC131\uBC95 \uAC15\uC758 \uCD94\uCC9C \uD6C4\uAE30)",
      "\uC608\uBC30\uD558\uB294 \uAE30\uC5C5 \uC774\uB79C\uB4DC \uD3EC\uD2B8\uD3F4\uB9AC\uC624 \uAC15\uC758 2\uB144 \uCC28- \uD06C\uB9AC\uC2A4\uCC9C\uC774 \uC77C\uD130\uC640 \uC0AC\uB78C\uC744 \uB300\uD558\uB294 \uBC29\uC2DD\uC5D0 \uB300\uD558\uC5EC",
      "\uAE30\uC5C5\uAC15\uC758 \uD790\uB9C1 \uAC00\uC871\uC6CC\uD06C\uC20D\uC73C\uB85C \uBCA0\uC5B4\uBE0C\uB9AD\uD398\uC778\uD305\uC744 \uCD94\uCC9C\uD558\uB294 \uC774\uC720 | \uC2A4\uD2B8\uB808\uC2A4\uAD00\uB9AC \uC608\uC220 \uAE30\uC5C5\uAC15\uC758 \uD6C4\uAE30, \uADFC\uB85C\uBCF5\uC9C0\uACF5\uB2E8 \uCD9C\uAC15",
      "\uC911\uC18C\uBCA4\uCC98\uAE30\uC5C5\uC9C4\uD765\uACF5\uB2E8 \uBA74\uC811, NCS \uD544\uAE30 \uD569\uACA9 \uD6C4\uAE30! \uACF5\uAE30\uC5C5 \uC804\uACF5 \uC778\uAC15 \uCD94\uCC9C (\uACBD\uC601\uD559 \uAC15\uC758 \uB4F1)",
      "[\uAE30\uC5C5\uAC15\uC758] \uB124\uC624\uD50C \uC2E0\uC785\uC0AC\uC6D0 \uB300\uC0C1, \uAD6C\uC870\uD654\uB41C \uB9D0\uD558\uAE30\uB85C \uC124\uB4DD\uB825\uC744 \uD0A4\uC6B0\uB294 \uC2DC\uAC04",
      "Claude AI 8\uC2DC\uAC04 \uAE30\uC5C5 \uAC15\uC758 \uD6C4\uAE30"
    ],
    "openers": [
      "\uAE30\uC5C5 \uC6CC\uD06C\uC20D\uC774\uB098 \uACF5\uACF5\uAE30\uAD00 \uAD50\uC721, \uC784\uC9C1\uC6D0 \uD2B9\uAC15\uC744 \uC900\uBE44\uD558\uBA74\uC11C \uAC15\uC0AC\uC12D\uC678\uB97C \uC54C\uC544\uBCF4\uACE0 \uACC4\uC2E0\uAC00\uC694?",
      "\uAE30\uC5C5\uC774\uB098 \uACF5\uACF5\uAE30\uAD00\uC5D0\uC11C \uAD50\uC721 \uD504\uB85C\uADF8\uB7A8\uC744 \uC900\uBE44\uD558\uB2E4 \uBCF4\uBA74 \uC0DD\uAC01\uBCF4\uB2E4 \uB9CE\uC740 \uACE0\uBBFC\uC744 \uD558\uAC8C \uB429\uB2C8\uB2E4. \uCC38\uC5EC\uC790\uB4E4\uC5D0\uAC8C \uB3C4\uC6C0\uC774 \uB418\uB294 \uC2DC\uAC04\uC744 \uB9CC\uB4E4\uACE0",
      "\uAE30\uC5C5 \uAC15\uC5F0 \uC8FC\uC81C \uCD94\uCC9C | \uB9AC\uB354\uC2ED\xB7AI\xB7\uD2B8\uB80C\uB4DC\xB7\uC778\uBB38\xB7\uD790\uB9C1 \uBD84\uC57C\uBCC4 \uAC15\uC0AC\uC12D\uC678 \uAC00\uC774\uB4DC",
      "\uC548\uB155\uD558\uC138\uC694, \uC2A4\uB9C8\uD2B8\uC6CC\uCEE4 \uBC15\uC8FC\uC784\uC785\uB2C8\uB2E4.",
      '"\uC774\uBC88 \uD589\uC0AC \uAC15\uC0AC\uB3C4 \uB124\uAC00 \uC880 \uC54C\uC544\uBD10."',
      "\uD68C\uC0AC\uC5D0\uC11C \uB9C8\uCF00\uD305 \uAD50\uC721\uC744 \uC900\uBE44\uD560 \uB54C \uCC98\uC74C\uBD80\uD130 \uAC15\uC0AC \uC774\uB984\uC744 \uAC80\uC0C9\uD558\uB294 \uB2F4\uB2F9\uC790\uAC00 \uB9CE\uC2B5\uB2C8\uB2E4. \uC9C0\uB09C\uBC88 \uAC15\uC758 \uBC18\uC751\uC774 \uAD1C\uCC2E\uC558\uB358 \uC0AC\uB78C\uC744 \uB2E4\uC2DC "
    ],
    "heads": [
      "\u201C\uC720\uBA85\uD55C \uAC15\uC0AC\uB77C\uBA74 \uCC38\uC11D\uC790\uB4E4\uC774 \uB9CC\uC871\uD560\uAE4C\uC694?\u201D",
      "\u201C\uB9AC\uB354\uC2ED \uAC15\uC5F0\uC744 \uC694\uCCAD\uD558\uBA74 \uC5B4\uB5A4 \uB0B4\uC6A9\uC744 \uB4E4\uC744 \uC218 \uC788\uC744\uAE4C\uC694?\u201D",
      "\u201C\uC6B0\uB9AC \uD68C\uC0AC \uC9C1\uC6D0\uB4E4\uC5D0\uAC8C \uB9DE\uB294 \uAC15\uC5F0\uC778\uC9C0 \uC5B4\uB5BB\uAC8C \uD310\uB2E8\uD560\uAE4C\uC694?\u201D",
      "\uAE00\uC4F0\uAE30 \uAD50\uC721\uC774 \uD544\uC694\uD55C \uC774\uC720",
      "\uAC15\uC0AC\uB97C \uC120\uD0DD\uD558\uB294 \uAE30\uC900",
      "\uAD8C\uAE00\uC774 \uAE00\uC744 \uAC00\uB974\uCE58\uB294 \uBC29\uC2DD",
      "\uBA54\uC774\uB4DC\uC778\uD5E4\uBE10\uC5D0\uC774\uC804\uC2DC \uC774\uB2E4\uBE48 \uC9C0\uC810\uC7A5",
      "\uAC15\uC0AC\uBCF4\uB2E4 \uC8FC\uC81C\uB97C \uBA3C\uC800 \uC815\uD558\uC138\uC694",
      "1. AI\uB97C \uC544\uB294 \uAC83, \uD65C\uC6A9\uD558\uB294 \uAC83, \uAC00\uB974\uCE58\uB294 \uAC83\uC740 \uB2E4\uB985\uB2C8\uB2E4",
      "2. \uC6B0\uB9AC \uAD50\uC721\uC5D0 \uB9DE\uB294 \uC0AC\uB78C\uC778\uAC00?",
      "\u2460 \uACBD\uB825\uC774 \uAD6C\uCCB4\uC801\uC774\uACE0 \uD655\uC778 \uAC00\uB2A5\uD55C\uAC00?",
      '"\uC774\uBC88 \uD589\uC0AC \uAC15\uC0AC\uB3C4 \uB124\uAC00 \uC880 \uC54C\uC544\uBD10."',
      "\uAD50\uC721\xB7\uD589\uC0AC \uB2F4\uB2F9\uC790\uB77C\uBA74 \uD55C \uBC88\uCBE4 \uB4E4\uC5B4\uBCF4\uC168\uC744 \uB9D0\uC785\uB2C8\uB2E4.",
      "\uC2E0\uC785\uC0AC\uC6D0 \uAD50\uC721, \uC5F0\uB9D0 \uC6CC\uD06C\uC20D, \uAE30\uAD00 \uD2B9\uAC15\uAE4C\uC9C0\u2026"
    ],
    "words": [
      "\uAC15\uC758",
      "\uAC15\uC0AC",
      "\uB2E4\uB978",
      "\uC2DC\uAC04",
      "\uBAA8\uB4E0",
      "\uB530\uB77C",
      "\uC5B4\uB5BB\uAC8C",
      "\uD544\uC694\uD55C",
      "\uC5C6\uC2B5\uB2C8\uB2E4",
      "\uB300\uC0C1",
      "\uC624\uB298\uC740",
      "\uC5EC\uB7EC",
      "\uC788\uB294\uC9C0",
      "\uAE30\uC5C5",
      "\uB9DE\uB294",
      "\uC5C5\uBB34",
      "\uC2E4\uC81C\uB85C",
      "\uB54C\uBB38\uC785\uB2C8\uB2E4",
      "\uC9C4\uD589",
      "\uD655\uC778\uD574\uC57C",
      "\uAC15\uC0AC\uB97C",
      "\uAC15\uC0AC\uAC00",
      "\uAD50\uC721",
      "\uAD00\uB9AC",
      "\uC6B4\uC601"
    ],
    "tags": [
      "\uAC15\uC0AC\uC12D\uC678",
      "\uAC15\uC5F0\uC12D\uC678",
      "\uAE30\uC5C5\uAC15\uC5F0",
      "\uBA85\uC0AC\uD2B9\uAC15",
      "\uBA54\uC774\uB4DC\uC778\uD5E4\uBE10\uC5D0\uC774\uC804\uC2DC",
      "\uAE30\uC5C5\uAD50\uC721",
      "\uC2E0\uC785\uC0AC\uC6D0\uAD50\uC721",
      "\uCC3D\uC6D0\uAE30\uC5C5\uAC15\uC758",
      "\uAC15\uC0AC\uCD94\uCC9C",
      "\uAC15\uC0AC\uC12D\uC678\uCD94\uCC9C",
      "\uAE30\uC5C5\uAC15\uC5F0\uC8FC\uC81C",
      "\uBA85\uC0AC\uC12D\uC678",
      "\uB9AC\uB354\uC2ED\uAC15\uC0AC",
      "AI\uAC15\uC5F0",
      "\uD2B8\uB80C\uB4DC\uAC15\uC5F0"
    ]
  },
  "insurance": {
    "q": [
      "\uBCF4\uD5D8\uC124\uACC4\uC0AC \uCD94\uCC9C",
      "\uC2E4\uBE44\uBCF4\uD5D8 \uBE44\uAD50",
      "\uBCF4\uD5D8 \uB9AC\uBAA8\uB378\uB9C1"
    ],
    "n": 18,
    "chars": 2780,
    "imgs": 8,
    "mapPct": 0,
    "qTitle": 11,
    "numTitle": 56,
    "bracket": 0,
    "titles": [
      "\uD604\uB300\uD574\uC0C1 \uD0DC\uC544\uBCF4\uD5D8 \uACAC\uC801 \uC124\uACC4\uC0AC \uCD94\uCC9C, \uBCF4\uC7A5\uB0B4\uC6A9 \uD56D\uBAA9 \uC0AC\uC740\uD488 \uB2E4\uC774\uB809\uD2B8 \uC815\uB9AC (KB, \uBA54\uB9AC\uCE20, \uC0BC\uC131\uD654\uC7AC, DB, \uB9C8\uBBF8\uD1A1, \uC30D\uB465\uC774)",
      "\uD604\uB300\uD574\uC0C1 \uD0DC\uC544\uBCF4\uD5D8 \uAC00\uC131\uBE44 \uD50C\uB79C \uAC00\uC785 \uD6C4\uAE30\uFF5C\uBCF4\uD5D8\uB8CC\uBD80\uD130 \uC124\uACC4\uC0AC \uD61C\uD0DD\uAE4C\uC9C0",
      "\uC88B\uC740 \uBCF4\uD5D8\uC124\uACC4\uC0AC \uACE0\uB974\uB294 \uBC29\uBC95, \uC804\uAE30\uAC04 \uBD80\uB2F4\uBCF4\uB85C \uD6C4\uD68C\uD55C \uC2E4\uC81C \uD6C4\uAE30\uC640 \uD310\uBCC4\uBC95 6\uAC00\uC9C0",
      "\uD604\uB300\uD574\uC0C1 \uD0DC\uC544\uBCF4\uD5D8 \uAC00\uC785\uD6C4\uAE30! \uB0B4\uB3C8\uB0B4\uC0B0,30\uC138\uB9CC\uAE30 \uC124\uACC4\uC548 \uACF5\uC720, \uC124\uACC4\uC0AC \uCD94\uCC9C",
      "\uD604\uB300\uD574\uC0C1 \uD0DC\uC544\uBCF4\uD5D8 \uCD5C\uC885 \uC124\uACC4\uC548\uFF5C\uC124\uACC4\uC0AC 7\uBA85 \uBE44\uAD50 \uCD94\uCC9C, \uD61C\uD0DD \uD6C4\uAE30",
      "\uD604\uB300\uD574\uC0C1 \uD0DC\uC544\uBCF4\uD5D8 \uBCF4\uC7A5\uB0B4\uC6A9 \uCD94\uCC9C \uC124\uACC4\uC0AC \uC0AC\uC740\uD488 \uBE44\uAD50\uD558\uACE0 \uB0B4\uB3C8\uB0B4\uC0B0 \uAC00\uC785\uD588\uB358 \uC774\uC720!",
      "\uC2E4\uBE44\uBCF4\uD5D8\uBE44\uAD50\uC0AC\uC774\uD2B8 \uCD94\uCC9C \uAE30\uC900 \uCD1D\uC815\uB9AC\uFF5C\uBCF4\uD5D8\uB8CC \uBE44\uAD50\uBD80\uD130 \uAC00\uC785 \uC804 \uD655\uC778\uC0AC\uD56D\uAE4C\uC9C0",
      "\uC2E4\uBE44\uBCF4\uD5D8\uB8CC 20 30 40\uB300 \uC5F0\uB839\uBCC4 \uC2E4\uBE44\uBCF4\uD5D8\uBE44\uAD50\uC0AC\uC774\uD2B8 \uAE30\uC900 \uC815\uB9AC",
      "\uC2E4\uBE44\uBCF4\uD5D8\uBE44\uAD50\uC0AC\uC774\uD2B8 \uC21C\uC704 \uD65C\uC6A9\uD55C 60\uB300 \uAC00\uC785\uC870\uAC74 \uAE30\uC900 \uBE44\uAD50",
      "4\uC138\uB300 \uC2E4\uBE44\uBCF4\uD5D8 \uBE44\uAD50 \uCD94\uCC9C! \uBCF4\uD5D8\uC0AC\uBCC4 \uAC00\uACA9 \uCC28\uC774\uC640 \uCCAD\uAD6C\uD3B8\uC758 \uCD1D\uC815\uB9AC (\uC0BC\uC131\uD654\uC7AC\xB7\uD604\uB300\uD574\uC0C1\xB7DB\uC190\uBCF4\xB7KB\uC190\uBCF4\xB7\uBA54\uB9AC\uCE20)",
      "\uC2E4\uBE44\uBCF4\uD5D8 \uBE44\uAD50\uC0AC\uC774\uD2B8 \uD65C\uC6A9\uBC95 60\uB300 \uAC00\uC785\uC870\uAC74 \uC21C\uC704 \uAC1D\uAD00\uC801 \uBD84\uC11D \uC694\uB839",
      "\uC2E4\uBE44\uBCF4\uD5D8\uBE44\uAD50\uC0AC\uC774\uD2B8 \uBCF4\uD5D8\uB8CC\uAC00 \uC0AC\uB78C\uB9C8\uB2E4 \uB2E4\uB978 \uC774\uC720\uC640 \uAC31\uC2E0 \uAD6C\uC870"
    ],
    "openers": [
      "\uD604\uB300\uD574\uC0C1 \uD0DC\uC544\uBCF4\uD5D8 \uACAC\uC801 \uC124\uACC4\uC0AC \uCD94\uCC9C, \uBCF4\uC7A5\uB0B4\uC6A9 \uD56D\uBAA9 \uC0AC\uC740\uD488 \uB2E4\uC774\uB809\uD2B8 \uC815\uB9AC (KB, \uBA54\uB9AC\uCE20, \uC0BC\uC131\uD654\uC7AC, DB, \uB9C8\uBBF8\uD1A1, \uC30D\uB465\uC774)",
      "\uC548\uB155\uD558\uC138\uC694. \uB610\uAE30\uC785\uB2C8\uB2E4.",
      "\uC88B\uC740 \uBCF4\uD5D8\uC124\uACC4\uC0AC\uB294 \uD654\uB824\uD55C \uC218\uC2DD\uC5B4\uAC00 \uC544\uB2CC '\uAE30\uBCF8 \uC9C0\uD0A4\uAE30'\uC640 '\uD22C\uBA85\uC131'\uC73C\uB85C \uAD6C\uBD84\uB41C\uB2E4\uACE0 \uC0DD\uAC01\uD574\uC694.",
      "\uB4DC\uB514\uC5B4 \uD0DC\uC544\uBCF4\uD5D8\uC744 \uC878\uC5C5\uD588\uC2B5\uB2C8\uB2E4 \u3160\u3160",
      "\uD604\uB300\uD574\uC0C1 \uD0DC\uC544\uBCF4\uD5D8 \uCD5C\uC885 \uC124\uACC4\uC548",
      "\uD604\uB300\uD574\uC0C1 \uD0DC\uC544\uBCF4\uD5D8 \uBCF4\uC7A5\uB0B4\uC6A9 \uCD94\uCC9C \uC124\uACC4\uC0AC \uC0AC\uC740\uD488 \uBE44\uAD50\uD558\uACE0 \uB0B4\uB3C8\uB0B4\uC0B0 \uAC00\uC785\uD588\uB358 \uC774\uC720!"
    ],
    "heads": [
      "\uD604\uB300\uD574\uC0C1 \uD0DC\uC544\uBCF4\uD5D8\uC744 \uC54C\uC544\uBCF4\uBA74\uC11C",
      "\uC81C\uAC00 \uAC00\uC7A5 \uAD81\uAE08\uD588\uB358 \uB450 \uAC00\uC9C0\uC600\uC5B4\uC694.",
      "\uC774\uAC83\uB3C4 \uD544\uC694\uD574 \uBCF4\uC774\uACE0 \uC800\uAC83\uB3C4 \uBE7C\uAE30 \uC544\uC27D\uACE0\uC694.",
      "\uB458\uC9F8 \uBCF4\uD5D8\uC774\uB77C \uB354 \uC27D\uAC8C \uACE0\uB97C \uC904 \uC54C\uC558\uB294\uB370",
      "\uCD94\uAC00 3\uB9CC\uC6D0",
      "\uD6C4\uD68C \uC5C6\uB294 \uBCF4\uD5D8 \uC120\uD0DD\uC744 \uC704\uD55C \uC88B\uC740 \uC124\uACC4\uC0AC \uD310\uBCC4 \uAE30\uC900",
      "\uCCAB\uC9F8. \uC2EC\uC758\uBC88\uD638 \uC5C6\uB294 SNS \uC601\uC0C1\uACFC \uBE14\uB85C\uADF8? \uBB34\uC870\uAC74 \uC2A4\uD0B5\uD558\uC138\uC694",
      "\uBCF4\uD5D8\uC0AC \uC120\uC815",
      "\uBCF4\uC7A5 \uAD6C\uC131\uD558\uAE30 \uC88B\uC74C",
      "\uC81C\uC77C \uB300\uC911\uC801\uC778 \uB290\uB08C",
      "\uAC00\uC785\uC790\uAC00 \uC81C\uC77C \uB9CE\uB2E4",
      "\uD604\uB300\uD574\uC0C1 \uD0DC\uC544\uBCF4\uD5D8 \uCD5C\uC885 \uC124\uACC4\uC548 \uFF5C\uC124\uACC4\uC0AC 7\uBA85 \uBE44\uAD50 \uCD94\uCC9C, \uD61C\uD0DD \uD6C4\uAE30",
      "\u2605 \uC5EC\uB7EC \uACF3\uC5D0\uC11C \uC124\uACC4\uC548 \uBC1B\uC544\uBCF4\uAE30",
      "\uBD88\uD544\uC694\uD558\uAC70\uB098 \uC911\uBCF5\uB418\uB294 \uD2B9\uC57D\uC740 \uC904\uC774\uACE0,"
    ],
    "words": [
      "\uBCF4\uC7A5",
      "\uBCF4\uD5D8\uB8CC",
      "\uAC00\uC785",
      "\uBCF4\uD5D8\uB8CC\uAC00",
      "\uBCF4\uD5D8\uB8CC\uB97C",
      "\uB530\uB77C",
      "\uBCF4\uC7A5\uC774",
      "\uD2B9\uC57D",
      "\uC870\uAC74\uC774",
      "\uD544\uC694\uD55C",
      "\uBCF4\uD5D8\uC744",
      "\uBCF4\uD5D8",
      "\uC5EC\uB7EC",
      "\uBCF4\uC7A5\uC744",
      "\uB2EC\uB77C\uC9C8",
      "\uB2E4\uB978",
      "\uAE30\uC874",
      "\uBB34\uC870\uAC74",
      "\uC2EC\uC0AC",
      "\uC870\uAC74\uC744",
      "\uB2E4\uB97C",
      "\uD2B9\uC57D\uC744",
      "\uBCF4\uBA74",
      "\uBCF4\uD5D8\uB8CC\uB294",
      "\uC804\uC5D0"
    ],
    "tags": [
      "\uC2E4\uC190\uBCF4\uD5D8",
      "\uC2E4\uBE44\uBCF4\uD5D8",
      "\uD604\uB300\uD574\uC0C1\uD0DC\uC544\uBCF4\uD5D8",
      "\uD0DC\uC544\uBCF4\uD5D8\uC124\uACC4\uC0AC",
      "\uD0DC\uC544\uBCF4\uD5D8\uC0AC\uC740\uD488",
      "\uC2E4\uBE44\uBCF4\uD5D8\uC21C\uC704",
      "\uC2E4\uC190\uBCF4\uD5D8\uB8CC",
      "\uC2E4\uC190\uBCF4\uD5D8\uCD94\uCC9C",
      "\uBCF4\uD5D8\uBE44\uAD50",
      "\uBCF4\uD5D8\uB9AC\uBAA8\uB378\uB9C1",
      "\uBCF4\uD5D8\uB8CC\uC904\uC774\uAE30",
      "\uBCF4\uD5D8\uC810\uAC80",
      "\uD0DC\uC544\uBCF4\uD5D8\uACAC\uC801",
      "\uD0DC\uC544\uBCF4\uD5D8\uBE44\uAD50\uC0AC\uC774\uD2B8",
      "\uD0DC\uC544\uBCF4\uD5D8\uB2E4\uC774\uB809\uD2B8"
    ]
  },
  "newcar": {
    "q": [
      "\uC2E0\uCC28 \uACAC\uC801",
      "\uC790\uB3D9\uCC28 \uC601\uC5C5\uC0AC\uC6D0 \uCD94\uCC9C",
      "\uC2E0\uCC28 \uCD9C\uACE0 \uD6C4\uAE30"
    ],
    "n": 18,
    "chars": 2155,
    "imgs": 11,
    "mapPct": 22,
    "qTitle": 6,
    "numTitle": 61,
    "bracket": 17,
    "titles": [
      "\uC2E0\uCC28 \uACAC\uC801\uC11C \uBCF4\uB294 \uBC95, \uCC28\uB7C9 \uAC00\uACA9\xB7\uD560\uC778\xB7\uBD80\uB300\uBE44\uC6A9 \uBE44\uAD50\uD558\uAE30",
      "\uC2E0\uCC28 \uACAC\uC801\uC11C \uBCF4\uB294 \uBC95\uFF5C\uCC28\uB7C9\uB300\uAE08\xB7\uCDE8\uB4DD\uC138\xB7\uD0C1\uC1A1\uB8CC\uC640 \uC2E4\uC81C \uAD6C\uB9E4\uBE44\uC6A9 \uD655\uC778\uD558\uAE30",
      "\uC2E0\uCC28 \uACAC\uC801 \uBE44\uAD50 \uD50C\uB7AB\uD3FC \uCD94\uCC9C \uC2E0\uCC28 \uAD6C\uB9E4 \uC54C\uC544\uBCF4\uB2E4 \uC54C\uAC8C \uB41C \uCC28\uC640 \uC774\uC6A9 \uD6C4\uAE30 \uC2E0\uCC28 \uBE44\uAD50",
      "\uC2E0\uCC28 \uAD6C\uB9E4 \uC808\uCC28, \uAE30\uC544 \uACAC\uC801\uB0B4\uAE30\uBD80\uD130 \uCD9C\uACE0 \uD6C4\uAE4C\uC9C0 \uCE74\uB9C8\uC2A4\uD130\uAC00 \uC54C\uB824\uB4DC\uB9BD\uB2C8\uB2E4.",
      "\uC2E0\uCC28 \uC7A5\uAE30\uB80C\uD2B8\xB7\uB9AC\uC2A4 \uACAC\uC801, \uBE0C\uB79C\uB4DC\uCE74\uC5D0\uC11C \uD574\uC57C \uC720\uB9AC\uD55C \uC774\uC720 5\uAC00\uC9C0 (\uC218\uC785\uCC28 \uC601\uC5C5 14\uB144\uCC28 \uCDA9\uD300\uC7A5)",
      "\uC2E0\uCC28 \uC7A5\uAE30\uB80C\uD2B8\uCE74 \uACAC\uC801 \uBE44\uAD50 \uBE44\uC6A9\uC808\uC57D \uD6C4\uAE30! (\uBC95\uC778, \uBC88\uD638\uD310 \uC870\uAC74)",
      "\uC548\uB155\uD558\uC2ED\uB2C8\uAE4C, \uC601\uC5C5\uC0AC\uC6D0 \uCD5C\uC724\uC131\uC785\uB2C8\uB2E4.",
      "[\uACF5\uC9C0] \uD604\uB300\uC790\uB3D9\uCC28 \uC5B8\uC8FC\uB300\uB9AC\uC810 \uAE40\uBA85\uC218, \uC0C8\uB85C\uC6B4 \uB3C4\uC804\uC744 \uC2DC\uC791\uD569\uB2C8\uB2E4",
      '"\uC624\uB298 \uACC4\uC57D\uD558\uBA74 100\uB9CC\uC6D0 \uB354 \uBE7C\uC904\uAC8C" \uCC28 \uC601\uC5C5\uC0AC\uC6D0 \uC218\uBC95\uC5D0 \uC18D\uC544 \uAE09\uD558\uAC8C \uC0AC\uC778\uD558\uAE30 \uC804 \uD544\uC218 \uCCB4\uD06C\uB9AC\uC2A4\uD2B8',
      "\uBD80\uC0B0\uC5D0\uC11C \uC790\uB3D9\uCC28 \uC0B4 \uB54C \uC88B\uC740 \uB51C\uB7EC\uB294 \uC5B4\uB5BB\uAC8C \uACE0\uB97C\uAE4C? \uB974\uB178\uCF54\uB9AC\uC544 \uAC1C\uAE08\uB300\uB9AC\uC810 20\uB144\uCC28 \uC601\uC5C5\uC0AC\uC6D0\uC774 \uB9D0\uD558\uB294 \uC88B\uC740 \uC790\uB3D9\uCC28 \uB51C\uB7EC \uACE0\uB974\uB294 5\uAC00\uC9C0 \uAE30\uC900",
      "[\uC790\uB3D9\uCC28 \uC601\uC5C5 26\uB144, \uC2E0\uC815\uD55C \uD300\uC7A5\uC758 \uACE0\uAC1D\uAD00\uB9AC \uC6D0\uCE59 I \uD604\uB300\uC790\uB3D9\uCC28 \uBD80\uC0B0\uB300\uC5F0\uB300\uB9AC\uC810]",
      "\uD604\uB300\uC790\uB3D9\uCC28 \uCE74\uB9C8\uC2A4\uD130\uC758 \uC77C\uC0C1, \uC77C\uAE30. \uC798\uD558\uACE0 \uC2F6\uC5B4\uC11C \uACC4\uC18D \uC6C0\uC9C1\uC785\uB2C8\uB2E4, \uC6A9\uC778\uC5D0\uC11C \uD604\uB300\uCC28 \uC601\uC5C5\uC0AC\uC6D0 \uCC3E\uC744\uB54C \uAE40\uB3C4\uD604 \uCE74\uB9C8\uC2A4\uD130\uB97C \uCC3E\uB294 \uC774\uC720! part.2"
    ],
    "openers": [
      "\uC2E0\uCC28 \uACAC\uC801\uC11C \uBCF4\uB294 \uBC95, \uCC28\uB7C9 \uAC00\uACA9\xB7\uD560\uC778\xB7\uBD80\uB300\uBE44\uC6A9 \uBE44\uAD50\uD558\uAE30",
      "\uC2E0\uCC28 \uACAC\uC801\uC11C \uBCF4\uB294 \uBC95\uFF5C\uCC28\uB7C9\uB300\uAE08\xB7\uCDE8\uB4DD\uC138\xB7\uD0C1\uC1A1\uB8CC\uC640 \uC2E4\uC81C \uAD6C\uB9E4\uBE44\uC6A9 \uD655\uC778\uD558\uAE30",
      "\uC548\uB155\uD558\uC138\uC694 \uC9D0\uB85C\uADF8\uC785\uB2C8\uB2E4 :)",
      "\uAE30\uC544 \uACAC\uC801\uB0B4\uAE30\uBD80\uD130 \uCD9C\uACE0 \uD6C4\uAE4C\uC9C0",
      "\uC548\uB155\uD558\uC138\uC694, \uBE0C\uB79C\uB4DC\uCE74 \uCDA9\uD300\uC7A5\uC785\uB2C8\uB2E4.",
      "\uC2E0\uCC28 \uC7A5\uAE30\uB80C\uD2B8\uCE74 \uACAC\uC801 \uBE44\uAD50 \uBE44\uC6A9\uC808\uC57D \uD6C4\uAE30! (\uBC95\uC778, \uBC88\uD638\uD310 \uC870\uAC74)"
    ],
    "heads": [
      "\uC2E0\uCC28 \uACAC\uC801\uC11C \uBCF4\uB294 \uBC95, \uCC28\uB7C9 \uAC00\uACA9\xB7\uD560\uC778\xB7\uBD80\uB300\uBE44\uC6A9 \uBE44\uAD50\uD558\uAE30",
      "\uC2E0\uCC28 \uACAC\uC801\uC11C\uB294 \uD560\uC778\uC561\uBCF4\uB2E4 \uBE44\uAD50 \uC21C\uC11C\uAC00 \uC911\uC694\uD569\uB2C8\uB2E4.",
      "\uCC28\uB7C9 \uAC00\uACA9\uBCF4\uB2E4 \uBA3C\uC800, \uAC19\uC740 \uCC28\uC778\uC9C0 \uD655\uC778\uD558\uAE30",
      "\uC2E0\uCC28 \uACAC\uC801\uC11C \uBCF4\uB294 \uBC95\uFF5C\uCC28\uB7C9\uB300\uAE08\xB7\uCDE8\uB4DD\uC138\xB7\uD0C1\uC1A1\uB8CC\uC640 \uC2E4\uC81C \uAD6C\uB9E4\uBE44\uC6A9 \uD655\uC778\uD558\uAE30",
      "\uC2E0\uCC28 \uACAC\uC801\uC11C\uB294",
      "\uCC28\uB7C9\uB300\uAE08, \uB4F1\uB85D \uAD00\uB828 \uBE44\uC6A9, \uAE08\uC735\uBE44\uC6A9\uC744 \uB098\uB220 \uC77D\uC73C\uBA74 \uC774\uD574\uD558\uAE30 \uC27D\uC2B5\uB2C8\uB2E4.",
      "1. \uCC28\uB7C9\uB300\uAE08\uC740 \uAC19\uC740 \uC0AC\uC591\uC73C\uB85C \uBE44\uAD50\uD558\uC138\uC694",
      "\uCC28 \uAD6C\uB9E4\uD558\uAE30",
      "\uCC28\uC640: \uC2E0\uCC28 \uACAC\uC801 \uBE44\uAD50 \uD50C\uB7AB\uD3FC",
      "\u{1F698} \uC9C0\uC778 \uCD94\uCC9C\uC73C\uB85C \uC54C\uAC8C \uB41C \uCC28\uC640",
      "\uC2E0\uCC28 \uAD6C\uB9E4 \uC808\uCC28,",
      "\uAE30\uC544 \uACAC\uC801\uB0B4\uAE30\uBD80\uD130 \uCD9C\uACE0 \uD6C4\uAE4C\uC9C0",
      "\uCE74\uB9C8\uC2A4\uD130\uAC00 \uC54C\uB824\uB4DC\uB9BD\uB2C8\uB2E4.",
      "\uBE0C\uB79C\uB4DC\uCE74 \uCDA9\uD300\uC7A5"
    ],
    "words": [
      "\uACC4\uC57D",
      "\uC81C\uAC00",
      "\uCC28\uB7C9",
      "\uC800\uB294",
      "\uB2E4\uB978",
      "\uCD9C\uACE0",
      "\uAD6C\uB9E4",
      "\uC2E0\uCC28",
      "\uCC28\uB97C",
      "\uC635\uC158",
      "\uD544\uC694\uD55C",
      "\uC624\uB298\uC740",
      "\uCC28\uAC00",
      "\uCC28\uB7C9\uC744",
      "\uB530\uB77C",
      "\uC2E4\uC81C\uB85C",
      "\uACAC\uC801",
      "\uC790\uB3D9\uCC28",
      "\uBE44\uAD50",
      "\uD2B8\uB9BC",
      "\uBCF4\uBA74",
      "\uBBF8\uB9AC",
      "\uC54A\uACE0",
      "\uC0C1\uB2F4",
      "\uC77C\uB2E8"
    ],
    "tags": [
      "\uC2E0\uCC28\uACAC\uC801\uBE44\uAD50",
      "\uC2E0\uCC28\uAD6C\uB9E4",
      "\uD604\uB300\uBCA0\uB274",
      "\uC2E0\uCC28\uACAC\uC801\uC11C",
      "\uC2E0\uCC28\uACAC\uC801\uC11C\uBCF4\uB294\uBC95",
      "\uC790\uB3D9\uCC28\uAC00\uACA9\uBE44\uAD50",
      "\uC2E0\uCC28\uD560\uC778",
      "\uC790\uB3D9\uCC28\uAD6C\uB9E4\uBE44\uC6A9",
      "\uC790\uB3D9\uCC28\uBD80\uB300\uBE44\uC6A9",
      "\uCC28\uB7C9\uB4F1\uB85D\uBE44\uC6A9",
      "\uC790\uB3D9\uCC28\uD560\uBD80",
      "\uD560\uBD80\uAE08\uB9AC\uBE44\uAD50",
      "\uCCAB\uCC28\uAD6C\uB9E4",
      "\uCC28\uC640",
      "\uC2E0\uCC28\uBE44\uAD50"
    ]
  },
  "realty": {
    "q": [
      "\uBD80\uB3D9\uC0B0 \uCD94\uCC9C",
      "\uC544\uD30C\uD2B8 \uB9E4\uB9E4 \uD6C4\uAE30",
      "\uC6D0\uB8F8 \uC804\uC138"
    ],
    "n": 18,
    "chars": 2685,
    "imgs": 7,
    "mapPct": 11,
    "qTitle": 0,
    "numTitle": 39,
    "bracket": 6,
    "titles": [
      "\uBD80\uB3D9\uC0B0 \uC784\uC7A5 \uCD94\uCC9C \uB3D9\uB124",
      "\uBD80\uB3D9\uC0B0 \uACF5\uBD80 \uCC45 \uCD94\uCC9C - \uBD80\uB3D9\uC0B0 \uD22C\uC790\uC218\uC5C5 \uC2E4\uC804\uD3B8 \u2460",
      "\uC694\uC998 \uBD80\uB3D9\uC0B0\uC740 \uC5EC\uAE30\uAC00 \uB300\uC138\uB77C\uB294\uB370",
      "\uBD80\uB3D9\uC0B0 \uCC45 \uCD94\uCC9C - \uBD80\uB3D9\uC0B0 \uCD08\uBCF4\uC5D0\uC11C \uACE0\uC218\uB85C",
      "\uB300\uAD6C \uBD80\uB3D9\uC0B0 \uCD94\uCC9C \uAC10\uC0BC\uB3D9 \uD574\uB9C1\uD134365\uBD80\uB3D9\uC0B0, \uCCAB \uC544\uD30C\uD2B8 \uB9E4\uB9E4 \uD6C4\uAE30",
      "\uC544\uD30C\uD2B8 \uC784\uC7A5\uC744 \uC704\uD55C \uBD80\uB3D9\uC0B0 \uC571/\uC5B4\uD50C \uCD94\uCC9C (+\uD638\uAC31\uB178\uB178, \uB9AC\uCE58\uACE0, \uC544\uC2E4, \uC544\uD30C\uD2B8\uBBF8 \uB4F1)",
      "\uC544\uD30C\uD2B8 \uB9E4\uB9E4 \uD6C4\uAE30\uFF5C\uC6C3\uC9C0 \uBABB\uD560 \uC794\uAE08\uB0A0, \uB4DC\uB514\uC5B4 \uC6B0\uB9AC \uC9D1\uC774 \uC0DD\uACBC\uB2E4!",
      "\uC544\uD30C\uD2B8 \uB9E4\uB9E4 \uC794\uAE08\uC77C \uC2E4\uC81C \uD6C4\uAE30\uFF5C\uC804\uC138\uD1F4\uAC70\xB7\uBC84\uD300\uBAA9 \uC0C1\uD658\xB7\uB514\uB524\uB3CC\uB300\uCD9C \uC2E4\uD589\xB7\uCDE8\uB4DD\uC138 \uCE74\uB4DC\uB0A9\uBD80\uAE4C\uC9C0 - 30\uB300 \uBBF8\uD63C \uB3D9\uD0C4 \uC544\uD30C\uD2B8 \uB9E4\uB9E4\uAE30 \u246F",
      "[\uB0B4\uB3C8\uB0B4\uC0B0 \uB9AC\uBDF0 \uB05D\uD310\uC655] 30\uB300 \uBBF8\uD63C \uC5EC\uC790\uC758 \uC11C\uC6B8 \uC544\uD30C\uD2B8 \uB9E4\uB9E4 \uD6C4\uAE30",
      "30\uB300 \uC9C1\uC7A5\uC778 \uC544\uD30C\uD2B8 \uB9E4\uB9E4\uD6C4\uAE30\u3163\uC544\uD30C\uD2B8 \uC784\uC7A5\uC2DC \uCCB4\uD06C\uB9AC\uC2A4\uD2B8 [#3]",
      "\uCCAD\uB144&\uC2E0\uD63C\uBD80\uBD80 \uACBD\uAE30\uB0A8\uBD80 \uC544\uD30C\uD2B8 \uB9E4\uB9E4 1\uB144 \uD6C4\uAE30|\uACBD\uAE30\uB3C4 \uC218\uC6D0 \uC601\uD1B5 4~6\uC5B5\uB300 \uC544\uD30C\uD2B8",
      "\uC544\uD30C\uD2B8 \uB9E4\uB9E4 \uC794\uAE08\uC77C \uC900\uBE44 | \uB9E4\uC218\uC778 \uD544\uC694 \uC11C\uB958 \uBC0F \uC900\uBE44\uBB3C \uCCB4\uD06C\uB9AC\uC2A4\uD2B8"
    ],
    "openers": [
      "\uD604\uC7AC \uB9C8\uACE1 \uC5C5\uBB34\uC9C0\uAD6C\uC5D0\uC11C \uADFC\uBB34 \uC911\uC774\uC2DC\uC9C0\uB9CC \uD5A5\uD6C4 \uC774\uC9C1 \uAC00\uB2A5\uC131\uAE4C\uC9C0 \uC5F4\uC5B4\uB450\uACE0 \uACC4\uC2E0 \uB9CC\uD07C, '\uC8FC\uC694 \uC5C5\uBB34\uC9C0\uAD6C(\uAC15\uB0A8, \uC5EC\uC758\uB3C4, \uC2DC\uCCAD \uB4F1)\uB85C",
      "\uC548\uB155\uD558\uC138\uC694, \uBBFC\uC218\uB974\uC785\uB2C8\uB2E4.",
      "\uC694\uC998 \uBD80\uB3D9\uC0B0 \uAD00\uB828 \uAE00\uC744 \uBCF4\uB2E4 \uBCF4\uBA74 \uC740\uADFC\uD788 \uC7AC\uBBF8\uC788\uB294 \uAC8C \uC788\uB2E4.",
      "\uB298~\uD654\uBAA8\uB2DD. \uC9C0\uB09C \uC8FC \uAE08\uC694\uC77C\uC5D0\uB294 \uC0AC\uD68C \uCD08\uB144\uC0DD \uBD84\uB4E4\uC744 \uC704\uD55C \uCD94\uCC9C \uB3C4\uC11C(\uC790\uAE30\uACC4\uBC1C\xB7\uC778\uBB38\uD559\xB7\uC7AC\uD14C\uD06C\xB7\uACBD\uC601\xB7\uBD80\uB3D9\uC0B0)\uB97C \uC18C\uAC1C\uD588\uB2E4. \uC624\uB298\uC740 ",
      "\u{1F3E0} \uB300\uAD6C \uB2EC\uC11C\uAD6C \uC7A5\uAE30\uB85C 230,",
      "\uC548\uB155\uD558\uC138\uC694 \uCB4C\uB124\uBD80\uBD80 \uD6C4\uB2C8\uC5D0\uC694."
    ],
    "heads": [
      "'\uC8FC\uC694 \uC5C5\uBB34\uC9C0\uAD6C(\uAC15\uB0A8, \uC5EC\uC758\uB3C4, \uC2DC\uCCAD \uB4F1)\uB85C\uC758 \uC9C0\uD558\uCCA0 \uC811\uADFC\uC131'",
      "'\uCF8C\uC801\uD55C \uC790\uC5F0\uD658\uACBD(\uD558\uCC9C/\uACF5\uC6D0)'",
      "\uBD80\uB3D9\uC0B0 \uD22C\uC790 \uC218\uC5C5 \uC2E4\uC804\uD3B8",
      "\uBAA8\uB4E0 \uC0C1\uD669\uC744 \uC5FC\uB450\uD574\uB454 \uBD80\uB3D9\uC0B0 \uB9E4\uC218 \uC804\uB7B5",
      "\uBD80\uB3D9\uC0B0\uC758 \uC885\uB958,",
      "\uBD80\uB3D9\uC0B0 \uB9E4\uC218\uD558\uB294 \uBC29\uBC95\uB860",
      "\uC774\uBC88\uC5D0\uB294 \uD2B9\uD788 \uC2E0\uAE38, \uBB38\uB798 \uC774\uC57C\uAE30\uAC00 \uB9CE\uC558\uB2E4.",
      "\uC65C \uC2E0\uAE38\uACFC \uBB38\uB798\uAC00 \uC790\uAFB8 \uB098\uC62C\uAE4C",
      "\uBD80\uB3D9\uC0B0 \uCD94\uCC9C\uC5D0\uB294 \uD56D\uC0C1 \uC774\uD574\uAD00\uACC4\uAC00 \uC788\uB2E4",
      "\uADF8\uB798\uB3C4 \uBC18\uBCF5\uD574\uC11C \uB098\uC624\uB294 \uC9C0\uC5ED\uC740 \uBCFC \uD544\uC694\uAC00 \uC788\uB2E4",
      "\uBD80\uB3D9\uC0B0 \uCD08\uBCF4\uC6A9 \uC785\uBB38 \uB3C4\uC11C",
      "\uB098\uC758 \uCCAB \uBC88\uC9F8 \uBD80\uB3D9\uC0B0 \uAD50\uACFC\uC11C \uC1A1\uD76C\uAD6C",
      "\uB300\uD55C\uBBFC\uAD6D \uBD80\uB3D9\uC0B0 \uD22C\uC790 \uAE40\uD559\uB82C(\uBE60\uC211)",
      "2027 \uC8FC\uD0DD\uACFC \uC138\uAE08"
    ],
    "words": [
      "\uBD80\uB3D9\uC0B0",
      "\uC544\uD30C\uD2B8",
      "\uB9E4\uB9E4",
      "\uC9D1\uC744",
      "\uB530\uB77C",
      "\uC2E4\uC81C\uB85C",
      "\uACC4\uC57D",
      "\uBAA8\uB4E0",
      "\uAD00\uB828",
      "\uB300\uCD9C",
      "\uBCF4\uBA74",
      "\uC624\uB298\uC740",
      "\uD655\uC778\uD558\uB294",
      "\uBC88\uC9F8",
      "\uB0B4\uAC00",
      "\uC5EC\uB7EC",
      "\uACB0\uAD6D",
      "\uBCF4\uB2C8",
      "\uC11C\uC6B8",
      "\uC870\uAE08",
      "\uC5B4\uB5BB\uAC8C",
      "\uB9E4\uC218",
      "\uB9CE\uC740",
      "\uBC18\uB4DC\uC2DC",
      "\uC800\uB294"
    ],
    "tags": [
      "\uC544\uD30C\uD2B8\uB9E4\uB9E4\uD6C4\uAE30",
      "\uB0B4\uC9D1\uB9C8\uB828",
      "\uBD80\uB3D9\uC0B0\uB9E4\uB9E4",
      "\uBD80\uB3D9\uC0B0\uC5B4\uD50C\uCD94\uCC9C",
      "\uBD80\uB3D9\uC0B0\uC571\uCD94\uCC9C",
      "\uBD80\uB3D9\uC0B0\uC5B4\uD50C",
      "\uB9AC\uCE58\uACE0",
      "\uD638\uAC31\uB178\uB178",
      "\uC544\uD30C\uD2B8\uC784\uC7A5\uC5B4\uD50C",
      "\uC544\uC2E4",
      "\uC544\uD30C\uD2B8\uBBF8",
      "KB\uBD80\uB3D9\uC0B0",
      "\uC9C1\uBC29",
      "\uB124\uC774\uBC84\uBD80\uB3D9\uC0B0",
      "\uC544\uD30C\uD2B8\uC794\uAE08\uD6C4\uAE30"
    ]
  },
  "restaurant": {
    "q": [
      "\uB9DB\uC9D1 \uCD94\uCC9C",
      "\uD55C\uC2DD \uB9DB\uC9D1",
      "\uC555\uAD6C\uC815 \uB9DB\uC9D1"
    ],
    "n": 18,
    "chars": 2260,
    "imgs": 28,
    "mapPct": 72,
    "qTitle": 0,
    "numTitle": 22,
    "bracket": 11,
    "titles": [
      "\uC81C\uC8FC\uB3C4 \uB9DB\uC9D1 \uCD94\uCC9C \uCD1D\uC815\uB9AC\uFF5C\uACF5\uD56D \uADFC\uCC98\uBD80\uD130 \uB3D9\uBD80\xB7\uC11C\uBD80\xB7\uC11C\uADC0\uD3EC\uAE4C\uC9C0 \uC5EC\uD589 \uCF54\uC2A4\uBCC4 \uB9DB\uC9D1",
      "\uC138\uBD80 \uB9DB\uC9D1 \uCD94\uCC9C \uD604\uC9C0 \uB808\uC2A4\uD1A0\uB791\uBD80\uD130 \uAF2D \uBA39\uC5B4\uC57C \uD560 \uC720\uBA85 \uB9DB\uC9D1\uAE4C\uC9C0",
      "\uACBD\uB0A8 \uBC00\uC591 \uB9DB\uC9D1 \uCD94\uCC9C \uBCA0\uC2A4\uD2B8 10\uACF3 \uC18C\uAC1C\uD569\uB2C8\uB2E4 (\uB3FC\uC9C0\uAD6D\uBC25\xB7\uACE0\uAE43\uC9D1\xB7\uB3C8\uAC00\uC2A4\xB7\uBC00\uBA74)",
      "[\uC11C\uC6B8\uC2DC \uAC15\uC11C\uAD6C]\uB9C8\uACE1\uC5ED \uB9DB\uC9D1 \uCD94\uCC9C\uFF5C\uC6D0\uADF8\uB85C\uBE0C \uB524\uB524\uC12C \uC6E8\uC774\uD305\xB7\uCD94\uCC9C \uBA54\uB274\xB7\uAC00\uACA9 \uB0B4\uB3C8\uB0B4\uC0B0 \uD6C4\uAE30",
      "\uAC15\uC11C\uAD6C \uC1A5\uBC25 \uC2A4\uBB34 \uAC00\uC9C0 \uBC1C\uC0B0\uC5ED \uB9DB\uC9D1 \uCD94\uCC9C",
      "\uAC15\uB989 \uC5EC\uD589 \uB9DB\uC9D1 \uCD94\uCC9C \uAC15\uBB38\uD574\uBCC0 \uC21C\uB450\uBD80 \uC544\uCE68\uC2DD\uC0AC \uC624\uC158\uBDF0 \uC2DD\uB2F9",
      "\uC0C1\uB0A8\uB3D9 \uD55C\uC2DD \uB9DB\uC9D1 \uC548\uC5EC\uC0AC\uB124 \uC81C\uCCA0\uD55C\uC0C1 10\uCCA9\uD55C\uC0C1 \uC194\uC9C1\uD6C4\uAE30",
      "\uB300\uAD6C \uC218\uC131\uAD6C \uD55C\uC2DD \uB9DB\uC9D1 \uCD94\uCC9C \uAC10\uB098\uBB34\uC9D1 \uB8F8\uC2DD\uB2F9 \uAC00\uC871\uC678\uC2DD \uC7A5\uC18C \uBA54\uB274\uCD94\uCC9C",
      "\uC815\uAC08\uD55C \uBC1C\uD6A8\uBC25\uC0C1\uACFC \uAC04\uC7A5\uC81C\uC721 \uBE44\uBE54\uC308\uBC25, \uAD11\uC8FC\uC758 \uC2E0\uC120\uD55C \uD55C\uC2DD \uB9DB\uC9D1 <\uAD81\uB730>",
      "\uC5F0\uC218\uB3D9 \uD55C\uC2DD \uB9DB\uC9D1 \uCD94\uCC9C \uC5F0\uC218\uB3D9 \uBCF4\uB9AC\uBC25\uC815\uC2DD \uBCF4\uB9BF\uACE0\uAC1C \uC778\uCC9C\uC5F0\uC218\uC810",
      "\uC0C1\uB0A8\uB3D9 \uD55C\uC2DD \uB9DB\uC9D1 \uC548\uC5EC\uC0AC\uB124 \uC81C\uCCA0\uD55C\uC0C1 \uC6E8\uC774\uD305 \uC608\uC57D\uD544\uC218",
      "\uC138\uC885\uC2DC \uC870\uCE58\uC6D0 \uD55C\uC2DD \uB9DB\uC9D1'1972 \uC1A1\uC740\uC815\uBCF4\uB9AC\uBC25' \uBCF8\uC810, 18\uBC18\uCC2C \uBB34\uD55C\uB9AC\uD544 \uC870\uCE58\uC6D0 \uD604\uC9C0\uC778 \uB0B4\uB3C8\uB0B4\uC0B0 \uC194\uC9C1\uD6C4\uAE30"
    ],
    "openers": [
      "\uC81C\uC8FC\uB3C4 \uB9DB\uC9D1\uFF5C\uC81C\uC8FC\uC2DC\uBD80\uD130 \uB3D9\uBD80\xB7\uC11C\uBD80\xB7\uC11C\uADC0\uD3EC\uAE4C\uC9C0, \uACE0\uAE30\uAD6D\uC218\uC640 \uD574\uC7A5\uAD6D\uBD80\uD130 \uD604\uC9C0\uC778 \uCD94\uCC9C \uB9DB\uC9D1\uAE4C\uC9C0 \uC81C\uC8FC \uC5EC\uD589 \uCF54\uC2A4\uC5D0 \uB9DE\uCDB0 \uC815\uB9AC",
      "\uD604\uC9C0 \uB07C\uB2C8\uBD80\uD130 \uC720\uBA85 \uB9DB\uC9D1\uAE4C\uC9C0",
      "\uC548\uB155\uD558\uC138\uC694? \uC624\uB298\uC740 \uACBD\uC0C1\uB0A8\uB3C4 \uBC00\uC591\uC758 \uB300\uD45C \uBA85\uC18C \uC601\uB0A8\uB8E8\uC640 \uC704\uC591\uC9C0 \uD0D0\uBC29 \uD6C4 \uC990\uAE30\uAE30 \uC88B\uC740 Local \uD604\uC9C0\uC778 \uCD94\uCC9C \uB9DB\uC9D1 10\uACF3\uC744 \uC815\uB9AC",
      "\uC6D0\uADF8\uB85C\uBE0C \uB9C8\uACE1 \uB9DB\uC9D1 \uCD94\uCC9C",
      "\uACE0\uB97C \uAC83\uB3C4 \uC5C6\uC774 \uC549\uB294 \uB0A0\uC774 \uB9CE\uC740\uB370\uC694.",
      "\uAC15\uB989 \uC5EC\uD589 \uB9DB\uC9D1 \uCD94\uCC9C \uAC15\uBB38\uD574\uBCC0 \uC21C\uB450\uBD80 \uC544\uCE68\uC2DD\uC0AC \uC624\uC158\uBDF0 \uC2DD\uB2F9"
    ],
    "heads": [
      "1. \uC81C\uC8FC\uC2DC\uB0B4 \uB9DB\uC9D1\uFF5C\uACF5\uD56D \uADFC\uCC98",
      "\u2460 \uC62C\uB798\uAD6D\uC218\uFF5C\uC81C\uC8FC\uC5D0 \uB3C4\uCC29\uD558\uBA74 \uC0DD\uAC01\uB098\uB294 \uACE0\uAE30\uAD6D\uC218",
      "\uB300\uD45C \uBA54\uB274:",
      "\uC138\uBD80 \uB9DB\uC9D1 \uCD94\uCC9C 7\uACF3",
      "\uC624\uB298 \uAE30\uBD84\uB300\uB85C \uACE8\uB77C\uC694",
      "\uD604\uC9C0 \uB07C\uB2C8\uBD80\uD130 \uC720\uBA85 \uB9DB\uC9D1\uAE4C\uC9C0",
      "\uC624\uB298 \uAE30\uBD84\uBCC4\uB85C",
      "\uBC00\uC591 \uB300\uD45C \uB3FC\uC9C0\uAD6D\uBC25 \uB9DB\uC9D1 4\uC120",
      "\uBC00\uC591\uB3FC\uC9C0\uAD6D\uBC25",
      "(\uD130\uBBF8\uB110 \uADFC\uCC98)",
      "\uB524\uB524\uC12C \uB0B4\uB3C8\uB0B4\uC0B0 \uD6C4\uAE30",
      "\u300A\uBD09\uC8FC\uB974, \uC7A5\uC790\uD06C \uC0C1\uBEEC: \uC138\uC0C1\uC744 \uADF8\uB9B0 \uC2DC\uC120\u300B",
      "\uAC15\uB989 \uC5EC\uD589 \uB9DB\uC9D1 \uCD94\uCC9C \uAC15\uBB38\uD574\uBCC0 \uC21C\uB450\uBD80 \uC544\uCE68\uC2DD\uC0AC \uC624\uC158\uBDF0 \uC2DD\uB2F9",
      "\uC624\uC158\uBDF0 \uC2DD\uB2F9 \uACE0\uC528\uB124 \uB3D9\uD574\uB9C9\uAD6D\uC218"
    ],
    "words": [
      "\uB9DB\uC9D1",
      "\uBA54\uB274",
      "\uC2DD\uC0AC",
      "\uC990\uAE38",
      "\uB9E4\uC7A5",
      "\uB9DB\uC774",
      "\uBA39\uB294",
      "\uC788\uC5B4\uC11C",
      "\uBA39\uC744",
      "\uC8FC\uCC28",
      "\uC2DD\uC0AC\uB97C",
      "\uBA54\uB274\uB97C",
      "\uC8FC\uBB38",
      "\uBA39\uAE30",
      "\uAC00\uB2A5",
      "\uBA54\uB274\uB294",
      "\uC74C\uC2DD",
      "\uAC00\uC9C0",
      "\uB2E4\uB978",
      "\uCD94\uCC9C",
      "\uC870\uD569\uC774",
      "\uC9C4\uC9DC",
      "\uBA39\uACE0",
      "\uC5C6\uC774",
      "\uB300\uD45C"
    ],
    "tags": [
      "\uC555\uAD6C\uC815\uB370\uC774\uD2B8",
      "\uAC15\uB0A8\uB9DB\uC9D1",
      "\uC138\uC885\uB9DB\uC9D1",
      "\uC870\uCE58\uC6D0\uB9DB\uC9D1",
      "\uC1A1\uC740\uC815\uBCF4\uB9AC\uBC25",
      "\uC138\uC885\uC2DC\uC1A1\uC740\uC815\uBCF4\uB9AC\uBC25",
      "\uC870\uCE58\uC6D0\uC1A1\uC740\uC815\uBCF4\uB9AC\uBC25",
      "\uB0B4\uB3C8\uB0B4\uC0B0",
      "\uC194\uC9C1\uD6C4\uAE30",
      "\uC6E8\uC774\uD305\uB9DB\uC9D1",
      "\uC870\uCE58\uC6D0\uACE0\uB4F1\uC5B4\uAD6C\uC774",
      "\uC870\uCE58\uC6D0\uAC04\uC7A5\uAC8C\uC7A5",
      "\uC870\uCE58\uC6D0\uBCF4\uB9AC\uBC25",
      "\uC138\uC885\uC2DC\uBCF4\uB9AC\uBC25",
      "\uC138\uC885\uC2DC\uACE0\uB4F1\uC5B4\uAD6C\uC774"
    ]
  },
  "sales": {
    "q": [
      "\uB300\uCD9C \uC0C1\uB2F4 \uD6C4\uAE30",
      "\uC7AC\uBB34\uC124\uACC4 \uD6C4\uAE30",
      "\uAE08\uC735 \uC0C1\uB2F4"
    ],
    "n": 18,
    "chars": 2055,
    "imgs": 9,
    "mapPct": 28,
    "qTitle": 11,
    "numTitle": 44,
    "bracket": 39,
    "titles": [
      "[\uC8FC\uB2F4\uB300 \uB300\uCD9C 1\uD3B8] \uC0DD\uC560\uCD5C\uCD08 \uC8FC\uB2F4\uB300, \uB300\uCD9C \uC815\uBCF4 \uC5B4\uB514\uC11C \uC5BB\uC5C8\uB098? \uC9C1\uC811 \uC54C\uC544\uBCF8 \uC2A4\uB808\uB4DC\xB7\uB124\uC774\uBC84 \uCE74\uD398 \uB300\uCD9C\uC0C1\uB2F4\uC0AC \uD6C4\uAE30",
      "[\uACF5\uC9C0] \uC9C1\uC7A5\uC778 \uC2E0\uC6A9\uB300\uCD9C(\uB9C8\uC774\uB108\uC2A4\uD1B5\uC7A5) \uAE08\uB9AC \uBE44\uAD50 \uCD1D\uC815\uB9AC\uFF5C\uC6B0\uB9AC\xB7\uAD6D\uBBFC\xB7\uD558\uB098\xB7\uC2E0\uD55C 4\uACF3 \uC9C1\uC811 \uB2E4\uB140\uC628 \uD6C4\uAE30 (2026.10 \uAE30\uC900)",
      "\uC2E0\uD63C\uBD80\uBD80 \uB0B4\uC9D1\uB9C8\uB828\uFF5C\uC8FC\uD0DD\uB2F4\uBCF4\uB300\uCD9C \uCC98\uC74C\uC774\uB77C\uBA74? \uC2E0\uD55C\uC740\uD589 \uB300\uCD9C \uC2E0\uCCAD\uBD80\uD130 \uC790\uC11C\uAE4C\uC9C0 \uC2E4\uC81C \uD6C4\uAE30",
      "[\uB0B4\uC9D1\uB9C8\uB828] \uB514\uB524\uB3CC \uB300\uCD9C - \uB9CC 30\uC138 \uC774\uC0C1 \uBBF8\uD63C \uBD80\uC591\uAC00\uC871 \uC2E0\uD55C\uC740\uD589 \uC0AC\uC804 \uC0C1\uB2F4 \uD6C4\uAE30 (\uD544\uC694 \uC11C\uB958)",
      "20\uB300 \uC790\uCDE8\uC0DD\uC758 LH \uC784\uB300\uC8FC\uD0DD \uBC84\uD300\uBAA9\uB300\uCD9C \uD6C4\uAE30 1\uD3B8\uFF5C\uC740\uD589 \uB300\uCD9C \uC0C1\uB2F4, \uC8FC\uD0DD\uB3C4\uC2DC\uAE30\uAE08 \uC0AC\uC804\uC2EC\uC0AC",
      "\uC2E0\uC0DD\uC544 \uD2B9\uB840\uB300\uCD9C \uC2E0\uCCAD\uBD80\uD130 \uC2E4\uD589\uAE4C\uC9C0\uFF5C\uC790\uC0B0\uC2EC\uC0AC\xB7\uC740\uD589\uC2EC\uC0AC \uD0C0\uC784\uB77C\uC778 \uD6C4\uAE30",
      "20\uB300 \uC7AC\uBB34\uC124\uACC4\uC0C1\uB2F4 \uBC38\uB958\uB9C8\uD06C \uC591\uCC9C\uC9C0\uC810 \uC774\uC6A9 \uD6C4\uAE30",
      "[\uC778\uCC9C \uB0A8\uB3D9] \uBC38\uB958\uB9C8\uD06C \uC778\uCC9C\uC9C0\uC810\uC5D0\uC11C \uC7AC\uD14C\uD06C\uB97C \uC704\uD55C \uC7AC\uBB34\uC124\uACC4 \uBC1B\uC544\uBCF8 \uD6C4\uAE30 \u{1F4B0}",
      "\uC11C\uBA74 \uBC38\uB958\uB9C8\uD06C \uC7AC\uBB34\uC0C1\uB2F4 \uD6C4\uAE30\uFF5C\uCD08\uBCF4 \uC790\uC601\uC5C5\uC790\uC758 \uC7AC\uBB34\uC124\uACC4 \uD6C4\uAE30!",
      "[\uBC38\uB958\uB9C8\uD06C \uC11C\uBA74\uC810] \uC6D4\uAE09\uAD00\uB9AC \uC7AC\uBB34 \uC124\uACC4 \uCEE8\uC124\uD305 \uC194\uC9C1\uD6C4\uAE30~!!!",
      "\uAD7F\uB9AC\uCE58 \uC7AC\uBB34\uC0C1\uB2F4\uD6C4\uAE30, \uC7AC\uBB34\uC124\uACC4 \uBC0F \uC808\uC138 \uC0C1\uB2F4",
      "[\uC7AC\uBB34\uCEE8\uC124\uD305] \uC2E0\uD63C \uBD80\uBD80\uAC00 \uC7AC\uBB34\uC124\uACC4 \uC0C1\uB2F4 \uBC1B\uC544\uBCF8 \uC194\uC9C1 \uD6C4\uAE30(feat. \uD5C8\uB09C\uC0C8 \uD300\uC7A5\uB2D8)"
    ],
    "openers": [
      "1. \uC2A4\uB808\uB4DC\uC640 \uB124\uC774\uBC84 \uCE74\uD398\uC5D0\uC11C",
      "\uC6D4\uAE09\uC7C1\uC774 \uD0C8\uCD9C\uC744 \uAFC8\uAFB8\uB294 \uC9C0\uC9C0\uC785\uB2C8\uB2E4 :)",
      "\u{1F4A1}\uC774\uBC88\uC5D0 \uAC00\uC838\uC628 \uD3EC\uC2A4\uD305\uC740 \uC8FC\uD0DD\uB2F4\uBCF4\uB300\uCD9C \uD6C4\uAE30\uC785\uB2C8\uB450",
      "[\uB514\uB524\uB3CC \uB300\uCD9C \uC2E0\uD55C\uC740\uD589 \uC0AC\uC804 \uC0C1\uB2F4 \uD6C4\uAE30]",
      "\uC804 \uAE00\uC5D0 \uC774\uC5B4\uC11C \uC784\uB300\uC8FC\uD0DD \uBC84\uD300\uBAA9\uB300\uCD9C \uC900\uBE44 \uACFC\uC815\uC744 \uB9D0\uC500\uB4DC\uB9AC\uB824 \uD574\uC694!",
      "\uC624\uB298\uC740 \uC81C\uAC00 \uC2E0\uC0DD\uC544 \uD2B9\uB840\uB300\uCD9C\uC744 \uC2E0\uCCAD\uD558\uACE0 \uC2E4\uC81C\uB85C \uB300\uCD9C\uAE08\uC744 \uBC1B\uAE30\uAE4C\uC9C0 \uC5B4\uB5A4 \uACFC\uC815\uC744 \uAC70\uCCE4\uB294\uC9C0 \uC815\uB9AC\uD574 \uBCF4\uB824\uACE0 \uD574\uC694"
    ],
    "heads": [
      "\uB300\uCD9C \uC815\uBCF4\uB97C \uC5B4\uB514\uC11C \uC5B4\uB5BB\uAC8C \uC5BB\uC5C8\uB294\uC9C0",
      "\uCD5C\uC885\uC801\uC73C\uB85C \uC5B4\uB5A4 \uC740\uD589\uC744 \uC120\uD0DD\uD588\uB294\uC9C0",
      "\uB300\uCD9C \uC815\uBCF4\uB97C \uC5BB\uB294 \uAC83",
      "\uC2E0\uC6A9\uB300\uCD9C(\uB9C8\uC774\uB108\uC2A4\uD1B5\uC7A5)",
      "(= \uB300\uCD9C\uC774 \uC548\uB098\uC62C\uC218\uB3C4 \uC788\uC74C)",
      "\u{1F4CC} \uC740\uD589\uBCC4 \uC0C1\uB2F4 \uACB0\uACFC \uD55C\uB208\uC5D0 \uBCF4\uAE30",
      "\u2714 \uC6B0\uB9AC\uC740\uD589",
      "\u{1F4DE} \u2460 \uBD80\uB3D9\uC0B0\uC5D0\uC11C \uB300\uCD9C \uC0C1\uB2F4\uC0AC\uB97C \uC18C\uAC1C",
      "\u{1F4B0} \u2461 \uC8FC\uD0DD\uB2F4\uBCF4\uB300\uCD9C \uC804 \uAF2D \uBE44\uAD50\uD574 \uBD10\uC57C\uD558\uB294 \uAC83\uB4E4",
      "\u{1F4C4} \u2462 \uD1A0\uC9C0\uAC70\uB798\uD5C8\uAC00 \uC2B9\uC778",
      "\u{1F3E6} \u2463 \uB300\uCD9C \uC2E0\uCCAD\uD560 \uC740\uD589 \uC120\uD0DD",
      "[\uB514\uB524\uB3CC \uB300\uCD9C \uC2E0\uD55C\uC740\uD589 \uC0AC\uC804 \uC0C1\uB2F4 \uD6C4\uAE30]",
      "\uC2E0\uD55C\uC740\uD589\uC73C\uB85C \uC0C1\uB2F4",
      "\uD301\uC744 \uB4DC\uB9AC\uC790\uBA74 \uC8FC\uAC70\uB798 \uC740\uD589\uC73C\uB85C \uBC29\uBB38"
    ],
    "words": [
      "\uC0C1\uB2F4",
      "\uC0C1\uB2F4\uC740",
      "\uB300\uCD9C",
      "\uC0C1\uB2F4\uC744",
      "\uBC1B\uC744",
      "\uB530\uB77C",
      "\uB2E4\uB978",
      "\uBBF8\uB9AC",
      "\uD544\uC694\uD55C",
      "\uC5EC\uB7EC",
      "\uC800\uB294",
      "\uC804\uC5D0",
      "\uC9C0\uCD9C",
      "\uB4F1\uC744",
      "\uC810\uC774",
      "\uAE08\uB9AC",
      "\uC548\uB0B4",
      "\uC788\uB2E4\uACE0",
      "\uC788\uB294\uC9C0",
      "\uC740\uD589",
      "\uC2E0\uCCAD",
      "\uD55C\uB3C4\uAC00",
      "\uC5B4\uB5BB\uAC8C",
      "\uC0C1\uD669\uC5D0",
      "\uC0DD\uAC01\uBCF4\uB2E4"
    ],
    "tags": [
      "\uC7AC\uBB34\uC124\uACC4",
      "\uC7AC\uBB34\uCEE8\uC124\uD305",
      "\uC790\uC0B0\uAD00\uB9AC",
      "\uC7AC\uD14C\uD06C",
      "\uD3EC\uD2B8\uD3F4\uB9AC\uC624",
      "\uC6D4\uAE09\uAD00\uB9AC",
      "\uAE09\uC5EC\uAD00\uB9AC",
      "\uBAA9\uB3C8\uB9CC\uB4E4\uAE30",
      "\uC740\uD1F4\uC124\uACC4",
      "\uC9C0\uCD9C\uAD00\uB9AC",
      "\uC7AC\uBB34\uC0C1\uB2F4",
      "\uC8FC\uB2F4\uB300",
      "\uC8FC\uD0DD\uB2F4\uBCF4\uB300\uCD9C",
      "\uCF00\uC774\uBC45\uD06C\uC8FC\uB2F4\uB300",
      "\uCF00\uC774\uBC45\uD06C\uC8FC\uD0DD\uB2F4\uBCF4\uB300\uCD9C"
    ]
  },
  "stay": {
    "q": [
      "\uD39C\uC158 \uCD94\uCC9C",
      "\uB3C5\uCC44 \uD39C\uC158",
      "\uAC00\uC871 \uD39C\uC158"
    ],
    "n": 18,
    "chars": 2109,
    "imgs": 36,
    "mapPct": 89,
    "qTitle": 0,
    "numTitle": 11,
    "bracket": 17,
    "titles": [
      "\uAC00\uD3C9 \uD39C\uC158 \uCD94\uCC9C \uC628\uC218 \uC218\uC601\uC7A5 \uB808\uC774\uD0A4\uD478\uC774\uC2A4\uD1A0 \uAC00\uD3C9 \uAC10\uC131\uC219\uC18C",
      "\uB300\uBD80\uB3C4 \uB3C5\uCC44 \uD480\uBE4C\uB77C \uD39C\uC158 \uCD94\uCC9C \uC624\uC158\uBDF0 \uC628\uC218\uC218\uC601\uC7A5 \uB09A\uC2DC\uAC00\uB2A5\uD39C\uC158",
      "\uB300\uBD80\uB3C4 \uC2E0\uCD95 \uB2E8\uCCB4 \uAC00\uC871\uD39C\uC158 \uCD94\uCC9C \uB300\uD615\uD480\uBE4C\uB77C \uC544\uCE68\uD587\uC0B4 30\uBA85 \uD6C4\uAE30",
      "[\uB0B4\uB3C8\uB0B4\uC0B0] \uC544\uC774\uB4E4\uC774\uB791 \uB300\uAD6C\uADFC\uAD50 \uB300\uAC00\uC871\uC5EC\uD589\uC73C\uB85C \uC644\uBCBD\uD588\uB358 \uC2E0\uCD95\uB3C5\uCC44 \uC601\uCC9C\uD39C\uC158\uCD94\uCC9C ! <\uC601\uCC9C\uC774\uD750\uB974\uB294\uC9D1> \uC194\uC9C1 \uD6C4\uAE30",
      "\uACBD\uAE30\uB3C4 \uD39C\uC158 \uB9AC\uBC84\uBDF0 \uAC00\uD3C9 \uD39C\uC158 \uCD94\uCC9C \uAC10\uC131\uC219\uC18C|",
      "\uAC00\uD3C9\uD39C\uC158 \uCD94\uCC9C \uB808\uC774\uD0A4\uD478\uC774\uC2A4\uD1A0 \uD0A4\uC988 \uD480\uBE4C\uB77C \uB2E8\uCCB4 \uC219\uC18C",
      "\uC81C\uC8FC\uB3C4 \uB3C5\uCC44\uD39C\uC158 \uB2E8\uCCB4 \uAC00\uC871 \uD39C\uC158 \uBC292\uAC1C \uC219\uC18C",
      "\uAC15\uC6D0\uB3C4 \uD3C9\uCC3D \uB3C5\uCC44\uD39C\uC158 \uB300\uAD00\uB839 \uC591\uB5BC\uB9C8\uC744 \uD39C\uC158 \uD6C4\uAE30",
      "\uAC00\uD3C9 \uB300\uAC00\uC871 \uC219\uC18C \uB3C5\uCC44 \uD55C\uC625 \uD39C\uC158 \uC120\uD604\uC7AC \uC544\uAE30\uB791 \uC5EC\uD589",
      "[\uAC15\uC6D0\uC591\uC591\uAD70] \uC2A4\uD14C\uC774\uD574\uC5F0\uFF5C\uC0DD\uC77C \uAE30\uB150\uC73C\uB85C \uB2E4\uB140\uC628 \uC591\uC591 \uAC10\uC131 \uB3C5\uCC44\uD39C\uC158 \uB0B4\uB3C8\uB0B4\uC0B0",
      "\uC6D0\uC8FC \uB3C5\uCC44\uD39C\uC158 \uD558\uB8E8\uC2A4\uD14C\uC774 \uB2E8\uCCB4 \uC219\uC18C \uC5D0\uC5B4\uBE44\uC564\uBE44 \uB0B4\uB3C8\uB0B4\uC0B0(\uBC14\uBCA0\uD050, \uD540\uB780\uB4DC\uC2DD \uC0AC\uC6B0\uB098 )",
      "\uC591\uC591 \uC219\uC18C \uB3C5\uCC44 \uD39C\uC158 \uC124\uC545\uC0B0 \uC219\uC18C \uC591\uC591 \uD39C\uC158 \uC624\uC0C9\uC5F0\uAC00"
    ],
    "openers": [
      "\uAC00\uD3C9 \uD39C\uC158 \uCD94\uCC9C \uC628\uC218 \uC218\uC601\uC7A5",
      "\uB300\uBD80\uB3C4 \uD480\uBE4C\uB77C \uB2E8\uCCB4 \uC219\uC18C \uCD94\uCC9C",
      "30\uBA85 \uC218\uC6A9 \uB300\uD615 \uC2E0\uCD95 \uD39C\uC158",
      "[\uB0B4\uB3C8\uB0B4\uC0B0] \uC544\uC774\uB4E4\uC774\uB791 \uB300\uAD6C\uADFC\uAD50 \uB300\uAC00\uC871\uC5EC\uD589\uC73C\uB85C \uC644\uBCBD\uD588\uB358 \uC2E0\uCD95\uB3C5\uCC44 \uC601\uCC9C\uD39C\uC158\uCD94\uCC9C ! <\uC601\uCC9C\uC774\uD750\uB974\uB294\uC9D1> \uC194\uC9C1 \uD6C4\uAE30",
      "\uACBD\uAE30\uB3C4 \uD39C\uC158 \uB9AC\uBC84\uBDF0 \uAC10\uC131 \uAC00\uD3C9 \uD3B8\uC158 \uCD94\uCC9C",
      "\uAC00\uD3C9\uD39C\uC158 \uCD94\uCC9C \uB808\uC774\uD0A4\uD478\uC774\uC2A4\uD1A0"
    ],
    "heads": [
      "\uAC00\uD3C9 \uD39C\uC158 \uCD94\uCC9C \uC628\uC218 \uC218\uC601\uC7A5 \uB808\uC774\uD0A4\uD478\uC774\uC2A4\uD1A0 \uAC00\uD3C9 \uAC10\uC131 \uC219\uC18C",
      "1. \uAC00\uD3C9\uD39C\uC158 \uB300\uD615 \uC628\uC218 \uC218\uC601\uC7A5",
      "2. \uB300\uD615 \uB180\uC774 \uCE74\uD398",
      "3. \uAC1D\uC2E4 \uCEE8\uB514\uC158",
      "\uB300\uBD80\uB3C4 \uD480\uBE4C\uB77C \uB2E8\uCCB4 \uC219\uC18C \uCD94\uCC9C",
      "\uB300\uBD80\uB3C4 \uC2E0\uCD95",
      "\uB2E8\uCCB4 \uAC00\uC871\uD39C\uC158",
      "\uC601\uCC9C\uC774\uD750\uB974\uB294\uC9D1",
      "1\uCE35 (\uAC70\uC2E4, \uC120\uB8F8)",
      "2\uCE35 (\uB180\uC774\uBC29, \uCE68\uC2E4, \uC695\uC2E4)",
      "\uACBD\uAE30\uB3C4 \uD39C\uC158 \uB9AC\uBC84\uBDF0 \uAC10\uC131 \uAC00\uD3C9 \uD3B8\uC158 \uCD94\uCC9C",
      "01. \uC2A4\uD14C\uC774 \uAC00\uB78C\uC2AC\uAE30 \uAE30\uBCF8\uC815\uBCF4",
      "02. \uAC00\uD3C9\uC219\uC18C \uCD94\uCC9C \uC2AC\uAE30 302\uD638",
      "03. \uAC00\uD3C9 \uD39C\uC158 \uAC00\uB78C 202\uD638"
    ],
    "words": [
      "\uC990\uAE38",
      "\uC219\uC18C",
      "\uC788\uC5B4\uC11C",
      "\uD39C\uC158",
      "\uAC19\uC774",
      "\uC5C6\uC774",
      "\uC8FC\uBC29",
      "\uC5EC\uC720\uB86D\uAC8C",
      "\uD654\uC7A5\uC2E4",
      "\uC788\uC5C8\uC5B4\uC694",
      "\uC788\uC73C\uB2C8",
      "\uC2F6\uC740",
      "\uAC00\uC871",
      "\uB113\uC740",
      "\uCD94\uCC9C",
      "\uAC70\uC2E4",
      "\uC2E4\uB0B4",
      "\uC5EC\uB7EC",
      "\uC218\uC601\uC7A5",
      "\uC219\uC18C\uB97C",
      "\uC2DC\uAC04\uC744",
      "\uACF5\uAC04\uC774",
      "\uBA85\uC774",
      "\uC900\uBE44\uB418\uC5B4",
      "\uD654\uC7A5\uC2E4\uC774"
    ],
    "tags": [
      "\uAC00\uD3C9\uC219\uC18C",
      "\uAC00\uD3C9\uD480\uBE4C\uB77C",
      "\uAC00\uD3C9\uD39C\uC158",
      "\uAC00\uD3C9\uD39C\uC158\uCD94\uCC9C",
      "\uAC00\uD3C9\uC219\uC18C\uCD94\uCC9C",
      "\uAC00\uD3C9\uC218\uC601\uC7A5\uD480\uBE4C\uB77C",
      "\uC601\uCC9C\uD39C\uC158",
      "\uACBD\uBD81\uC601\uCC9C\uD39C\uC158",
      "\uAC00\uC871\uB2E8\uCCB4\uD39C\uC158",
      "\uACBD\uBD81\uC601\uCC9C\uC219\uC18C",
      "\uB300\uAD6C\uADFC\uAD50\uC219\uC18C",
      "\uB300\uAD6C\uADFC\uAD50\uB3C5\uCC44",
      "\uC601\uCC9C\uB3C5\uCC44\uD39C\uC158",
      "\uC601\uCC9C\uD0A4\uC988\uD39C\uC158",
      "\uC601\uCC9C\uAC00\uC871\uD39C\uC158"
    ]
  },
  "toefl": {
    "q": [
      "\uB300\uCE58\uB3D9 \uD1A0\uD50C\uD559\uC6D0",
      "\uD1A0\uD50C\uD559\uC6D0 \uCD94\uCC9C",
      "\uD1A0\uD50C 100\uC810"
    ],
    "n": 21,
    "chars": 2216,
    "imgs": 11,
    "mapPct": 33,
    "qTitle": 33,
    "numTitle": 67,
    "bracket": 19,
    "titles": [
      "\uB300\uCE58\uB3D9\uD1A0\uD50C\uD559\uC6D0 \uC54C\uC544\uBCF4\uAE30 \uC804\uC5D0, \uD1A0\uD50C\uC2A4\uD53C\uD0B9 \uC810\uC218 \uC548 \uC624\uB974\uB294 \uC774\uC720 4\uAC00\uC9C0",
      "[\uACF5\uC9C0] 2026 \uAC1C\uD3B8 \uD1A0\uD50C iBT \uD575\uC2EC \uC815\uB9AC! \uB300\uCE58\uB3D9 \uD1A0\uD50C\uD559\uC6D0 \uC6D0\uC7A5\uC774 \uC54C\uB824\uC8FC\uB294 \uC77C\uBCF8 \uC720\uD559 \uC900\uBE44\uBC95",
      "[\uB300\uCE58\uB3D9 \uD1A0\uD50C\uD559\uC6D0 \uCD94\uCC9C] AI Q&A: \uC911\uC800\uB4DD\uC810 \uD6C4\uAE30 \uB2E4\uC218 \uD1A0\uD50C\uD559\uC6D0 vs 100\uC810 \uC774\uC0C1 \uACE0\uB4DD\uC810 \uD6C4\uAE30 \uB2E4\uC218 \uD1A0\uD50C\uD559\uC6D0 - \uD559\uC6D0 \uBC0F \uAC15\uC0AC\uC9C4 \uC5ED\uB7C9\uC758 \u2018\uADFC\uBCF8\uC801 \uCC28\uC774\u2019",
      "\uB300\uCE58\uB3D9 \uD574\uBE5B\uB098\uC778\xB7\uC774\uB9E5\uC2A4\xB7ILE \uB808\uBCA8\uD14C\uC2A4\uD2B8(\uB808\uD14C) \uC9D1\uC911 \uB300\uBE44 \uC218\uC5C5",
      "\uAC15\uB0A8\uAD6C \uAD6D\uC81C\uD559\uAD50 \uD1A0\uD50C \uD559\uC6D0 \xB7 \uC544\uC774\uC5D8\uCE20 \uC601\uC5B4\uB77C\uC774\uD305 \uC778\uD130\uBDF0 \uACFC\uC678",
      "[\uAC15\uB0A8 \uB300\uCE58\uB3D9 \uD1A0\uD50C\uD559\uC6D0 \uCD94\uCC9C, YBM \uC870\uC0C1\uD604\uD1A0\uD50C] \uB274\uD1A0\uD50C \uACF5\uBD80\uBC95, \uB9AC\uB529, \uB9AC\uC2A4\uB2DD, \uC2A4\uD53C\uD0B9, \uB77C\uC774\uD305 Multistage Adaptive Test \uB2E8\uACC4\uBCC4 \uC801\uC751\uD615 \uD14C\uC2A4\uD2B8",
      "6\uAC1C\uC6D4 \uC548\uC73C\uB85C \uBAA9\uD45C \uC810\uC218 \uB9CC\uB4E4\uACE0 \uC2F6\uB2E4\uBA74? \uC9C0\uD53C\uC5D0\uC774\uC601\uC5B4\uD559\uC6D0 \uB300\uCE58 \uD1A0\uD50C \uD2B9\uAC15 \uC548\uB0B4",
      "\uD1A0\uD50C\uC778\uAC15\uB9CC\uC73C\uB85C \uBD80\uC871\uD560 \uB54C, \uD1A0\uD50C\uD559\uC6D0\uCD94\uCC9C \uAE30\uC900\uC744 \uC54C\uB824\uB4DC\uB824\uC694",
      "\uD1A0\uD50C\uD559\uC6D0 \uCD94\uCC9C, \uB2E8\uAE30\uAC04 \uACE0\uB4DD\uC810\uBCF4\uB2E4 \uBA3C\uC800 \uD655\uC778\uD574\uC57C \uD560 \uAC83\uC740?",
      "\uD1A0\uD50C \uD559\uC6D0 \uD55C \uB2EC \uACF5\uBD80\uB85C \uCDA9\uBD84\uD560\uAE4C? 1\uAC1C\uC6D4 \uC644\uC131\uBC18 \uC2E4\uC81C \uC218\uAC15\uD6C4\uAE30",
      "[\uD1A0\uD50C\uD559\uC6D0 \uC218\uC6D0/\uC548\uC0B0/\uD3C9\uD0DD \uCD94\uCC9C] AI \uC9C8\uBB38\xB7\uB2F5: '\uC9C4\uC9DC \uD1A0\uD50C\uD559\uC6D0'\uC774\uB77C\uB294 \uB9D0\uC774 \uD568\uCD95\uD55C \uB73B\xB7\uC758\uBBF8",
      "\uB178\uBCA0\uC774\uC2A4 \uB9DE\uCDA4 \uD1A0\uD50C\uD559\uC6D0\uCD94\uCC9C! 5.0 \uB2EC\uC131 \uACF5\uBD80 \uD6C4\uAE30 & \uAFC0\uD301 \uC815\uB9AC"
    ],
    "openers": [
      "\uB300\uCE58\uB3D9\uD1A0\uD50C\uD559\uC6D0\uC744 \uACE0\uB974\uAE30 \uC804\uC5D0 \uD1A0\uD50C\uC2A4\uD53C\uD0B9 \uC810\uC218\uAC00 \uC548 \uC624\uB974\uB294 \uC774\uC720 \uB124 \uAC00\uC9C0\uB97C \uBA3C\uC800 \uD655\uC778\uD558\uC138\uC694.",
      "\uB300\uCE58\uB3D9 \uD1A0\uD50C\uD559\uC6D0 GPA\uC5D0\uC11C \uC0AC\uC6A9\uD558\uB294 \uD1A0\uD50C \uAD50\uC7AC",
      "\u300C\uAC1C\uC815 \uB274\uD1A0\uD50C(\uC2E0\uD1A0\uD50C) / \uAE30\uCD08\uD1A0\uC775 / \uC911\uACE0\uB4F1\uD559\uAD50 \uB0B4\uC2E0\uC601\uC5B4\xB7\uC218\uB2A5\uC601\uC5B4 / SAT \uAE30\uCD08 & \uC2E4\uC804 / \uC544\uC774\uC5D8\uCE20 / \uB4C0\uC624\uB9C1\uACE0 \uD2B9\uAC15\u300D ",
      "\uD0C4\uD0C4\uD55C \uC601\uC5B4 \uC2E4\uB825\uC744 \uBC14\uD0D5\uC73C\uB85C \uAE4A\uC774 \uC788\uB294 \uC774\uD574\uC640 \uD45C\uD604 \uB2A5\uB825\uC744 \uAE30\uB974\uB294 \uC2EC\uD654 \uC601\uC5B4 \uC218\uC5C5",
      "\uAC15\uB0A8\uAD6C \uAD6D\uC81C\uD559\uAD50 \uD1A0\uD50C \uD559\uC6D0 \xB7 \uC544\uC774\uC5D8\uCE20 \uC601\uC5B4\uB77C\uC774\uD305 \uC778\uD130\uBDF0 \uACFC\uC678",
      "[\uAC15\uB0A8 \uB300\uCE58\uB3D9 \uD1A0\uD50C\uD559\uC6D0 \uCD94\uCC9C, YBM \uC870\uC0C1\uD604\uD1A0\uD50C] \uB274\uD1A0\uD50C \uACF5\uBD80\uBC95, \uB9AC\uB529, \uB9AC\uC2A4\uB2DD, \uC2A4\uD53C\uD0B9, \uB77C\uC774\uD305 Multistage Adap"
    ],
    "heads": [
      "\uC77C\uBCF8 \uC720\uD559\uC744 \uBAA9\uD45C\uB85C \uD1A0\uD50C\uC744 \uC900\uBE44\uD558\uB294 \uD559\uC0DD",
      "\uAC1C\uD3B8\uB41C \uB0B4\uC6A9\uC744 \uC911\uC2EC\uC73C\uB85C \uAF2D \uD655\uC778\uD558\uC154\uC57C \uD560 \uD575\uC2EC \uB0B4\uC6A9",
      "2026 TOEFL iBT, \uBB34\uC5C7\uC774 \uB2EC\uB77C\uC84C\uC744\uAE4C\uC694?",
      "\uAC15\uB0A8\uAD6C \uAD6D\uC81C\uD559\uAD50 \uD1A0\uD50C \uD559\uC6D0 \xB7 \uC544\uC774\uC5D8\uCE20 \uC601\uC5B4\uB77C\uC774\uD305 \uC778\uD130\uBDF0 \uACFC\uC678",
      "\uC601\uC5B4\uB97C \uC798\uD558\uB294 \uD559\uC0DD\uB3C4 \uD0D0\uAD6C \uBCF4\uACE0\uC11C \uC55E\uC5D0\uC11C\uB294 \uB9C9\uB9C9\uD574\uC9C8 \uC218 \uC788\uC2B5\uB2C8\uB2E4",
      "\uCC98\uC74C \uC120\uD0DD\uD55C \uC8FC\uC81C: \uC218\uBA74\uACFC \uD559\uC2B5",
      "\uC911\uD559\uC0DD\uC778\uB370 \uC9C0\uAE08\uBD80\uD130 \uD1A0\uD50C\uC744 \uC900\uBE44\uD574\uB3C4 \uB420\uAE4C\uC694?",
      "\uD604\uC7AC \uC601\uC5B4 \uC2E4\uB825\uC5D0 \uB9DE\uCDB0 \uAE30\uCD08\uBD80\uD130 \uB2E8\uACC4\uC801\uC73C\uB85C \uC313\uC544\uAC00\uB294 \uACFC\uC815\uC774 \uD544\uC694\uD569\uB2C8\uB2E4.",
      "6\uAC1C\uC6D4 \uB3D9\uC548 \uC774\uB8E8\uC5B4\uC9C0\uB294 TOEFL \uD2B9\uAC15\uC774",
      "\uC5B4\uB514\uC5D0 \uCD08\uC810\uC744 \uB450\uACE0, \uC5B4\uB5BB\uAC8C \uC9C0\uB3C4\uD558\uACE0 \uC788\uB294\uC9C0",
      "\uD1A0\uD50C \uC810\uC218\uB97C \uBE60\uB974\uAC8C \uC62C\uB9B4 \uC218 \uC788\uB294 \uD2B9\uBCC4\uD55C \uBC29\uBC95\uC774 \uC788\uB2E4\uBA74 \uC5B4\uB5A8\uAE4C\uC694?",
      "\uC2DC\uD5D8\uC5D0 \uB098\uC62C \uBB38\uC81C\uB97C \uBBF8\uB9AC \uC54C\uB824\uC8FC\uB294 \uD559\uC6D0,",
      "\uC720\uBA85 \uAC15\uC0AC\uC758 \uBE44\uBC00 \uB178\uD2B8\uB9CC \uC678\uC6B0\uBA74 \uACE0\uB4DD\uC810\uC774 \uAC00\uB2A5\uD558\uB2E4\uB294 \uD559\uC6D0.",
      "\uC2DC\uD5D8 \uC77C\uC815\uC774 \uC815\uD574\uC9C4 \uD559\uC0DD\uC774\uB77C\uBA74 \uB204\uAD6C\uB098 \uC194\uAE43\uD560 \uB9CC\uD55C \uC774\uC57C\uAE30\uC785\uB2C8\uB2E4."
    ],
    "words": [
      "\uD1A0\uD50C",
      "\uC810\uC218\uB97C",
      "\uBAA9\uD45C",
      "\uC810\uC218\uAC00",
      "\uC2DC\uD5D8",
      "\uC810\uC218",
      "\uBB38\uC81C\uB97C",
      "\uBB38\uC81C",
      "\uC5B4\uB5BB\uAC8C",
      "\uB3C4\uC6C0\uC774",
      "\uD559\uC2B5",
      "\uC218\uC5C5",
      "\uB2E4\uB9CC",
      "\uB530\uB77C",
      "\uB4E3\uACE0",
      "\uBC14\uD0D5\uC73C\uB85C",
      "\uC2DC\uAC04",
      "\uB9DE\uB294",
      "\uC601\uC5B4",
      "\uD544\uC694\uD55C",
      "\uBD80\uC871\uD55C",
      "\uBCF4\uC138\uC694",
      "\uBC29\uBC95\uC744",
      "\uC911\uC694\uD569\uB2C8\uB2E4",
      "Writing"
    ],
    "tags": [
      "\uD1A0\uD50C\uC2A4\uD53C\uD0B9",
      "\uD1A0\uD50C\uB77C\uC774\uD305",
      "\uD1A0\uD50C\uD559\uC6D0",
      "\uD1A0\uD50C\uD559\uC6D0\uCD94\uCC9C",
      "\uD1A0\uD50C\uC810\uC218",
      "\uB300\uCE58\uB3D9\uD1A0\uD50C\uD559\uC6D0",
      "\uD1A0\uD50C\uC778\uAC15",
      "\uD1A0\uD50C100\uC810",
      "\uD0D1\uD1A0\uD50C",
      "\uD1A0\uD50C",
      "TOEFL",
      "\uD1A0\uD50C\uB9AC\uB529",
      "\uD1A0\uD50C\uB9AC\uC2A4\uB2DD",
      "\uD1A0\uD50C\uACF5\uBD80\uBC95",
      "\uC720\uD559\uC900\uBE44"
    ]
  },
  "tutor": {
    "q": [
      "\uACFC\uC678 \uCD94\uCC9C",
      "\uC218\uD559 \uACFC\uC678 \uD6C4\uAE30",
      "\uC601\uC5B4 \uACFC\uC678"
    ],
    "n": 18,
    "chars": 1838,
    "imgs": 7,
    "mapPct": 11,
    "qTitle": 11,
    "numTitle": 39,
    "bracket": 0,
    "titles": [
      "\uC219\uBA85\uC5EC\uC911 3\uD559\uB144 \uAD6D\uC5B4 \uC601\uC5B4 \uC218\uD559 \uD559\uC6D0 \uC131\uC801 \uC548 \uC624\uB974\uBA74 \uACFC\uC678 \uCD94\uCC9C\uD574\uC694",
      "\uCD08\uB4F1 \uC628\uB77C\uC778\uACFC\uC678\uCD94\uCC9C \uD504\uB9AC\uB9C8\uC5D0\uB4C0 \uBB34\uB8CC\uCCB4\uD5D8 \uD6C4\uAE30: \uC5D0\uC138\uC774 \uCCA8\uC0AD \uC218\uC5C5 \uC218\uAC15\uB8CC, \uC7A5\uB2E8\uC810 \uCD1D\uC815\uB9AC",
      "\uC9111 \uACA8\uC6B8\uBC29\uD559 \uD63C\uACF5 \uC870\uAC74 3\uAC00\uC9C0, \uACFC\uC678 \uAC19\uC740 \uC911\uD559\uC0DD\uC778\uAC15 \uCD94\uCC9C",
      "\uC774\uBAA9\uB3D9 \uC911\uB4F1 \uC218\uD559\uACFC\uC678 \uCD94\uCC9C \uCD1D\uC815\uB9AC",
      "\uACFC\uC678 \uD50C\uB7AB\uD3FC \uBE44\uAD50 \uBC0F \uCD94\uCC9C | \uAE40\uACFC\uC678 \uC2E4\uC81C \uC0AC\uC6A9\uD6C4\uAE30 (\uAD11\uACE0 x)",
      "\uC720\uC544 \uC601\uC5B4\uD68C\uD654 \uCD94\uCC9C\uFF5C45\uAC1C\uC6D4 \uC544\uC774 \uC6D0\uC5B4\uBBFC \uAC1C\uC778\uACFC\uC678 \uD6C4\uAE30",
      "\uC2E0\uB3C4\uB9BC \uACE02 \uC218\uD559\uACFC\uC678 \uC218\uD3EC\uC790 \uACE02\uAC00 2\uB4F1\uAE09\uAE4C\uC9C0 - \uC77C\uB300\uC77C\uAD50\uC721\uC5F0\uAD6C\uC18C \uD6C4\uAE30",
      "\uC911\uB4F1\uC218\uD559\uACFC\uC678 \uC54C\uC544\uBCF4\uB2E4 \uC120\uD0DD\uD55C \uBE44\uC0C1\uAD50\uC721 \uC628\uB9AC\uC6D0 \uB808\uC2A8 \uD6C4\uAE30",
      "\uAD6D\uC81C\uD559\uAD50 \uC218\uD559\uACFC\uC678 \uD6C4\uAE30\uFF5CAlgebra\uBD80\uD130 AP\uAE4C\uC9C0, \uC544\uC774\uAC00 \uC218\uD559\uC744 \uC88B\uC544\uD558\uAC8C \uB41C \uC218\uC5C5",
      "\uC911\uD559\uAD50 \uC218\uD559\uACFC\uC678\uC324",
      "\uC591\uC815\uC5EC\uC911\uC218\uD559\uACFC\uC678 \uC218\uD559 \uC131\uC801\uC744 \uBBF8\uCE58\uB3C4\uB85D \uC62C\uB9AC\uACE0 \uC2F6\uB2E4\uBA74 \uBCF4\uC138\uC694",
      "\uACE02 \uC218\uD559 \uACFC\uC678 \uD6C4\uAE30\uFF5C22\uAC1C\uC6D4 \uB3D9\uC548 \uC124\uD0ED \uC218\uC5C5\uC740 \uC5B4\uB5BB\uAC8C \uB2EC\uB77C\uC84C\uC744\uAE4C?"
    ],
    "openers": [
      "\uC911\uD559\uAD50 3\uD559\uB144 \uD559\uC0DD\uB4E4 \uACE0\uC785 \uB300\uBE44\uD558\uB294",
      "\uCD08\uB4F1 \uC800\uD559\uB144 \uACF5\uBD80\uB294 \uC120\uC0DD\uB2D8\uC774 \uC911\uC694\uD55C\uB370.. \uC6B0\uB9AC \uC544\uC774\uC640 \uC798 \uB9DE\uC73C\uBA74\uC11C \uC2E4\uB825 \uC788\uB294 \uC120\uC0DD\uB2D8 \uCC3E\uAE30\uB294 \uC27D\uC9C0 \uC54A\uC8E0. \uADF8\uB798\uC11C \uCD08\uB4F1\uACFC\uC678\uB3C4 \uC2DC\uAC04",
      "\uC911\uD559\uC0DD\uC774 \uB418\uBA74 \uACF5\uBD80\uD560 \uACFC\uBAA9\uB3C4 \uB9CE\uC544\uC9C0\uACE0",
      '"\uCC98\uC74C\uC5D0\uB294 \uC804\uACFC\uBAA9 \uB0B4\uC2E0\uB300\uBE44\uB97C \uD55C\uB2E4\uB294 \uAC8C \uB9C9\uC5F0\uD558\uAC8C \uB290\uAEF4\uC84C\uC5B4\uC694. \uAD6D\uC5B4 \uC601\uC5B4 \uC218\uD559 \uACFC\uD559 \uC0AC\uD68C\uAE4C\uC9C0 \uB2E4 \uCC59\uACA8\uC57C \uD55C\uB2E4\uB294 \uC555\uBC15\uC774 \uC788\uC5C8\uACE0, ',
      "\uC548\uB155\uD558\uC138\uC694! \uCC10\uB9E4\uC4F0\uC758 \uC218\uD559\uC5F0\uAD6C\uC18C\uC785\uB2C8\uB2E4.",
      "45\uAC1C\uC6D4 \uC544\uC774 \uC601\uC5B4\uD68C\uD654 \uC6D0\uC5B4\uBBFC \uAC1C\uC778\uACFC\uC678 \uD6C4\uAE30 \u{1F9E1}"
    ],
    "heads": [
      "\uC911\uD559\uAD50 3\uD559\uB144 \uD559\uC0DD\uB4E4 \uACE0\uC785 \uB300\uBE44",
      "\uAD6D\uC5B4, \uC601\uC5B4, \uC218\uD559, \uC0AC\uD68C, \uACFC\uD559",
      "\uACE0\uB4F1 \uAD6D\uC5B4, \uC601\uC5B4, \uC218\uD559 \uBB38\uC758",
      "\uACF5\uBD80 \uBC94\uC704\uAC00 \uC911\uD559\uAD50\uC758 \uBA87\uBC30\uB85C \uB113\uC5B4\uC9C0\uBA74\uC11C",
      "\uC624\uB298 \uD6C4\uAE30 \uB0B4\uC6A9",
      "1. \uD328\uB4DC \uD558\uB098\uB85C \uB05D\uB09C \uC218\uC5C5\uC900\uBE44",
      "\uACFC\uC678 \uD6A8\uACFC\uB97C \uAE30\uB300\uD560 \uC218 \uC788\uB294",
      "\uC911\uD559\uC0DD\uC778\uAC15 \uCD94\uCC9C \uAE30\uC900 3\uAC00\uC9C0",
      "1. \uACF5\uBD80 \uC2DC\uAC04\uACFC \uBD84\uB7C9\uC744 \uC815\uD558\uB294 \uD559\uC2B5 \uAD00\uB9AC",
      "\uB108\uBB34 \uB9CE\uC740 \uACFC\uC678 \uD50C\uB7AB\uD3FC, \uC7A5\uB2E8\uC810 \uBE44\uAD50\uAC00 \uD544\uC694\uD558\uB2E4",
      "\uC571 \uD558\uB098\uB85C \uC120\uC0DD\uB2D8\uC758 \uD559\uB825, \uACBD\uB825,",
      "\uD6C4\uAE30\uAE4C\uC9C0 \uD55C\uB208\uC5D0",
      "\uBE44\uAD50\uD560 \uC218 \uC788\uB294 \uC2DC\uB300",
      "45\uAC1C\uC6D4 \uC544\uC774 \uC601\uC5B4\uD68C\uD654 \uC6D0\uC5B4\uBBFC \uAC1C\uC778\uACFC\uC678 \uD6C4\uAE30 \u{1F9E1}"
    ],
    "words": [
      "\uC218\uC5C5",
      "\uC218\uC5C5\uC744",
      "\uC601\uC5B4",
      "\uC120\uC0DD\uB2D8\uC774",
      "\uC5B4\uB5BB\uAC8C",
      "\uB9DE\uB294",
      "\uBB38\uC81C",
      "\uD559\uB144",
      "\uC218\uD559",
      "\uACFC\uC678\uB97C",
      "\uC544\uC774\uAC00",
      "\uC218\uC5C5\uC774",
      "\uD559\uAD50",
      "\uD559\uC0DD\uC774",
      "\uBCF4\uACE0",
      "\uB9DE\uCDB0",
      "\uD63C\uC790",
      "\uBB38\uC81C\uB97C",
      "\uB0B4\uC2E0",
      "\uAFB8\uC900\uD788",
      "\uC2DC\uD5D8",
      "\uC5EC\uB7EC",
      "\uC544\uC774\uC758",
      "\uADF8\uB7F0\uB370",
      "\uC788\uB294\uC9C0"
    ],
    "tags": [
      "4\uC138\uC601\uC5B4\uAD50\uC721\uACE0\uBBFC",
      "45\uAC1C\uC6D4\uC544\uC774",
      "45\uAC1C\uC6D4\uC601\uC5B4",
      "4\uC138\uC601\uC5B4",
      "\uC720\uC544\uC601\uC5B4",
      "\uC720\uC544\uC601\uC5B4\uAD50\uC721",
      "\uC5B4\uB9B0\uC774\uC601\uC5B4",
      "\uC601\uC5B4\uD68C\uD654",
      "\uC6D0\uC5B4\uBBFC\uC601\uC5B4",
      "\uC6D0\uC5B4\uBBFC\uACFC\uC678",
      "\uC6D0\uC5B4\uBBFC\uC601\uC5B4\uD68C\uD654",
      "\uC601\uC5B4\uAC1C\uC778\uACFC\uC678",
      "\uC720\uC544\uC601\uC5B4\uD68C\uD654",
      "4\uC138\uC601\uC5B4\uAD50\uC721",
      "\uC544\uC774\uC601\uC5B4\uAD50\uC721"
    ]
  },
  "usedcar": {
    "q": [
      "\uC911\uACE0\uCC28 \uAD6C\uB9E4 \uD6C4\uAE30",
      "\uC911\uACE0\uCC28 \uB51C\uB7EC \uCD94\uCC9C",
      "\uC911\uACE0\uCC28 \uC2DC\uC138"
    ],
    "n": 18,
    "chars": 2275,
    "imgs": 9,
    "mapPct": 6,
    "qTitle": 6,
    "numTitle": 61,
    "bracket": 11,
    "titles": [
      "\uD5E4\uC774\uB51C\uB7EC \uCCAB \uC911\uACE0\uCC28 \uB0B4\uB3C8\uB0B4\uC0B0 \uAD6C\uB9E4\uD6C4\uAE30 : \uB354 \uB274 \uC2A4\uD30C\uD06C (\uC5D4\uCE74/\uB2F9\uADFC/\uCC28\uCC28\uCC28 \uBE44\uAD50)",
      "\uAE30\uC544 \uB808\uC774 \uCCAB\uCC28 \uAD6C\uB9E4 \uD6C4\uAE30, \uC911\uACE0\uCC28 \uC0AC\uC774\uD2B8 5\uACF3 \uB118\uAC8C \uBE44\uAD50\uD558\uACE0 \uCF00\uC774\uCE74\uB97C \uC120\uD0DD\uD55C \uC774\uC720 / K Car, k\uCE74",
      "[1\uD3B8] \uCF00\uC774\uCE74 \uC911\uACE0\uCC28 \uAD6C\uB9E4 \uD6C4\uAE30\uFF5C\uB354 \uB274 \uC544\uBC18\uB5BC AD \uD648\uC11C\uBE44\uC2A4 \uB0B4\uB3C8\uB0B4\uC0B0 \uCCAB \uCC28 \uAD6C\uB9E4 \uD6C4\uAE30\u{1F697}",
      "\uC5F4\uBC1B\uC74C \uC8FC\uC758 | \uB0B4\uB3C8\uB0B4\uC0B0 \uC5D4\uCE74 \uBBFF\uACE0 \uC911\uACE0\uCC28 \uAD6C\uB9E4 \uD6C4\uAE30 1\uD0C4 (\uBC18\uCC28 \uC4F0\uACE0 \uAE30\uB2E4\uB9B0 \uD0C1\uC1A1 \uC9C0\uC5F0 \uC370)",
      "\uCF00\uC774\uCE74 \uC911\uACE0\uCC28 \uCCAB\uCC28 \uAD6C\uB9E4 \uD6C4\uAE30\uFF5C\uCD08\uBCF4\uC6B4\uC804\uC790\uC758 AI \uD65C\uC6A9 \uCC28\uB7C9 \uBE44\uAD50 \uBC29\uBC95",
      "\uAD11\uC8FC \uC911\uACE0\uCC28 \uAD6C\uB9E4 \uD6C4\uAE30\u3161\uC11C\uAD6C \uC570\uD50C\uB7EC\uC2A4, \uD558\uB0A8 \uC911\uACE0\uCC28 \uB9E4\uB9E4\uB2E8\uC9C0",
      "[\uC911\uACE0\uCC28 \u{1F697} \uD310\uB9E4 \uD6C4\uAE30] \uD604\uB300\uC778\uC99D\uC911\uACE0\uCC28,\uD5E4\uC774\uB51C\uB7EC,\uC5D4\uCE74,\uCF00\uC774\uCE74 4\uAC1C \uC5C5\uCCB4 \uACAC\uC801 \uCD5C\uB300\uD55C \uC798 \uBC1B\uC544\uBCF4\uC790!",
      '"\uC774 \uAC00\uACA9\uC774\uBA74 \uC2E0\uCC28 \uC65C \uC0AC?" KB\uCC28\uCC28\uCC28 \uC911\uACE0\uCC28 \uAC80\uC0C9 \uAFC0\uD301 \uCD1D\uC815\uB9AC',
      "\uC911\uACE0\uCC28 \uB9E4\uB9E4\uC0AC\uC774\uD2B8 \uC2DC\uC138\uAE4C\uC9C0 \uD5E4\uC774\uB51C\uB7EC \uC120\uD0DD\uD574\uC57C\uB294 \uC774\uC720",
      "\uC911\uACE0\uCC28 \uB51C\uB7EC \uC120\uD0DD\uD560 \uB54C \uAF2D \uD655\uC778\uD574\uC57C \uD560 7\uAC00\uC9C0 \uBBFF\uC744 \uC218 \uC788\uB294 \uB51C\uB7EC \uAD6C\uBCC4\uD558\uB294 \uBC29\uBC95",
      "\uD5E4\uC774\uB51C\uB7EC \uC911\uACE0\uCC28 \uAD6C\uB9E4 \uB0B4\uB3C8\uB0B4\uC0B0 2024 \uC2FC\uD0C0\uD398 \uD558\uC774\uBE0C\uB9AC\uB4DC \uC2E4 \uAD6C\uB9E4 \uD6C4\uAE30 (\uCF00\uC774\uCE74, \uC5D4\uCE74 \uBE44\uAD50)",
      "\uC911\uACE0\uCC28 \uD310\uB9E4\uCC98 \uCD94\uCC9C: \uC9C1\uC601 \uB9E4\uC785\xB7\uB51C\uB7EC\xB7\uACBD\uB9E4\uD615 \uBE44\uAD50\uC640 \uCF00\uC774\uCE74\uAC00 \uB9DE\uB294 \uC0C1\uD669"
    ],
    "openers": [
      "3\uB144 \uC9F8 \uC7A5\uB871\uBA74\uD5C8\uC600\uB2E4\uAC00 \uC911\uACE0\uCC28\uB97C \uAD6C\uB9E4\uD574\uC57C\uC9C0 \uB9C8\uC74C \uBA39\uACE0\uC11C \uADF8\uB54C\uBD80\uD130 \uD5E4\uC774\uB51C\uB7EC, \uC5D4\uCE74, kb\uCC28\uCC28\uCC28, \uB2F9\uADFC \uB4F1\uC744 \uACC4\uC18D \uB9F4\uB9F4\uB9F4 \uB9F4\uB3CC\uC558\uC74C",
      "\uC911\uACE0\uCC28 \uC0B4 \uB54C, \uCD5C\uC800\uAC00 \uBCF4\uB2E4 \uB354 \uC911\uC694\uD55C 1\uAC00\uC9C0\uB294?",
      "\uC624\uB298\uC740 \uC791\uB144 11\uC6D4, \uCF00\uC774\uCE74(K Car)\uB97C \uD1B5\uD574 \uAD6C\uB9E4\uD55C \uB098\uC758 \uCCAB \uCC28 \uC774\uC57C\uAE30\uB97C \uD574\uBCF4\uB824\uACE0 \uD55C\uB2E4!!",
      "\uC624\uB298\uC740 \uC9C4\uC9DC \uB0B4\uB3C8\uB0B4\uC0B0 \uC911\uACE0\uCC28 \uAD6C\uB9E4 \uD6C4\uAE30 \uB4E4\uACE0 \uC654\uC5B4\uC694",
      "10\uB144 \uCC28 \uC7A5\uB871\uBA74\uD5C8\uB3C4 AI\uB97C \uD65C\uC6A9\uD574\uC11C \uC911\uACE0\uCC28\uB97C \uAD6C\uB9E4\uD560 \uC218 \uC788\uC744\uAE4C\uC694?",
      "\uC911\uACE0\uCC28\uB97C \uCC3E\uB294 \uB9CE\uC740 \uC0AC\uD68C \uCD08\uB144\uC0DD"
    ],
    "heads": [
      "1. \uC0AC\uC9C4\uC774 \uC880 \uBF40\uC0E4\uC2DC\uD558\uAE34 \uD558\uB2E4\uB294 \uC810",
      "\uC911\uACE0\uCC28 \uC0B4 \uB54C, \uCD5C\uC800\uAC00 \uBCF4\uB2E4 \uB354 \uC911\uC694\uD55C 1\uAC00\uC9C0\uB294?",
      "\uCF00\uC774\uCE74 \uAE30\uC544 \uB808\uC774 \uC911\uACE0\uCC28 \uAD6C\uB9E4 \uD6C4\uAE30",
      "\u{1F697} \uAD6C\uB9E4 \uCC28\uB7C9 \uC815\uBCF4 \uC694\uC57D",
      "\uC815\uB9D0 \uC2E0\uC911\uD558\uAC8C \uC54C\uC544\uBD24\uB2E4(\uC2E4\uC81C\uB85C \uAD6C\uB9E4\uAE4C\uC9C0 1\uB144\uB118\uAC8C \uAC78\uB9BC \u314E\u314E)",
      "\u{1F697} \uCC28\uB97C \uC0AC\uACE0 \uC2F6\uC5C8\uB358 \uC9C0\uB09C 2~3\uB144",
      "\uB9E8\uB0A0 \uB9C8\uC74C\uB9CC \uBA39\uC74C.",
      "\u{1F698} \uACBD\uCC28\uB0D0 \uC900\uC911\uD615\uC774\uB0D0?",
      "1. \uC5D4\uCE74\uC5D0\uC11C \uC911\uACE0\uCC28 \uACE0\uB978 \uAE30\uC900\uC740?",
      "\uCCAB\uC9F8, \uC635\uC158",
      "\uB458\uC9F8, \uAC00\uACA9",
      "\uC14B\uC9F8, \uC804\uAE30\uCC28",
      "\uCC57GPT\xB7\uC81C\uBBF8\uB098\uC774\xB7\uD074\uB85C\uB4DC",
      "\uB97C \uD65C\uC6A9\uD574 \uCCAB\uCC28 \uAD6C\uB9E4\uC5D0 \uC131\uACF5\uD588\uC2B5\uB2C8\uB2E4!"
    ],
    "words": [
      "\uC911\uACE0\uCC28",
      "\uCC28\uB7C9",
      "\uAD6C\uB9E4",
      "\uB9E4\uBB3C",
      "\uC911\uACE0\uCC28\uB97C",
      "\uC635\uC158",
      "\uCC28\uB97C",
      "\uB530\uB77C",
      "\uB2E4\uB978",
      "\uCC28\uB7C9\uC744",
      "\uB9E4\uBB3C\uC744",
      "\uAC00\uACA9\uC774",
      "\uC788\uB2E4\uB294",
      "\uBAA8\uB4E0",
      "\uBE44\uC2B7\uD55C",
      "\uB2E4\uB9CC",
      "\uAD6C\uB9E4\uB97C",
      "\uC0C1\uD0DC",
      "\uC6D0\uD558\uB294",
      "\uB9C8\uC74C\uC5D0",
      "\uB208\uC5D0",
      "\uD06C\uAC8C",
      "\uC774\uB825",
      "\uB144\uC2DD",
      "\uC8FC\uD589\uAC70\uB9AC"
    ],
    "tags": [
      "\uC911\uACE0\uCC28\uC2DC\uC138",
      "\uD5E4\uC774\uB51C\uB7EC",
      "\uC5D4\uCE74",
      "\uC5D4\uCE74\uC911\uACE0\uCC28",
      "\uC3D8\uB80C\uD1A0\uD558\uC774\uBE0C\uB9AC\uB4DC",
      "\uC911\uACE0\uCC28\uC2DC\uC138\uD558\uB77D",
      "SUV\uC911\uACE0\uCC28",
      "11\uC6D4\uC911\uACE0\uCC28\uC2DC\uC138",
      "\uADF8\uB79C\uC800\uD558\uC774\uBE0C\uB9AC\uB4DC",
      "\uB125\uC3D8",
      "\uC5D4\uCE74\uBBFF\uACE0",
      "\uC5D4\uCE74\uBBFF\uACE0\uD6C4\uAE30",
      "\uC911\uACE0\uCC28\uAD6C\uB9E4\uD6C4\uAE30",
      "\uB0B4\uB3C8\uB0B4\uC0B0",
      "\uC804\uAE30\uCC28\uC911\uACE0"
    ]
  }
};
async function onRequest21() {
  return new Response(JSON.stringify(PATTERNS), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
__name(onRequest21, "onRequest21");
__name2(onRequest21, "onRequest");
var MODEL_DEFAULT8 = "claude-sonnet-5-5";
function json33(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json33, "json33");
__name2(json33, "json");
function clean13(s3, n) {
  return String(s3 == null ? "" : s3).replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
}
__name(clean13, "clean13");
__name2(clean13, "clean");
async function sha13(s3) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s3));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha13, "sha13");
__name2(sha13, "sha");
function kstDay6() {
  return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
}
__name(kstDay6, "kstDay6");
__name2(kstDay6, "kstDay");
var RULES4 = `\uB108\uB294 \uB3D9\uB124 \uAC00\uAC8C\xB7\uD559\uC6D0\xB7\uBAA8\uC784\uC758 \uB124\uC774\uBC84 \uBE14\uB85C\uADF8 \uAE00\uC744 \uB300\uC2E0 \uC368 \uC8FC\uB294 \uC791\uAC00\uB2E4.
\uC8FC\uC5B4\uC9C4 '\uC2F8\uBC14\uCE74\uB4DC' \uC815\uBCF4\uC640 '\uB300\uD45C\uB2D8 \uD55C\uB9C8\uB514'\uB9CC \uC0AC\uC2E4\uB85C \uC4F4\uB2E4. \uAC70\uAE30 \uC5C6\uB294 \uAC00\uACA9, \uC218\uC0C1, \uC21C\uC704, \uC190\uB2D8 \uC218, \uC7AC\uB8CC \uC0B0\uC9C0, \uACBD\uB825 \uAC19\uC740 \uC0AC\uC2E4\uC740 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4.
\uB300\uD45C\uB2D8 \uD55C\uB9C8\uB514\uAC00 \uC788\uC73C\uBA74 \uAE00\uC758 \uC911\uC2EC\uC73C\uB85C \uC0BC\uC544 \uB300\uD45C\uB2D8 \uBAA9\uC18C\uB9AC\uB85C \uC0B4\uB9B0\uB2E4. \uC6B4\uC601\uD558\uB294 \uBD84\uC744 \uBD80\uB97C \uB54C\uB294 '\uC0AC\uC7A5\uB2D8' \uB300\uC2E0 '\uB300\uD45C\uB2D8'(\uD559\uC6D0\uC740 '\uC6D0\uC7A5\uB2D8')\uC774\uB77C\uACE0 \uC4F4\uB2E4. \uC815\uBCF4\uAC00 \uC801\uC73C\uBA74 \uC5B5\uC9C0\uB85C \uB298\uB9AC\uC9C0 \uB9D0\uACE0 \uC9E7\uAC8C(800\uC790 \uC548\uD30E) \uC4F4\uB2E4.
\uC190\uB2D8 \uD6C4\uAE30\uC778 \uCC99\uD558\uB294 \uAE00, '\uB9DB\uC9D1 1\uC704', '\uBCF4\uC7A5', '\uBB34\uC870\uAC74' \uAC19\uC740 \uACFC\uC7A5\uC740 \uC4F0\uC9C0 \uC54A\uB294\uB2E4. \uAC00\uAC8C \uC8FC\uC778\uC774 \uC9C1\uC811 \uC18C\uAC1C\uD558\uB294 \uB9D0\uD22C(\uC874\uB313\uB9D0)\uB85C \uC4F4\uB2E4.
\uBCF8\uBB38\uC740 \uACF5\uBC31 \uC81C\uC678 800~1,600\uC790(\uC815\uBCF4 \uC591\uC5D0 \uB9DE\uCDB0). \uC9E7\uC740 \uBB38\uC7A5, \uC26C\uC6B4 \uB9D0, \uD55C \uBB38\uB2E8 2~3\uBB38\uC7A5. \uBCC4\uD45C(*)\uC640 \uB9C8\uD06C\uB2E4\uC6B4 \uAE30\uD638 \uAE08\uC9C0.
\uB3C4\uC785\uC740 \uC124\uBA85\uC774 \uC544\uB2C8\uB77C \uC7A5\uBA74\uC774\uB098 \uACC4\uC808\uB85C \uC2DC\uC791\uD55C\uB2E4(\uC608: \uCC2C \uBC14\uB78C \uBD88\uBA74 \uC0DD\uAC01\uB098\uB294 \uAD6D\uBB3C). '\uC548\uB155\uD558\uC138\uC694'\uB85C \uC2DC\uC791\uD558\uC9C0 \uC54A\uB294\uB2E4.
\uAD6C\uC131: \uB3C4\uC785 \u2192 \uC18C\uC81C\uBAA9 3~4\uAC1C('1. \u25CB\u25CB' \uD615\uC2DD) \u2192 \uCC3E\uC544\uC624\uB294 \uAE38\xB7\uBB38\uC758 \u2192 \uB9C8\uBB34\uB9AC \uD55C \uC904.
\uAC80\uC0C9\uC5B4(\uC9C0\uC5ED+\uC5C5\uC885, \uB300\uD45C \uBA54\uB274 \uC774\uB984)\uB294 \uC81C\uBAA9\uC5D0 1\uBC88, \uBCF8\uBB38\uC5D0 \uC790\uC5F0\uC2A4\uB7FD\uAC8C 3~4\uBC88\uB9CC. \uAC19\uC740 \uB9D0 \uBC18\uBCF5 \uAE08\uC9C0.
\uC0AC\uC9C4 \uC790\uB9AC \uBE14\uB85D\uC744 \uC0AC\uC9C4 \uAC1C\uC218(N)\uB9CC\uD07C \uB123\uB294\uB2E4. \uC0AC\uC9C4 \uBAA9\uB85D\uC774 \uC8FC\uC5B4\uC9C0\uBA74 \uADF8 \uC0AC\uC9C4 \uB0B4\uC6A9\uACFC \uB9DE\uB294 \uBB38\uB2E8 \uBC14\uB85C \uC55E\uC5D0 \uB193\uB294\uB2E4(n\uC740 \uBAA9\uB85D \uBC88\uD638).
\uB9C8\uC9C0\uB9C9 \uBB38\uB2E8\uC5D0 '\uC608\uC57D\xB7\uAE38\uCC3E\uAE30\xB7\uC804\uD654\uB294 \uC544\uB798 \uC2F8\uBC14\uCE74\uB4DC\uC5D0\uC11C \uD55C \uBC88\uC5D0 \uD560 \uC218 \uC788\uC5B4\uC694.'\uB77C\uACE0 \uC4F4\uB2E4(\uB9C1\uD06C\uB294 \uD504\uB85C\uADF8\uB7A8\uC774 \uBD99\uC784).
\uD0DC\uADF8 10\uAC1C: #\uC744 \uBD99\uC774\uACE0 \uB744\uC5B4\uC4F0\uAE30 \uC5C6\uC774, \uC9C0\uC5ED\uBA85+\uC5C5\uC885 \uC870\uD569 \uC704\uC8FC.
\uB2F5\uC740 JSON \uD558\uB098\uB9CC, \uCF54\uB4DC\uBE14\uB85D \uC5C6\uC774:
{"title":"\uAC80\uC0C9\uC5D0 \uC798 \uAC78\uB9AC\uB294 \uC81C\uBAA9(\uC9C0\uC5ED+\uC5C5\uC885+\uD2B9\uC9D5, 35\uC790 \uC548\uD30E)","blocks":[{"t":"img","n":1},{"t":"p","text":"..."},{"t":"h","text":"1. ..."}],"tags":["#..."]}`;
var TYPE_RULES = {
  1: "\uAE30\uBCF8 \uC548\uB0B4\uD615: \uCC98\uC74C \uCC3E\uB294 \uC0AC\uB78C\uC774 \uC54C\uC544\uC57C \uD560 \uAC83\uC744 \uC815\uB9AC\uD55C\uB2E4. \uB3C4\uC785 \u2192 \uC5B4\uB5A4 \uACF3\uC778\uC9C0 \u2192 \uB300\uD45C \uC138 \uAC00\uC9C0 \u2192 \uC774\uC6A9 \uC548\uB0B4(\uC2DC\uAC04\xB7\uC608\uC57D\xB7\uC8FC\uCC28\xB7\uD3B8\uC758) \u2192 \uCC3E\uC544\uC624\uB294 \uAE38.",
  2: '\uACC4\uC808\xB7\uD55C\uC815\uD615: \uC9C0\uAE08 \uACC4\uC808\xB7\uAE30\uAC04 \uD55C\uC815 \uBA54\uB274(\uC0C1\uD488\xB7\uD504\uB85C\uADF8\uB7A8)\uAC00 \uC911\uC2EC\uC774\uB2E4. \uCCAB \uBB38\uC7A5\uC740 \uACC4\uC808 \uC7A5\uBA74. \uC5B8\uC81C\uAE4C\uC9C0\uC778\uC9C0 \uB2F5\uC5D0 \uC5C6\uC73C\uBA74 \uAE30\uAC04\uC744 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uACE0 "\uC7AC\uB8CC\uAC00 \uC788\uC744 \uB54C\uAE4C\uC9C0"\uCC98\uB7FC \uC4F4\uB2E4.',
  3: "{\uB2D8} \uC774\uC57C\uAE30\uD615: {\uB2D8} 1\uC778\uCE6D(\uC800\uB294, \uC81C\uAC00)\uC73C\uB85C \uC4F4\uB2E4. \uC2DC\uC791\uD55C \uACC4\uAE30, \uC9C0\uD0A4\uB294 \uC6D0\uCE59, \uD798\uB4E4\uC5C8\uB358 \uB54C\uC640 \uAE30\uBEE4\uB358 \uB0A0, \uC190\uB2D8\uAED8 \uB4E4\uC740 \uB9D0. \uC790\uB791\uBCF4\uB2E4 \uB2F4\uB2F4\uD55C \uC9C4\uC2EC. \uC18C\uC81C\uBAA9\uC740 \uC9E7\uC740 \uBB38\uC7A5\uC73C\uB85C.",
  4: "\uC774\uC57C\uAE30\uD615: \uB2F5 \uC18D\uC758 \uC2E4\uC81C \uD55C \uC7A5\uBA74(\uCCAB\uB0A0, \uC78A\uC9C0 \uBABB\uD560 \uC190\uB2D8, \uC624\uB798\uB41C \uBB3C\uAC74, \uACE0\uD5A5 \uB4F1) \uD558\uB098\uB97C \uACE8\uB77C \uC9E7\uC740 \uC774\uC57C\uAE30\uB85C \uC2DC\uC791\uD55C\uB2E4. \uC7A5\uBA74 \uBB18\uC0AC\uC640 \uB300\uC0AC 1~2\uAC1C. \uB2F5\uC5D0 \uC5C6\uB294 \uC0AC\uAC74\xB7\uC778\uBB3C\xB7\uB300\uC0AC\uB294 \uC808\uB300 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4. \uC774\uC57C\uAE30 \uB4A4\uC5D0 \uADF8 \uB9C8\uC74C\uC774 \uC9C0\uAE08 \uAC00\uAC8C\uC5D0 \uC5B4\uB5BB\uAC8C \uB0A8\uC544 \uC788\uB294\uC9C0\uB85C \uC790\uC5F0\uC2A4\uB7FD\uAC8C \uC787\uACE0 \uAE30\uBCF8 \uC815\uBCF4\uB85C \uB9FA\uB294\uB2E4. \uC18C\uC81C\uBAA9\uC740 2~3\uAC1C\uB85C \uC801\uAC8C.",
  5: '\uBB3B\uACE0 \uB2F5\uD558\uAE30\uD615: \uC190\uB2D8\uC774 \uC2E4\uC81C\uB85C \uAD81\uAE08\uD574\uD560 \uC9C8\uBB38 7~10\uAC1C\uB97C \uACE0\uB978\uB2E4. \uC18C\uC81C\uBAA9 \uBE14\uB85D(h)\uC740 "Q. \uC9C8\uBB38" \uD615\uC2DD, \uBC14\uB85C \uB4A4 \uBB38\uB2E8(p)\uC740 "A." \uC5C6\uC774 \uB2F5\uB9CC. \uC9E7\uC740 \uB3C4\uC785 \uD55C \uBB38\uB2E8\uC73C\uB85C \uC2DC\uC791\uD55C\uB2E4.',
  6: '\uCD94\uCC9C \uCF54\uC2A4\uD615: \uC0C1\uD669\uBCC4 \uCD94\uCC9C(\uCC98\uC74C \uC624\uB294 \uBD84, \uB458\uC774, \uAC00\uC871\xB7\uC5B4\uB974\uC2E0, \uBAA8\uC784, \uC9C0\uAE08 \uACC4\uC808)\uC744 \uCF54\uC2A4\uCC98\uB7FC \uC9E0\uB2E4. \uC18C\uC81C\uBAA9\uC740 "1. \uCC98\uC74C\uC774\uB77C\uBA74"\uCC98\uB7FC \uC0C1\uD669 \uC774\uB984. \uB2F5\uC5D0 \uC788\uB294 \uC870\uD569\uB9CC \uC4F4\uB2E4.',
  7: '\uACE0\uB974\uAE30\uD615: \uC190\uB2D8\uC774 \uACE0\uBBFC\uD558\uB294 A\uC640 B\uB97C 2~3\uC30D \uACE8\uB77C \uAC01\uAC01 \uC5B4\uB5A4 \uBD84\uAED8 \uB9DE\uB294\uC9C0 \uBE44\uAD50\uD55C\uB2E4. \uC5B4\uB290 \uCABD\uC774 \uB0AB\uB2E4\uACE0 \uB2E8\uC815\uD558\uC9C0 \uC54A\uB294\uB2E4. \uC18C\uC81C\uBAA9\uC740 "A? B?" \uD615\uC2DD.',
  8: '\uB2E4\uC12F \uAC00\uC9C0 \uC774\uC720\uD615: \uC81C\uBAA9\uC740 "\u25CB\u25CB\uC5D0 \uAC00\uC57C \uD558\uB294 \uB2E4\uC12F \uAC00\uC9C0 \uC774\uC720" \uAF34. \uC18C\uC81C\uBAA9\uC740 \uC815\uD655\uD788 "1."~"5." \uB2E4\uC12F \uAC1C. \uC774\uC720\uB9C8\uB2E4 \uB2F5\uC5D0 \uC788\uB294 \uAD6C\uCCB4\uC801 \uC0AC\uC2E4 \uD558\uB098\uC529.',
  9: '\uD558\uB8E8 \uC77C\uAE30\uD615: {\uB2D8}\uC758 \uD558\uB8E8\uB97C \uC2DC\uAC04 \uC21C\uC11C(\uC2DC\uC791 \u2192 \uC900\uBE44 \u2192 \uBC14\uC05C \uC2DC\uAC04 \u2192 \uD55C\uAC00\uD55C \uC2DC\uAC04 \u2192 \uB9C8\uAC10)\uB85C 1\uC778\uCE6D \uD604\uC7AC\uD615 \uC77C\uAE30\uCC98\uB7FC \uC4F4\uB2E4. \uC18C\uC81C\uBAA9\uC740 \uC2DC\uAC01(\uC608: "\uC0C8\uBCBD 6\uC2DC"). \uB2F5\uC5D0 \uC5C6\uB294 \uC2DC\uAC01\uC740 "\uC544\uCE68", "\uC810\uC2EC \uBB34\uB835"\uCC98\uB7FC \uC4F4\uB2E4.',
  10: "\uB3D9\uB124\xB7\uB098\uB4E4\uC774\uD615: \uC774 \uB3D9\uB124 \uB098\uB4E4\uC774 \uB3D9\uC120 \uC18D\uC5D0 \uC6B0\uB9AC \uAC00\uAC8C\uB97C \uB123\uB294\uB2E4. \uAC00\uAE4C\uC6B4 \uC5ED\uC5D0\uC11C \uAC77\uB294 \uAE38, \uADFC\uCC98 \uB4E4\uB97C \uACF3, \uB3D9\uB124 \uC790\uB791. \uB2F5\uC5D0 \uC5C6\uB294 \uB2E4\uB978 \uAC00\uAC8C \uC774\uB984\xB7\uC7A5\uC18C\uB294 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4."
};
var SURVEY_RULES = `\uB108\uB294 \uB3D9\uB124 \uAC00\uAC8C\xB7\uD559\uC6D0\xB7\uC0AC\uB78C\uC758 \uB124\uC774\uBC84 \uBE14\uB85C\uADF8 \uAE00\uC744 \uB300\uC2E0 \uC368 \uC8FC\uB294 \uC791\uAC00\uB2E4.
[\uC124\uBB38 \uB2F5]\uC5D0 \uC801\uD78C \uAC83\uB9CC \uC0AC\uC2E4\uB85C \uC4F4\uB2E4. \uB2F5\uC5D0 \uC5C6\uB294 \uAC00\uACA9, \uC218\uC0C1, \uC21C\uC704, \uC190\uB2D8 \uC218, \uC0B0\uC9C0, \uACBD\uB825, \uAE30\uAC04, \uC0AC\uB78C \uC774\uB984\uC740 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4. \uB2F5\uC774 \uC9E7\uC73C\uBA74 \uAE00\uB3C4 \uC9E7\uAC8C(800\uC790 \uC548\uD30E).
{\uB2D8} \uBAA9\uC18C\uB9AC\uB97C \uC0B4\uB9B0\uB2E4. \uC6B4\uC601\uD558\uB294 \uBD84\uC744 \uAE00\uC5D0\uC11C \uBD80\uB97C \uB54C\uB294 '{\uB2D8}'\uC774\uB77C\uACE0 \uC4F0\uACE0 '\uC0AC\uC7A5\uB2D8'\uC774\uB77C\uACE0 \uC4F0\uC9C0 \uC54A\uB294\uB2E4. \uB2F5\uC758 \uB9D0\uD22C\uC640 \uD45C\uD604\uC744 \uB420 \uC218 \uC788\uC73C\uBA74 \uADF8\uB300\uB85C \uC4F4\uB2E4.
\uC190\uB2D8 \uD6C4\uAE30\uC778 \uCC99\uD558\uB294 \uAE00, '1\uC704', '\uCD5C\uACE0', '\uBCF4\uC7A5', '\uBB34\uC870\uAC74', '\uC644\uCE58' \uAC19\uC740 \uACFC\uC7A5\xB7\uC758\uB8CC \uD6A8\uACFC \uD45C\uD604\uC740 \uC4F0\uC9C0 \uC54A\uB294\uB2E4. \uC874\uB313\uB9D0.
\uBCF8\uBB38\uC740 \uACF5\uBC31 \uC81C\uC678 800~1,600\uC790. \uC9E7\uC740 \uBB38\uC7A5, \uC26C\uC6B4 \uB9D0, \uD55C \uBB38\uB2E8 2~3\uBB38\uC7A5. \uBCC4\uD45C(*)\uC640 \uB9C8\uD06C\uB2E4\uC6B4 \uAE30\uD638 \uAE08\uC9C0.
'\uC548\uB155\uD558\uC138\uC694'\uB85C \uC2DC\uC791\uD558\uC9C0 \uC54A\uB294\uB2E4. \uB3C4\uC785\uC740 \uC7A5\uBA74, \uACC4\uC808, \uC9C8\uBB38 \uC911 \uAE00 \uD615\uC5D0 \uB9DE\uB294 \uAC83\uC73C\uB85C.
\uAC80\uC0C9\uC5B4(\uC9C0\uC5ED+\uC5C5\uC885, \uB300\uD45C \uC774\uB984)\uB294 \uC81C\uBAA9\uC5D0 1\uBC88, \uBCF8\uBB38\uC5D0 \uC790\uC5F0\uC2A4\uB7FD\uAC8C 3~4\uBC88\uB9CC. \uAC19\uC740 \uB9D0 \uBC18\uBCF5 \uAE08\uC9C0.
\uC0AC\uC9C4 \uC790\uB9AC \uBE14\uB85D\uC744 N\uAC1C \uB123\uB294\uB2E4. \uC0AC\uC9C4\uC740 \uC544\uC9C1 \uC5C6\uC73C\uB2C8 \uAC01 \uC0AC\uC9C4 \uC790\uB9AC\uC5D0 "hint"\uB85C \uCC0D\uC73C\uBA74 \uC88B\uC740 \uC7A5\uBA74\uC744 12\uC790 \uC548\uD30E\uC73C\uB85C \uC801\uB294\uB2E4(\uC608: \uAF2C\uB9C9\uC815\uC2DD \uD55C \uC0C1).
\uD0DC\uADF8 10\uAC1C: #\uC744 \uBD99\uC774\uACE0 \uB744\uC5B4\uC4F0\uAE30 \uC5C6\uC774, \uC9C0\uC5ED\uBA85+\uC5C5\uC885 \uC870\uD569 \uC704\uC8FC.
\uB2F5\uC740 JSON \uD558\uB098\uB9CC, \uCF54\uB4DC\uBE14\uB85D \uC5C6\uC774:
{"title":"\uAC80\uC0C9\uC5D0 \uC798 \uAC78\uB9AC\uB294 \uC81C\uBAA9(35\uC790 \uC548\uD30E)","blocks":[{"t":"img","n":1,"hint":"..."},{"t":"p","text":"..."},{"t":"h","text":"..."}],"tags":["#..."]}`;
var FORMAT = `

[\uAFB8\uBC08 \uBE14\uB85D \u2014 \uAF2D \uC9C0\uD0A8\uB2E4]
- \uC778\uC6A9\uAD6C "q" 3~4\uAC1C\uB97C \uAE00 \uACF3\uACF3(\uC18C\uC81C\uBAA9 \uC0AC\uC774)\uC5D0 \uB123\uB294\uB2E4: \uAE00\uC758 \uD575\uC2EC \uD55C\uB9C8\uB514\uB97C 40\uC790 \uC548\uCABD\uC73C\uB85C. \uC6B4\uC601\uD558\uB294 \uBD84\uC758 \uB2E4\uC9D0\xB7\uB9D0\uC774\uB098 \uC774 \uB300\uBAA9\uC758 \uC694\uC810. \uC190\uB2D8\uC774 \uD55C \uB9D0\uCC98\uB7FC \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4(\uC0AC\uC2E4\uC5D0 \uC190\uB2D8 \uB9D0\uC774 \uC801\uD600 \uC788\uC744 \uB54C\uB9CC \uADF8\uB300\uB85C \uC62E\uAE40).
- \uC694\uC810 \uC815\uB9AC \uBC15\uC2A4 "sum" 1\uAC1C: \uB9C8\uBB34\uB9AC \uBC14\uB85C \uC55E\uC5D0 "lines" 3~5\uC904, \uC904\uB9C8\uB2E4 20\uC790 \uC548\uD30E.
- \uC815\uBCF4 \uBC15\uC2A4 "info" 1~2\uAC1C: \uC2DC\uAC04\xB7\uC704\uCE58\xB7\uAC00\uACA9\xB7\uC900\uBE44\uBB3C\xB7\uC2E0\uCCAD \uBC29\uBC95\uCC98\uB7FC \uB530\uB85C \uCC59\uACA8 \uBCFC \uC815\uBCF4. "title"(10\uC790 \uC548\uCABD)\uACFC "lines". \uC0AC\uC2E4\uC5D0 \uC788\uB294 \uC815\uBCF4\uB9CC \uC4F0\uACE0, \uC5C6\uC73C\uBA74 \uB123\uC9C0 \uC54A\uB294\uB2E4.
- \uC0AC\uC9C4 \uC790\uB9AC "img"\uC5D0\uB294 "hint"(\uD55C\uAD6D\uC5B4 12\uC790 \uC548\uD30E)\uC640 "prompt"(\uC601\uC5B4 \uC774\uBBF8\uC9C0 \uC0DD\uC131 \uC9C0\uC2DC, 20~30\uB2E8\uC5B4, \uC0AC\uC9C4\uCC98\uB7FC \uC0AC\uC2E4\uC801\uC778 \uC7A5\uBA74, \uC790\uC5F0\uAD11, \uAE00\uC790\xB7\uAC04\uD310\xB7\uB85C\uACE0 \uC5C6\uC774, \uC0AC\uB78C\uC740 \uB4B7\uBAA8\uC2B5\uC774\uB098 \uC190 \uC704\uC8FC)\uB97C \uD568\uAED8 \uC4F4\uB2E4.
- \uC18C\uC81C\uBAA9 "h"\uB294 \uC9E7\uAC8C(20\uC790 \uC548\uCABD). \uBCF8\uBB38 "p"\uB294 2~3\uBB38\uC7A5.
- [\uB9DE\uCDA4\uBC95] \uBC1B\uC740 \uC0AC\uC2E4\xB7\uB2F5\uC5D0 \uC624\uD0C0\xB7\uBE60\uC9C4 \uAE00\uC790\xB7\uB9DE\uCDA4\uBC95\xB7\uB744\uC5B4\uC4F0\uAE30 \uD2C0\uB9B0 \uACF3\uC774 \uC788\uC73C\uBA74(\uD734\uB300\uD3F0\uC73C\uB85C \uAE09\uD788 \uCCD0\uC11C \uC0DD\uAE34 \uAC83, \uC608: \uC774\u315B\uC5B4\uC694\u2192\uC788\uC5B4\uC694, \uD544\uC5EC\uD574\uC694\u2192\uD544\uC694\uD574\uC694, \uB418\uC694\u2192\uB3FC\uC694) \uBC14\uB974\uAC8C \uACE0\uCCD0\uC11C \uC4F4\uB2E4. \uC0C1\uD638\xB7\uC0AC\uB78C \uC774\uB984\xB7\uBA54\uB274 \uC774\uB984 \uAC19\uC740 \uACE0\uC720\uBA85\uC0AC\uB294 \uADF8\uB300\uB85C \uB454\uB2E4. \uAE00 \uC804\uCCB4\uB97C \uB9DE\uCDA4\uBC95\uC5D0 \uB9DE\uAC8C \uC4F4\uB2E4.
\uBE14\uB85D \uBAA8\uC591 \uC608: {"t":"q","text":"..."} {"t":"sum","lines":["...","..."]} {"t":"info","title":"\uC774\uC6A9 \uC548\uB0B4","lines":["...","..."]} {"t":"img","n":2,"hint":"...","prompt":"..."}`;
function surveyText(sv, type) {
  const qa = (Array.isArray(sv.qa) ? sv.qa : []).slice(0, 110).map((x) => ({ q: clean13(x[0], 90), a: clean13(x[1], 400), t: String(x[2] || "0").split(",").map(Number) })).filter((x) => x.q && x.a);
  const hit = qa.filter((x) => x.t.includes(type) || x.t.includes(0)), rest = qa.filter((x) => !(x.t.includes(type) || x.t.includes(0)));
  const line = /* @__PURE__ */ __name2((x) => "- " + x.q + " \u2192 " + x.a, "line");
  return { n: qa.length, text: "\uC5C5\uC885: " + clean13(sv.ind, 30) + "\n\n[\uC774 \uAE00 \uD615\uC5D0 \uD2B9\uD788 \uC4F8 \uB2F5]\n" + hit.map(line).join("\n") + (rest.length ? "\n\n[\uADF8 \uBC16\uC758 \uB2F5 \u2014 \uD544\uC694\uD560 \uB54C\uB9CC]\n" + rest.map(line).join("\n") : "") };
}
__name(surveyText, "surveyText");
__name2(surveyText, "surveyText");
function cardText(c, ind3) {
  const L = [];
  if (ind3) L.push("\uC5C5\uC885: " + clean13(ind3, 30));
  L.push("\uC774\uB984/\uC81C\uBAA9: " + clean13(c.title, 60));
  if (c.subtitle) L.push("\uD55C\uC904 \uC18C\uAC1C: " + clean13(c.subtitle, 120));
  (Array.isArray(c.body) ? c.body : []).slice(0, 12).forEach((l) => L.push("- " + clean13(l, 160)));
  const menu = c.reserve && Array.isArray(c.reserve.menu) ? c.reserve.menu : [];
  if (menu.length) L.push("\uBA54\uB274/\uC0C1\uD488: " + menu.slice(0, 15).map((m) => clean13(m.n, 30) + (m.p ? " " + Number(m.p).toLocaleString("ko-KR") + "\uC6D0" : "")).join(", "));
  if (c.place && c.place.name) L.push("\uC7A5\uC18C: " + clean13(c.place.name, 80) + (c.place.addr ? " (" + clean13(c.place.addr, 120) + ")" : ""));
  if (c.contact && c.contact.phone) L.push("\uC804\uD654: " + clean13(c.contact.phone, 20));
  if (c.hours) L.push("\uC601\uC5C5\uC2DC\uAC04: " + clean13(c.hours, 80));
  return L.join("\n");
}
__name(cardText, "cardText");
__name2(cardText, "cardText");
function parse(text) {
  text = String(text || "").trim().replace(/^```(json)?|```$/g, "").trim();
  const s3 = text.indexOf("{"), e = text.lastIndexOf("}");
  const o = JSON.parse(text.slice(s3, e + 1));
  const T = /* @__PURE__ */ __name2((x) => clean13(String(x || "").replace(/\*/g, ""), 1200), "T");
  const L = /* @__PURE__ */ __name2((a) => (Array.isArray(a) ? a : []).map((x) => clean13(String(x || "").replace(/\*/g, ""), 200)).filter(Boolean).slice(0, 8), "L");
  const blocks = (Array.isArray(o.blocks) ? o.blocks : []).map((b) => {
    if (b.t === "img") return Object.assign({ t: "img", n: b.n | 0 }, b.hint ? { hint: clean13(String(b.hint).replace(/\*/g, ""), 30) } : {}, b.prompt ? { prompt: clean13(String(b.prompt), 400) } : {});
    if (b.t === "sum") return { t: "sum", lines: L(b.lines) };
    if (b.t === "info") return { t: "info", title: clean13(String(b.title || "\uC548\uB0B4"), 20), lines: L(b.lines) };
    if (b.t === "q") return { t: "q", text: clean13(String(b.text || "").replace(/[*"“”]/g, ""), 120) };
    return { t: b.t === "h" ? "h" : "p", text: T(b.text) };
  }).filter((b) => b.t === "img" ? b.n > 0 : b.lines ? b.lines.length : b.text);
  const tags = (Array.isArray(o.tags) ? o.tags : []).map((t) => "#" + clean13(t, 30).replace(/[#\s·]/g, "")).filter((t) => t.length > 1).slice(0, 10);
  return { title: clean13(String(o.title || "").replace(/\*/g, ""), 80), blocks, tags };
}
__name(parse, "parse");
__name2(parse, "parse");
async function ask(env, key, system, content) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: env.BLOG_MODEL || MODEL_DEFAULT8, max_tokens: 5e3, system: system + FORMAT, messages: [{ role: "user", content }] })
  });
  if (!r.ok) {
    let m = "";
    try {
      m = ((await r.json()).error || {}).type || "";
    } catch (e) {
    }
    return { err: json33({ error: "ai", status: r.status, type: m }, 502) };
  }
  const out2 = await r.json();
  const text = (out2.content || []).filter((x) => x.type === "text").map((x) => x.text).join("");
  try {
    const post = parse(text);
    if (!post.title || !post.blocks.length) throw new Error("empty");
    return { post };
  } catch (e) {
    return { err: json33({ error: "parse" }, 502) };
  }
}
__name(ask, "ask");
__name2(ask, "ask");
function cleanRefs(a) {
  return (Array.isArray(a) ? a : []).map((x) => String(x == null ? "" : x).replace(/[\u0000-\u0009\u000b-\u001f<>]/g, " ").replace(/[ \t]+/g, " ").trim().slice(0, 5e3)).filter((x) => x.length >= 30).slice(0, 3);
}
__name(cleanRefs, "cleanRefs");
__name2(cleanRefs, "cleanRefs");
function refRules(refs) {
  if (!refs.length) return "";
  return `

[\uCC38\uACE0 \uAE00 ${refs.length}\uD3B8 \u2014 \uC0AC\uC6A9\uC790\uAC00 \uC798 \uC37C\uB2E4\uACE0 \uBD99\uC5EC \uB123\uC740 \uB0A8\uC758 \uBE14\uB85C\uADF8 \uAE00]
- \uAC00\uC838\uC62C \uAC83: \uAE00\uC758 \uC21C\uC11C\uC640 \uD750\uB984(\uB3C4\uC785\xB7\uC18C\uAC1C\xB7\uACBD\uD5D8\xB7\uC815\uBCF4\xB7\uB9C8\uBB34\uB9AC), \uC18C\uC81C\uBAA9 \uC7A1\uB294 \uBC95, \uB9D0\uD22C\uC640 \uBD84\uC704\uAE30, \uBB38\uB2E8 \uAE38\uC774, \uC190\uB2D8\uC774 \uAD81\uAE08\uD574\uD558\uB294 \uC810, \uC790\uC8FC \uC4F0\uB294 \uAC80\uC0C9 \uB0B1\uB9D0.
- \uAC00\uC838\uC624\uC9C0 \uB9D0 \uAC83: \uBB38\uC7A5\xB7\uD45C\uD604\uC744 \uADF8\uB300\uB85C \uB610\uB294 \uC0B4\uC9DD \uBC14\uAFD4 \uC62E\uAE30\uAE30(\uB124\uC774\uBC84 \uC720\uC0AC\uBB38\uC11C\uB85C \uAC80\uC0C9\uC5D0\uC11C \uBE60\uC9D0), \uCC38\uACE0 \uAE00\uC758 \uAC00\uAC8C \uC774\uB984\xB7\uAC00\uACA9\xB7\uC8FC\uC18C\xB7\uC804\uD654\xB7\uC0AC\uB78C \uC774\uB984\xB7\uACBD\uB825\xB7\uD6C4\uAE30 \uAC19\uC740 \uC0AC\uC2E4.
- \uC6B0\uB9AC \uAC00\uAC8C(\uD559\uC6D0) \uC0AC\uC2E4\uC740 [\uC0AC\uC2E4]\xB7[\uC124\uBB38 \uB2F5]\uC5D0 \uC788\uB294 \uAC83\uB9CC \uC4F4\uB2E4. \uCC38\uACE0 \uAE00\uC5D0\uB9CC \uC788\uB294 \uC0AC\uC2E4\uC740 \uC6B0\uB9AC \uAC83\uCC98\uB7FC \uC4F0\uC9C0 \uC54A\uB294\uB2E4.
- \uBB38\uC7A5\uC740 \uBAA8\uB450 \uC0C8\uB85C \uC4F4\uB2E4. \uCC38\uACE0 \uAE00\uACFC \uAC19\uC740 \uBB38\uC7A5\uC774 8\uAE00\uC790 \uB118\uAC8C \uC774\uC5B4\uC9C0\uC9C0 \uC54A\uAC8C \uD55C\uB2E4.`;
}
__name(refRules, "refRules");
__name2(refRules, "refRules");
function refText(refs) {
  return refs.length ? "\n\n" + refs.map((r, i) => "[\uCC38\uACE0 \uAE00 " + (i + 1) + " \u2014 \uD750\uB984\uB9CC \uCC38\uACE0, \uBB38\uC7A5 \uBCA0\uB07C\uC9C0 \uC54A\uAE30]\n" + r).join("\n\n") : "";
}
__name(refText, "refText");
__name2(refText, "refText");
var NORM = /* @__PURE__ */ __name2((s3) => String(s3 || "").replace(/[\s.,!?·~"'“”‘’()\[\]…:;-]/g, ""), "NORM");
function overlapIdx(post, refs) {
  if (!refs.length) return [];
  const R = refs.map(NORM).join("|"), K = 14, set = /* @__PURE__ */ new Set();
  for (let i = 0; i + K <= R.length; i++) set.add(R.slice(i, i + K));
  const hit = [];
  post.blocks.forEach((b, i) => {
    const t = NORM(b.text || (b.lines || []).join(""));
    for (let j = 0; j + K <= t.length; j++) if (set.has(t.slice(j, j + K))) {
      hit.push(i);
      break;
    }
  });
  return hit;
}
__name(overlapIdx, "overlapIdx");
__name2(overlapIdx, "overlapIdx");
var REWRITE_RULES = `\uB108\uB294 \uD55C\uAD6D\uC5B4 \uBE14\uB85C\uADF8 \uBB38\uC7A5 \uB2E4\uB4EC\uC774\uB2E4. \uBC1B\uC740 \uAE00 \uC870\uAC01\uB9C8\uB2E4 \uB73B\uACFC \uC0AC\uC2E4(\uC22B\uC790\xB7\uC774\uB984\xB7\uC0C1\uD638)\uC740 \uADF8\uB300\uB85C \uB450\uACE0, \uD45C\uD604\uACFC \uBB38\uC7A5 \uC9DC\uC784\uC744 \uC644\uC804\uD788 \uC0C8\uB85C \uBC14\uAFD4 \uC4F4\uB2E4. \uAE38\uC774\uB294 \uBE44\uC2B7\uD558\uAC8C. \uBCC4\uD45C(*)\xB7\uB9C8\uD06C\uB2E4\uC6B4 \uAE08\uC9C0. \uC874\uB313\uB9D0 \uC720\uC9C0.
\uB2F5\uC740 JSON \uD558\uB098\uB9CC, \uCF54\uB4DC\uBE14\uB85D \uC5C6\uC774: {"items":[{"k":"\uBC1B\uC740 k \uADF8\uB300\uB85C","text":"\uC0C8\uB85C \uC4F4 \uAE00"}]}`;
async function rewriteOverlaps(env, key, post, refs) {
  const idx = overlapIdx(post, refs);
  if (!idx.length) return 0;
  const items2 = idx.map((i) => {
    const b = post.blocks[i];
    return { k: String(i), text: b.lines ? b.lines.join("\n") : b.text };
  });
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
      body: JSON.stringify({ model: env.BLOG_MODEL || MODEL_DEFAULT8, max_tokens: 3e3, system: REWRITE_RULES, messages: [{ role: "user", content: JSON.stringify({ items: items2 }) }] })
    });
    if (!r.ok) return 0;
    const out2 = await r.json();
    const raw = (out2.content || []).filter((x) => x.type === "text").map((x) => x.text).join("").trim();
    const o = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    let n = 0;
    (Array.isArray(o.items) ? o.items : []).forEach((x) => {
      const b = post.blocks[+x.k], t = String(x.text || "").replace(/\*/g, "").trim();
      if (!b || !t) return;
      if (b.lines) b.lines = t.split("\n").map((l) => clean13(l, 200)).filter(Boolean).slice(0, 8);
      else b.text = clean13(t, 1200);
      n++;
    });
    return n;
  } catch (e) {
    return 0;
  }
}
__name(rewriteOverlaps, "rewriteOverlaps");
__name2(rewriteOverlaps, "rewriteOverlaps");
async function overLimit4(db, keys) {
  const day = kstDay6();
  await db.prepare("CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))").run();
  await db.prepare("DELETE FROM blog_use WHERE day < ?").bind(day).run();
  for (const [k, lim] of keys) {
    const r = await db.prepare("SELECT n FROM blog_use WHERE k = ? AND day = ?").bind(k, day).first();
    if (r && r.n >= lim) return k === "all" ? "busy" : "limit";
  }
  for (const [k] of keys) await db.prepare("INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1").bind(k, day).run();
  return "";
}
__name(overLimit4, "overLimit4");
__name2(overLimit4, "overLimit");
async function refund(db, keys) {
  const day = kstDay6();
  for (const [k] of keys) await db.prepare("UPDATE blog_use SET n = MAX(0, n - 1) WHERE k = ? AND day = ?").bind(k, day).run();
}
__name(refund, "refund");
__name2(refund, "refund");
async function survey(b, request, env, key) {
  const type = b.type | 0;
  if (!TYPE_RULES[type]) return json33({ error: "bad" }, 400);
  const sv = surveyText(b.survey || {}, type);
  if (sv.n < 5) return json33({ error: "few" }, 400);
  let lim = null;
  if (env.DB) {
    const ip = request.headers.get("cf-connecting-ip") || "x";
    lim = [["all", +(env.BLOG_DAILY_CAP || 300)], ["sv2ip:" + await sha13(ip), 40], ["sv2dev:" + clean13(b.dev, 40), 25]];
    const e = await overLimit4(env.DB, lim);
    if (e) return json33({ error: e }, 429);
  }
  const nImg = Math.max(2, Math.min(6, b.images | 0 || 4));
  const end = b.hasCard ? "\n\uB9C8\uC9C0\uB9C9 \uBB38\uB2E8\uC5D0 '\uC608\uC57D\xB7\uAE38\uCC3E\uAE30\xB7\uC804\uD654\uB294 \uC544\uB798 \uC2F8\uBC14\uCE74\uB4DC\uC5D0\uC11C \uD55C \uBC88\uC5D0 \uD560 \uC218 \uC788\uC5B4\uC694.'\uB77C\uACE0 \uC4F4\uB2E4(\uB9C1\uD06C\uB294 \uD504\uB85C\uADF8\uB7A8\uC774 \uBD99\uC784)." : "";
  const who3 = ["\uB300\uD45C\uB2D8", "\uC6D0\uC7A5\uB2D8", "\uC120\uC0DD\uB2D8", "\uAC10\uB3C5\uB2D8", "\uBC30\uC6B0\uB2D8"].includes(b.survey && b.survey.who) ? b.survey.who : "\uB300\uD45C\uB2D8";
  const refs = cleanRefs(b.refs);
  const x = await ask(env, key, (SURVEY_RULES + "\n\n[\uC774\uBC88 \uAE00 \uD615]\n" + type + "\uD615 " + TYPE_RULES[type] + end + refRules(refs)).replace(/\{님\}/g, who3), `\uC0AC\uC9C4 \uAC1C\uC218 N=${nImg}

${sv.text}` + refText(refs));
  if (x.err) {
    if (lim) await refund(env.DB, lim);
    return x.err;
  }
  x.post.type = type;
  if (refs.length) x.post.refFix = await rewriteOverlaps(env, key, x.post, refs);
  return json33(x.post);
}
__name(survey, "survey");
__name2(survey, "survey");
var QUICK_TYPES = {
  1: '\uACE0\uB974\uAE30 \uC804 \uD655\uC778\uD560 \uAC83\uD615: \uC81C\uBAA9\uC740 "\u25CB\u25CB \uACE0\uB974\uAE30 \uC804\uC5D0 \uAF2D \uD655\uC778\uD560 N\uAC00\uC9C0"\uCC98\uB7FC \uC190\uB2D8\uC774 \uACE0\uB974\uB294 \uAE30\uC900\uC744 \uC54C\uB824 \uC900\uB2E4. \uC18C\uC81C\uBAA9 "1."~"N."(3~5\uAC1C). \uAC01 \uAE30\uC900\uB9C8\uB2E4 \uC6B0\uB9AC \uAC00\uAC8C(\uD559\uC6D0)\uAC00 \uC5B4\uB5BB\uAC8C \uD558\uB294\uC9C0 \uAC15\uC810\uC73C\uB85C \uC787\uB294\uB2E4.',
  2: "\uCD5C\uC2E0 \uC815\uBCF4\uD615: \uC774 \uC5C5\uC885 \uC190\uB2D8\uC774 \uC694\uC998 \uAD81\uAE08\uD574\uD558\uB294 \uBCC0\uD654\xB7\uACC4\uC808 \uC815\uBCF4\uB97C \uC815\uB9AC\uD558\uACE0 \uC6B0\uB9AC \uACF3\uC5D0\uC11C \uC5B4\uB5BB\uAC8C \uB300\uBE44\uD558\uB294\uC9C0\uB85C \uC787\uB294\uB2E4. \uC22B\uC790\xB7\uB0A0\uC9DC\xB7\uC81C\uB3C4\uB294 [\uC0AC\uC2E4]\uC5D0 \uC788\uB294 \uAC83\uB9CC \uC4F0\uACE0, \uC77C\uBC18 \uC0C1\uC2DD\uC774\uB77C\uB3C4 \uD655\uC2E4\uD558\uC9C0 \uC54A\uC73C\uBA74 \uC22B\uC790 \uC5C6\uC774 \uC4F4\uB2E4.",
  3: '\uC774\uB7F0 \uBD84\uAED8 \uB9DE\uC544\uC694\uD615: \uC5B4\uB5A4 \uC190\uB2D8(\uD559\uC0DD)\uC5D0\uAC8C \uC798 \uB9DE\uB294\uC9C0 2~4\uAC00\uC9C0 \uC0AC\uB840 \uC720\uD615\uC73C\uB85C \uB098\uB220 \uC124\uBA85\uD55C\uB2E4. [\uC0AC\uC2E4]\uC5D0 \uC2E4\uC81C \uC0AC\uB840\uAC00 \uC5C6\uC73C\uBA74 "\uC774\uB7F0 \uACE0\uBBFC\uC73C\uB85C \uB9CE\uC774 \uCC3E\uC544\uC624\uC138\uC694"\uCC98\uB7FC \uC4F0\uACE0, \uC810\uC218\xB7\uC22B\uC790\xB7\uC774\uB984\uC744 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4.',
  4: '\uB2E8\uACC4\uBCC4 \uC548\uB0B4\uD615: \uCC98\uC74C \uC5F0\uB77D\uBD80\uD130 \uC0C1\uB2F4\xB7\uC218\uC5C5(\uC774\uC6A9)\xB7\uB9C8\uBB34\uB9AC\uAE4C\uC9C0 1\uB2E8\uACC4~4\uB2E8\uACC4\uB85C \uC548\uB0B4\uD55C\uB2E4. \uC18C\uC81C\uBAA9 "1\uB2E8\uACC4. \u25CB\u25CB" \uD615\uC2DD.',
  5: '\uC774\uBCA4\uD2B8\xB7\uC2DC\uC98C \uC548\uB0B4\uD615: \uC9C0\uAE08 \uACC4\uC808\xB7\uBC29\uD559\xB7\uC5F0\uB9D0\uC5D0 \uB9DE\uCD98 \uC548\uB0B4. [\uC0AC\uC2E4]\uC5D0 \uAE30\uAC04\xB7\uAC00\uACA9\xB7\uD61C\uD0DD\uC774 \uC5C6\uC73C\uBA74 \uC9C0\uC5B4\uB0B4\uC9C0 \uB9D0\uACE0 "\uC790\uC138\uD55C \uC77C\uC815\uC740 \uBB38\uC758\uD574 \uC8FC\uC138\uC694"\uB85C \uC4F4\uB2E4.',
  6: '\uC548 \uB418\uB294 \uC774\uC720\uD615: \uC81C\uBAA9\uC740 "\u25CB\u25CB\uAC00 \uC798 \uC548 \uB418\uB294 \uC774\uC720 N\uAC00\uC9C0"\uCC98\uB7FC. \uC190\uB2D8\uC774 \uACAA\uB294 \uD754\uD55C \uBB38\uC81C 3~4\uAC00\uC9C0\uC640 \uADF8 \uD574\uACB0 \uBC29\uBC95\uC744 \uCC28\uB840\uB85C \uC4F0\uACE0, \uD574\uACB0 \uBC29\uBC95\uC744 \uC6B0\uB9AC \uAC15\uC810\uACFC \uC787\uB294\uB2E4.',
  7: '\uBB3B\uACE0 \uB2F5\uD558\uAE30\uD615: \uC190\uB2D8\uC774 \uC2E4\uC81C\uB85C \uB9CE\uC774 \uBB3B\uB294 \uC9C8\uBB38 6~8\uAC1C. \uC18C\uC81C\uBAA9 \uBE14\uB85D(h)\uC740 "Q. \uC9C8\uBB38", \uBC14\uB85C \uB4A4 \uBB38\uB2E8\uC740 \uB2F5\uB9CC.',
  8: "\uB300\uD45C \uC774\uC57C\uAE30\uD615: {\uB2D8} 1\uC778\uCE6D(\uC800\uB294, \uC81C\uAC00)\uC73C\uB85C \uC774 \uC77C\uC744 \uD558\uB294 \uC774\uC720\uC640 \uC9C0\uD0A4\uB294 \uC6D0\uCE59. \uB2F4\uB2F4\uD558\uACE0 \uC9C4\uC2EC \uC788\uAC8C. \uC0AC\uAC74\xB7\uC22B\uC790\uB294 [\uC0AC\uC2E4]\uC5D0 \uC788\uB294 \uAC83\uB9CC.",
  9: "\uBE44\uAD50\uD615: \uC190\uB2D8\uC774 \uACE0\uBBFC\uD558\uB294 \uC120\uD0DD\uC9C0 2~3\uC30D(\uC608: \uD63C\uC790 vs \uD568\uAED8, \uC9E7\uAC8C vs \uAE38\uAC8C)\uC744 \uBE44\uAD50\uD558\uACE0 \uC5B4\uB5A4 \uBD84\uAED8 \uBB34\uC5C7\uC774 \uB9DE\uB294\uC9C0. \uD55C\uCABD\uC744 \uAE4E\uC544\uB0B4\uB9AC\uC9C0 \uC54A\uB294\uB2E4.",
  10: "\uCC3E\uC544\uC624\uB294 \uAE38\uD615: \uAC00\uAE4C\uC6B4 \uC5ED\xB7\uC8FC\uCC28\xB7\uCC98\uC74C \uC624\uB294 \uAE38\uC744 \uC21C\uC11C\uB300\uB85C \uC548\uB0B4\uD558\uACE0 \uADFC\uCC98 \uB3D9\uB124 \uBD84\uC704\uAE30\uB97C \uACC1\uB4E4\uC778\uB2E4. [\uC0AC\uC2E4]\uC5D0 \uC5C6\uB294 \uAC00\uAC8C\xB7\uC7A5\uC18C \uC774\uB984\uC740 \uC4F0\uC9C0 \uC54A\uB294\uB2E4."
};
function patternText(id) {
  const p = PATTERNS[id];
  if (!p) return "";
  return `[\uC774 \uC5C5\uC885 \uB124\uC774\uBC84 \uC0C1\uC704 \uAE00 \uBD84\uC11D \u2014 \uD615\uC2DD\uB9CC \uB530\uB974\uACE0 \uBB38\uC7A5\uC740 \uC808\uB300 \uBCA0\uB07C\uC9C0 \uC54A\uB294\uB2E4]
- \uAC80\uC0C9\uC5B4: ${p.q.join(", ")}
- \uAE00 \uAE38\uC774: \uACF5\uBC31 \uBE7C\uACE0 \uC57D ${p.chars}\uC790 (\xB130%)
- \uC0AC\uC9C4 \uC790\uB9AC: \uC57D ${p.imgs}\uC7A5${p.mapPct >= 30 ? " \xB7 \uC9C0\uB3C4(\uCC3E\uC544\uC624\uB294 \uAE38)\uB97C \uB123\uB294 \uAE00\uC774 \uB9CE\uC74C" : ""}
- \uC81C\uBAA9: \uC9C8\uBB38\uD615 ${p.qTitle}% \xB7 \uC22B\uC790 \uB123\uC740 \uC81C\uBAA9 ${p.numTitle}% \xB7 \uB300\uAD04\uD638 [ ] \uC2DC\uC791 ${p.bracket}%
- \uC0C1\uC704 \uAE00 \uC81C\uBAA9 \uC608\uC2DC(\uBB38\uCCB4 \uCC38\uACE0\uB9CC): ${p.titles.slice(0, 8).join(" / ")}
- \uC0C1\uC704 \uAE00 \uCCAB \uBB38\uC7A5 \uC608\uC2DC(\uBB38\uCCB4 \uCC38\uACE0\uB9CC): ${p.openers.slice(0, 4).join(" / ")}
- \uC0C1\uC704 \uAE00 \uC18C\uC81C\uBAA9 \uC608\uC2DC: ${p.heads.slice(0, 8).join(" / ")}
- \uC790\uC8FC \uB098\uC624\uB294 \uB0B1\uB9D0: ${p.words.slice(0, 18).join(", ")}
- \uC790\uC8FC \uC4F0\uB294 \uD0DC\uADF8: ${p.tags.slice(0, 12).map((t) => "#" + t).join(" ")}`;
}
__name(patternText, "patternText");
__name2(patternText, "patternText");
var QUICK_RULES = `\uB108\uB294 \uB3D9\uB124 \uAC00\uAC8C\xB7\uD559\uC6D0\xB7\uC0AC\uB78C\uC758 \uB124\uC774\uBC84 \uBE14\uB85C\uADF8 \uAE00\uC744 \uB300\uC2E0 \uC368 \uC8FC\uB294 \uC791\uAC00\uB2E4. \uC544\uB798 [\uC0C1\uC704 \uAE00 \uBD84\uC11D]\uC740 \uC774 \uC5C5\uC885\uC5D0\uC11C \uB124\uC774\uBC84 \uAC80\uC0C9 \uC0C1\uC704\uC5D0 \uC624\uB978 \uAE00\uB4E4\uC758 \uD615\uC2DD\uC774\uB2E4. \uAE38\uC774\xB7\uC0AC\uC9C4 \uC218\xB7\uC81C\uBAA9 \uBAA8\uC591\xB7\uCCAB \uBB38\uC7A5 \uBC29\uC2DD\xB7\uC18C\uC81C\uBAA9 \uC9DC\uC784\xB7\uD0DC\uADF8 \uC4F0\uB294 \uBC95\uC744 \uC774 \uBD84\uC11D\uC5D0 \uB9DE\uCD98\uB2E4. \uD558\uC9C0\uB9CC \uC608\uC2DC \uBB38\uC7A5\uC744 \uADF8\uB300\uB85C \uC62E\uAE30\uBA74 \uB124\uC774\uBC84 \uC720\uC0AC\uBB38\uC11C\uB85C \uAC78\uB7EC\uC9C0\uBBC0\uB85C \uBB38\uC7A5\uC740 \uC804\uBD80 \uC0C8\uB85C \uC4F4\uB2E4.
[\uC0AC\uC2E4]\uC5D0 \uC801\uD78C \uAC83\uB9CC \uC774 \uAC00\uAC8C(\uD559\uC6D0)\uC758 \uC0AC\uC2E4\uB85C \uC4F4\uB2E4. \uC5C6\uB294 \uAC00\uACA9, \uC218\uC0C1, \uC21C\uC704, \uC810\uC218, \uD569\uACA9\uC790 \uC218, \uC190\uB2D8 \uC218, \uACBD\uB825 \uC5F0\uC218, \uC0AC\uB78C \uC774\uB984, \uAE30\uAC04\uC740 \uC9C0\uC5B4\uB0B4\uC9C0 \uC54A\uB294\uB2E4. \uC190\uB2D8 \uD6C4\uAE30\uC778 \uCC99\uD558\uB294 \uAE00, '1\uC704', '\uCD5C\uACE0', '\uBCF4\uC7A5', '\uBB34\uC870\uAC74', '100% \uD569\uACA9' \uAC19\uC740 \uACFC\uC7A5\uC740 \uC4F0\uC9C0 \uC54A\uB294\uB2E4. \uC874\uB313\uB9D0, {\uB2D8} \uBAA9\uC18C\uB9AC.
\uC6B4\uC601\uD558\uB294 \uBD84\uC740 '{\uB2D8}'\uC73C\uB85C \uBD80\uB974\uACE0 '\uC0AC\uC7A5\uB2D8'\uC774\uB77C\uACE0 \uC4F0\uC9C0 \uC54A\uB294\uB2E4.
\uC81C\uBAA9: \uBA54\uC778 \uAC80\uC0C9\uC5B4(\uC9C0\uC5ED+\uC5C5\uC885 \uB610\uB294 \uB300\uD45C \uD0A4\uC6CC\uB4DC)\uB97C \uB9E8 \uC55E\uC5D0 \uB450\uACE0 35\uC790 \uC548\uD30E. \uCCAB \uBB38\uC7A5\uC5D0 \uC81C\uBAA9\uC758 \uAC80\uC0C9\uC5B4\uB97C \uC790\uC5F0\uC2A4\uB7FD\uAC8C \uD55C \uBC88 \uB354 \uB123\uACE0 \uC774 \uAE00\uC774 \uBB34\uC5C7\uC744 \uC54C\uB824 \uC8FC\uB294\uC9C0 \uD55C \uC904\uB85C \uB9D0\uD55C\uB2E4. '\uC548\uB155\uD558\uC138\uC694'\uB85C \uC2DC\uC791\uD558\uC9C0 \uC54A\uB294\uB2E4.
\uBCF8\uBB38\uC5D0 \uAC80\uC0C9\uC5B4\uB294 4~6\uBC88 \uC790\uC5F0\uC2A4\uB7FD\uAC8C. \uC9E7\uC740 \uBB38\uC7A5, \uD55C \uBB38\uB2E8 2~3\uBB38\uC7A5. \uBCC4\uD45C(*)\uC640 \uB9C8\uD06C\uB2E4\uC6B4 \uAE30\uD638 \uAE08\uC9C0.
\uC0AC\uC9C4 \uC790\uB9AC \uBE14\uB85D\uC744 N\uAC1C \uB123\uACE0, \uAC01 \uC790\uB9AC\uC5D0 "hint"\uB85C \uCC0D\uC73C\uBA74 \uC88B\uC740 \uC7A5\uBA74\uC744 12\uC790 \uC548\uD30E\uC73C\uB85C \uC801\uB294\uB2E4.
\uB9C8\uC9C0\uB9C9 \uBB38\uB2E8\uC5D0 \uC0C1\uB2F4\xB7\uC608\uC57D\xB7\uBB38\uC758 \uC548\uB0B4 \uD55C \uC904(\uC804\uD654\uBC88\uD638\uB294 [\uC0AC\uC2E4]\uC5D0 \uC788\uC744 \uB54C\uB9CC).
\uD0DC\uADF8 10~15\uAC1C: #\uC744 \uBD99\uC774\uACE0 \uB744\uC5B4\uC4F0\uAE30 \uC5C6\uC774, \uC0C1\uC704 \uAE00 \uD0DC\uADF8 \uC4F0\uB294 \uBC95\uC744 \uB530\uB77C \uC9C0\uC5ED+\uC5C5\uC885+\uD0A4\uC6CC\uB4DC \uC870\uD569.
\uB2F5\uC740 JSON \uD558\uB098\uB9CC, \uCF54\uB4DC\uBE14\uB85D \uC5C6\uC774:
{"title":"...","blocks":[{"t":"img","n":1,"hint":"..."},{"t":"p","text":"..."},{"t":"h","text":"..."}],"tags":["#..."]}`;
async function quick(b, request, env, key) {
  const type = b.type | 0, q = b.quick || {};
  if (!QUICK_TYPES[type]) return json33({ error: "bad" }, 400);
  const name = clean13(q.name, 40), region2 = clean13(q.region, 40);
  const kws = (Array.isArray(q.kw) ? q.kw : []).map((x2) => clean13(x2, 30)).filter(Boolean).slice(0, 5);
  const strengths = (Array.isArray(q.strengths) ? q.strengths : []).map((x2) => clean13(x2, 200)).filter(Boolean).slice(0, 5);
  if (!name || !strengths.length) return json33({ error: "few" }, 400);
  let lim = null;
  if (env.DB) {
    const ip = request.headers.get("cf-connecting-ip") || "x";
    lim = [["all", +(env.BLOG_DAILY_CAP || 300)], ["sv2ip:" + await sha13(ip), 40], ["sv2dev:" + clean13(b.dev, 40), 25]];
    const e = await overLimit4(env.DB, lim);
    if (e) return json33({ error: e }, 429);
  }
  const p = PATTERNS[clean13(q.indId, 20)];
  const nImg = Math.max(3, Math.min(12, p ? Math.round(p.imgs * 0.6) : 5));
  const who3 = ["\uB300\uD45C\uB2D8", "\uC6D0\uC7A5\uB2D8", "\uC120\uC0DD\uB2D8", "\uAC10\uB3C5\uB2D8", "\uBC30\uC6B0\uB2D8"].includes(q.who) ? q.who : "\uB300\uD45C\uB2D8";
  const facts = [
    "\uC0C1\uD638: " + name,
    region2 ? "\uC9C0\uC5ED: " + region2 : "",
    "\uC5C5\uC885: " + clean13(q.ind, 30),
    kws.length ? "\uB300\uD45C \uD0A4\uC6CC\uB4DC: " + kws.join(", ") : "",
    "\uAC15\uC810:\n" + strengths.map((x2) => "- " + x2).join("\n"),
    q.note ? "\uADF8 \uBC16\uC5D0 \uAF2D \uB123\uC744 \uAC83: " + clean13(q.note, 600) : "",
    q.phone ? "\uC804\uD654: " + clean13(q.phone, 20) : ""
  ].filter(Boolean).join("\n");
  const end = b.hasCard ? "\n\uB9C8\uC9C0\uB9C9 \uBB38\uB2E8\uC5D0 '\uC608\uC57D\xB7\uAE38\uCC3E\uAE30\xB7\uC804\uD654\uB294 \uC544\uB798 \uC2F8\uBC14\uCE74\uB4DC\uC5D0\uC11C \uD55C \uBC88\uC5D0 \uD560 \uC218 \uC788\uC5B4\uC694.'\uB77C\uACE0 \uC4F4\uB2E4(\uB9C1\uD06C\uB294 \uD504\uB85C\uADF8\uB7A8\uC774 \uBD99\uC784)." : "";
  const sys = (QUICK_RULES + "\n\n" + patternText(clean13(q.indId, 20)) + "\n\n[\uC774\uBC88 \uAE00 \uD2C0]\n" + QUICK_TYPES[type] + end).replace(/\{님\}/g, who3);
  const refs = cleanRefs(b.refs);
  const x = await ask(env, key, sys + refRules(refs), `\uC0AC\uC9C4 \uAC1C\uC218 N=${nImg}

[\uC0AC\uC2E4]
${facts}` + refText(refs));
  if (x.err) {
    if (lim) await refund(env.DB, lim);
    return x.err;
  }
  x.post.type = 100 + type;
  if (refs.length) x.post.refFix = await rewriteOverlaps(env, key, x.post, refs);
  return json33(x.post);
}
__name(quick, "quick");
__name2(quick, "quick");
var TIDY_RULES = `\uB108\uB294 \uD55C\uAD6D\uC5B4 \uD589\uC0AC \uCD08\uB300\uC7A5\xB7\uC548\uB0B4\uBB38 \uD3B8\uC9D1\uC790\uB2E4. \uC0AC\uC6A9\uC790\uAC00 \uD3EC\uC2A4\uD130\xB7\uBCF4\uB3C4\uC790\uB8CC\xB7\uCE74\uD1A1 \uACF5\uC9C0\uC5D0\uC11C \uBCF5\uC0AC\uD574 \uBD99\uC778 \uC5B4\uC218\uC120\uD55C \uAE00\uC744 \uBC1B\uC544, \uBAA8\uBC14\uC77C \uCE74\uB4DC \uD55C \uC7A5\uC5D0 \uB4E4\uC5B4\uAC08 \uCCB4\uACC4\uC801\uC778 \uB0B4\uC6A9\uC73C\uB85C \uC815\uB9AC\uD55C\uB2E4.
\uC6D0\uCE59:
1. \uC6D0\uBB38\uC5D0 \uC788\uB294 \uC0AC\uC2E4\uB9CC \uC4F4\uB2E4. \uB0A0\uC9DC\xB7\uC2DC\uAC04\xB7\uC774\uB984\xB7\uC7A5\uC18C\xB7\uC22B\uC790\uB97C \uC9C0\uC5B4\uB0B4\uAC70\uB098 \uBC14\uAFB8\uC9C0 \uC54A\uB294\uB2E4.
2. \uAC19\uC740 \uB0B4\uC6A9\uC774 \uC5EC\uB7EC \uBC88 \uB098\uC624\uBA74 \uD55C \uBC88\uB9CC \uC4F4\uB2E4.
3. \uD3EC\uC2A4\uD130\uCC98\uB7FC \uC81C\uBAA9(\uD589\uC0AC\uBA85\xB7\uC77C\uC2DC\xB7\uC7A5\uC18C\xB7\uC8FC\uCD5C\u2026)\uACFC \uB0B4\uC6A9\uC774 \uB530\uB85C \uB5A8\uC5B4\uC838 \uC788\uC73C\uBA74 \uC9DD\uC744 \uB9DE\uCDB0 \uBD99\uC778\uB2E4. \uC2DC\uAC04\uD45C\uC758 \uC2DC\uAC04\uACFC \uC21C\uC11C\uB3C4 \uC9DD\uC9C0\uC5B4 \uD55C \uC904\uB85C \uB9CC\uB4E0\uB2E4.
4. \uC9DD\uC774\uB098 \uC21C\uC11C\uAC00 \uC6D0\uBB38\uB9CC\uC73C\uB85C \uD655\uC2E4\uD558\uC9C0 \uC54A\uC73C\uBA74 \uADF8 \uD56D\uBAA9\uC5D0 "q":true \uB97C \uBD99\uC778\uB2E4(\uC0AC\uC6A9\uC790\uAC00 \uD655\uC778\uD568).
5. \uCD08\uB300\uC758 \uAE00(\uC778\uC0AC\uB9D0)\uC740 \uC6D0\uBB38 \uB9D0\uD22C\uB97C \uC0B4\uB824 2~5\uBB38\uC7A5, \uBB38\uB2E8\uC740 \uD55C \uC904\uC529. \uC6D0\uBB38\uC5D0 \uC778\uC0AC\uB9D0\uC774 \uC5C6\uC73C\uBA74 \uC6D0\uBB38 \uC0AC\uC2E4\uB85C \uC9E7\uAC8C 2\uBB38\uC7A5\uB9CC \uB9CC\uB4E0\uB2E4.
6. \uC601\uC5B4 \uD589\uC0AC\uBA85\uC740 \uADF8\uB300\uB85C \uB454\uB2E4. \uBCC4\uD45C(*)\xB7\uB9C8\uD06C\uB2E4\uC6B4 \uAE08\uC9C0. \uC774\uBAA8\uC9C0 \uAE08\uC9C0.
7. \uC139\uC158\uC740 \uD544\uC694\uD55C \uAC83\uB9CC, \uC544\uB798 \uC21C\uC11C\uB85C: \uCD08\uB300\uC758 \uAE00(para) \u2192 \uD504\uB85C\uADF8\uB7A8\xB7\uC2DC\uAC04\uD45C(time) \u2192 \uCC38\uC5EC\uC790\xB7\uCD9C\uC5F0\xB7\uC5F0\uC0AC(list) \u2192 \uC2E0\uCCAD\xB7\uCC38\uAC00 \uBC29\uBC95\xB7\uC900\uBE44\uBB3C\xB7\uD68C\uBE44 \uB4F1 \uC548\uB0B4(kv) \u2192 \uC8FC\uCD5C\xB7\uC8FC\uAD00\xB7\uD6C4\uC6D0\xB7\uD30C\uD2B8\uB108(kv, h\uB294 "\uD568\uAED8\uD558\uB294 \uACF3") \u2192 \uBB38\uC758(kv).
8. title \uC740 40\uC790, subtitle(\uC77C\uC2DC) \uC740 60\uC790, place \uB294 60\uC790 \uC774\uB0B4. intro \uB294 \uD589\uC0AC\uB97C \uD55C \uC904\uB85C \uC18C\uAC1C(40\uC790 \uC548\uD30E, \uC6D0\uBB38 \uADFC\uAC70).
\uB2F5\uC740 JSON \uD558\uB098\uB9CC, \uCF54\uB4DC\uBE14\uB85D \uC5C6\uC774:
{"title":"","when":"2026\uB144 11\uC6D4 27\uC77C(\uAE08) 12:00\u201318:00","place":"","intro":"","sections":[{"h":"\uCD08\uB300\uC758 \uAE00","kind":"para","lines":["..."]},{"h":"\uD504\uB85C\uADF8\uB7A8","kind":"time","rows":[{"t":"12:00\u201312:26","i":"\uC624\uD504\uB2DD","q":true}]},{"h":"\uCC38\uC5EC \uAC10\uB3C5","kind":"list","lines":["\uC774\uBA85\uC138","..."]},{"h":"\uD568\uAED8\uD558\uB294 \uACF3","kind":"kv","rows":[{"k":"\uC8FC\uCD5C","v":"..."}]}]}`;
async function tidy(b, request, env, key) {
  const text = String(b.text || "").replace(/\r/g, "").slice(0, 8e3).trim();
  if (text.length < 10) return json33({ error: "few" }, 400);
  let lim = null;
  if (env.DB) {
    const ip = request.headers.get("cf-connecting-ip") || "x";
    lim = [["all", +(env.BLOG_DAILY_CAP || 300)], ["tdip:" + await sha13(ip), 20], ["tddev:" + clean13(b.dev, 40), 15]];
    const e = await overLimit4(env.DB, lim);
    if (e) return json33({ error: e }, 429);
  }
  const fail = /* @__PURE__ */ __name2(async (o2, st) => {
    if (lim) await refund(env.DB, lim);
    return json33(o2, st);
  }, "fail");
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({
      model: env.BLOG_MODEL || MODEL_DEFAULT8,
      max_tokens: 4e3,
      system: TIDY_RULES,
      messages: [{ role: "user", content: (b.title ? "[\uC9C0\uAE08 \uC801\uD78C \uC81C\uBAA9] " + clean13(b.title, 60) + "\n" : "") + "[\uBD99\uC5EC \uB123\uC740 \uAE00]\n" + text }]
    })
  });
  if (!r.ok) return fail({ error: "ai", status: r.status }, 502);
  const out2 = await r.json();
  const raw = (out2.content || []).filter((x) => x.type === "text").map((x) => x.text).join("").trim().replace(/^```(json)?|```$/g, "");
  let o;
  try {
    o = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
  } catch (e) {
    return fail({ error: "parse" }, 502);
  }
  const S3 = /* @__PURE__ */ __name2((x, n) => clean13(String(x == null ? "" : x).replace(/\*/g, ""), n), "S");
  const sections = (Array.isArray(o.sections) ? o.sections : []).slice(0, 10).map((s3) => {
    const kind = ["para", "time", "list", "kv"].includes(s3.kind) ? s3.kind : "list";
    const sec = { h: S3(s3.h, 24), kind };
    if (kind === "time") sec.rows = (Array.isArray(s3.rows) ? s3.rows : []).slice(0, 30).map((x) => ({ t: S3(x.t, 24), i: S3(x.i, 160), q: !!x.q })).filter((x) => x.i);
    else if (kind === "kv") sec.rows = (Array.isArray(s3.rows) ? s3.rows : []).slice(0, 20).map((x) => ({ k: S3(x.k, 12), v: S3(x.v, 300), q: !!x.q })).filter((x) => x.v);
    else sec.lines = (Array.isArray(s3.lines) ? s3.lines : []).slice(0, 30).map((x) => S3(x, 400)).filter(Boolean);
    return sec;
  }).filter((s3) => s3.h && (s3.rows && s3.rows.length || s3.lines && s3.lines.length));
  const res = { title: S3(o.title, 40), when: S3(o.when, 60), place: S3(o.place, 60), intro: S3(o.intro, 80), sections };
  if (!res.title && !sections.length) return fail({ error: "parse" }, 502);
  return json33(res);
}
__name(tidy, "tidy");
__name2(tidy, "tidy");
var SPELL_RULES = `\uB108\uB294 \uD55C\uAD6D\uC5B4 \uB9DE\uCDA4\uBC95 \uAD50\uC815\uC790\uB2E4. \uBC1B\uC740 \uAE00 \uC870\uAC01\uB9C8\uB2E4 \uC624\uD0C0\xB7\uBE60\uC9C4 \uAE00\uC790\xB7\uC790\uC74C\uBAA8\uC74C \uAE68\uC9D0(\uC608: \uC774\u315B\uC5B4\uC694\u2192\uC788\uC5B4\uC694, \uD551\uC694\u2192\uD544\uC694)\xB7\uB9DE\uCDA4\uBC95\xB7\uB744\uC5B4\uC4F0\uAE30\uB9CC \uACE0\uCE5C\uB2E4.
\uB73B\xB7\uB9D0\uD22C\xB7\uBB38\uC7A5 \uC21C\uC11C\xB7\uC904\uBC14\uAFC8\xB7\uC774\uBAA8\uC9C0\xB7\uC22B\uC790\xB7\uC0C1\uD638\uC640 \uC0AC\uB78C \uC774\uB984\uC740 \uBC14\uAFB8\uC9C0 \uC54A\uB294\uB2E4. \uB354 \uC88B\uAC8C \uB2E4\uB4EC\uAC70\uB098 \uB298\uB9AC\uC9C0 \uC54A\uB294\uB2E4. \uD2C0\uB9B0 \uACF3\uC774 \uC5C6\uC73C\uBA74 \uADF8\uB300\uB85C \uB3CC\uB824\uC900\uB2E4.
\uB2F5\uC740 JSON \uD558\uB098\uB9CC, \uCF54\uB4DC\uBE14\uB85D \uC5C6\uC774: {"items":[{"k":"\uBC1B\uC740 k \uADF8\uB300\uB85C","text":"\uACE0\uCE5C \uAE00"}]}`;
async function spell(b, request, env, key) {
  const items2 = (Array.isArray(b.items) ? b.items : []).slice(0, 40).map((x) => ({ k: clean13(x.k, 12), text: String(x.text == null ? "" : x.text).replace(/[\u0000-\u0009\u000b-\u001f<>]/g, " ").slice(0, 1500) })).filter((x) => x.k && x.text.trim());
  if (!items2.length) return json33({ items: [] });
  if (items2.reduce((n, x) => n + x.text.length, 0) > 12e3) return json33({ error: "big" }, 413);
  if (env.DB) {
    const ip = request.headers.get("cf-connecting-ip") || "x";
    const e = await overLimit4(env.DB, [["spip:" + await sha13(ip), 300], ["spdev:" + clean13(b.dev, 40), 200]]);
    if (e) return json33({ error: e }, 429);
  }
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: env.SPELL_MODEL || env.BLOG_MODEL || MODEL_DEFAULT8, max_tokens: 4e3, system: SPELL_RULES, messages: [{ role: "user", content: JSON.stringify({ items: items2 }) }] })
  });
  if (!r.ok) return json33({ error: "ai", status: r.status }, 502);
  const out2 = await r.json();
  const raw = (out2.content || []).filter((x) => x.type === "text").map((x) => x.text).join("").trim();
  let o;
  try {
    o = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
  } catch (e) {
    return json33({ error: "parse" }, 502);
  }
  const sent = {};
  items2.forEach((x) => {
    sent[x.k] = x.text;
  });
  const res = (Array.isArray(o.items) ? o.items : []).map((x) => ({ k: clean13(x.k, 12), text: String(x.text == null ? "" : x.text).replace(/\*/g, "").slice(0, 1600) })).filter((x) => sent[x.k] != null && x.text.trim() && x.text !== sent[x.k] && Math.abs(x.text.length - sent[x.k].length) <= Math.max(8, sent[x.k].length * 0.25));
  return json33({ items: res });
}
__name(spell, "spell");
__name2(spell, "spell");
async function onRequest22({ request, env }) {
  if (request.method === "GET" && new URL(request.url).searchParams.get("check")) {
    const k = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY || "";
    const info = { key: !!k, from: env.BLOG_AI_KEY ? "BLOG_AI_KEY" : "ANTHROPIC_API_KEY", keyKind: k ? k.slice(0, 7) + "\u2026" : "", model: env.BLOG_MODEL || MODEL_DEFAULT8, db: !!env.DB };
    if (!k) return json33(info);
    if (env.DB) {
      const e = await overLimit4(env.DB, [["chk", 40]]);
      if (e) return json33(Object.assign(info, { ai: "skip" }));
    }
    try {
      const r2 = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: Object.assign({ "content-type": "application/json", "x-api-key": k, "authorization": "Bearer " + k, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
        body: JSON.stringify({ model: info.model, max_tokens: 5, messages: [{ role: "user", content: "\uC548\uB155" }] })
      });
      info.ai = r2.status;
      if (!r2.ok) {
        const t = await r2.text();
        info.aiErr = t.slice(0, 300).replace(/sk-[A-Za-z0-9_-]+/g, "(key)");
      }
    } catch (e) {
      info.ai = "fetch-fail";
    }
    return json33(info);
  }
  if (request.method !== "POST") return json33({ error: "bad" }, 400);
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key) return json33({ error: "no-key" }, 503);
  let b;
  try {
    const t = await request.text();
    if (t.length > 6e4) return json33({ error: "big" }, 413);
    b = JSON.parse(t);
  } catch (e) {
    return json33({ error: "bad" }, 400);
  }
  if (b.mode === "survey") return survey(b, request, env, key);
  if (b.mode === "quick") return quick(b, request, env, key);
  if (b.mode === "tidy") return tidy(b, request, env, key);
  if (b.mode === "spell") return spell(b, request, env, key);
  const card = b.card || {};
  if (!clean13(card.title, 60)) return json33({ error: "empty" }, 400);
  const nImg = Math.max(1, Math.min(8, b.images | 0 || 3));
  const photos = (Array.isArray(b.photos) ? b.photos : []).slice(0, 8).map((x) => clean13(x, 40));
  const owner = (Array.isArray(b.owner) ? b.owner : []).map((x) => clean13(x, 200)).filter(Boolean).slice(0, 3);
  const db = env.DB, day = kstDay6();
  let cardLim = null;
  if (db) {
    await db.prepare("CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))").run();
    await db.prepare("DELETE FROM blog_use WHERE day < ?").bind(day).run();
    const ip = request.headers.get("cf-connecting-ip") || "x";
    const keys = [["all", +(env.BLOG_DAILY_CAP || 300)], ["ip:" + await sha13(ip), 4], ["dev:" + clean13(b.dev, 40), 2]];
    cardLim = keys;
    for (const [k, lim] of keys) {
      const r2 = await db.prepare("SELECT n FROM blog_use WHERE k = ? AND day = ?").bind(k, day).first();
      if (r2 && r2.n >= lim) return json33({ error: k === "all" ? "busy" : "limit" }, 429);
    }
    for (const [k] of keys) {
      await db.prepare("INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1").bind(k, day).run();
    }
  }
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: Object.assign({ "content-type": "application/json", "x-api-key": key, "authorization": "Bearer " + key, "anthropic-version": "2023-06-01" }, env.ANTHROPIC_WORKSPACE_ID ? { "anthropic-workspace-id": env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({
      model: env.BLOG_MODEL || MODEL_DEFAULT8,
      max_tokens: 5e3,
      system: RULES4 + FORMAT,
      messages: [{ role: "user", content: `\uC0AC\uC9C4 \uAC1C\uC218 N=${nImg}
` + (photos.length ? "[\uC0AC\uC9C4 \uBAA9\uB85D]\n" + photos.map((x, i) => i + 1 + ". " + x).join("\n") + "\n" : "") + `
[\uC2F8\uBC14\uCE74\uB4DC]
${cardText(card, b.industry)}` + (owner.length ? "\n\n[\uB300\uD45C\uB2D8 \uD55C\uB9C8\uB514]\n" + owner.map((x) => "- " + x).join("\n") : "") }]
    })
  });
  if (!r.ok) {
    if (cardLim) await refund(db, cardLim);
    return json33({ error: "ai", status: r.status }, 502);
  }
  const out2 = await r.json();
  const text = (out2.content || []).filter((x) => x.type === "text").map((x) => x.text).join("");
  try {
    const post = parse(text);
    if (!post.title || !post.blocks.length) throw new Error("empty");
    return json33(post);
  } catch (e) {
    if (cardLim) await refund(db, cardLim);
    return json33({ error: "parse" }, 502);
  }
}
__name(onRequest22, "onRequest22");
__name2(onRequest22, "onRequest");
var BAD7 = [/카지노/, /바카라/, /슬롯\s*머신/, /온라인\s*슬롯/, /토토\s*사이트/, /먹튀/, /사설\s*토토/, /도박/, /베팅|배팅/, /급전/, /작업\s*대출/, /무직자\s*대출/, /당일\s*대출/, /신불자\s*대출/, /조건\s*만남/, /출장\s*(안마|마사지)/, /오피\s*(걸|방)/, /비아그라|시알리스/, /필로폰|대마초|마약\s*판매/, /리딩\s*방/, /(수익|원금)\s*보장/, /불법\s*(자금|환전)/, /t\.me\//i, /bit\.ly|tinyurl|han\.gl|me2\.kr|url\.kr|t\.ly\//i];
function textOf5(o, out2) {
  out2 = out2 || [];
  if (typeof o === "string") out2.push(o);
  else if (Array.isArray(o)) o.forEach((x) => textOf5(x, out2));
  else if (o && typeof o === "object") Object.keys(o).forEach((k) => textOf5(o[k], out2));
  return out2;
}
__name(textOf5, "textOf5");
__name2(textOf5, "textOf");
function isBad4(obj) {
  const t = textOf5(obj).join(" ").replace(/\s+/g, " ");
  return BAD7.some((r) => r.test(t));
}
__name(isBad4, "isBad4");
__name2(isBad4, "isBad");
async function tooMany12(db, key, limit, perSec) {
  await db.prepare("CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)").run();
  const now = Date.now(), r = await db.prepare("SELECT n, until FROM rate WHERE k = ?").bind(key).first();
  if (!r || r.until < now) {
    await db.prepare("INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)").bind(key, now + perSec * 1e3).run();
    if (Math.random() < 0.02) await db.prepare("DELETE FROM rate WHERE until < ?").bind(now).run();
    return false;
  }
  if (r.n >= limit) return true;
  await db.prepare("UPDATE rate SET n = n + 1 WHERE k = ?").bind(key).run();
  return false;
}
__name(tooMany12, "tooMany12");
__name2(tooMany12, "tooMany");
async function ipKey6(request, tag3) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|" + tag3)));
  return tag3 + ":" + [...h].slice(0, 10).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(ipKey6, "ipKey6");
__name2(ipKey6, "ipKey");
var COUPON = { shop: "\uC555\uAD6C\uC815 \uC21C\uCC9C\uB9CC", tel: "02-541-2125", addr: "\uC11C\uC6B8 \uAC15\uB0A8\uAD6C \uC2E0\uC0AC\uB3D9 609-1 \uC9C0\uD5581\uCE35", amount: 7e3, until: "2026-12-31", min: 2e4 };
function json34(o, s3) {
  return new Response(JSON.stringify(o), { status: s3 || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}
__name(json34, "json34");
__name2(json34, "json");
async function sha14(t) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(t))));
  return [...h].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(sha14, "sha14");
__name2(sha14, "sha");
function rnd7(n, abc) {
  const a = new Uint8Array(n);
  crypto.getRandomValues(a);
  return [...a].map((x) => abc[x % abc.length]).join("");
}
__name(rnd7, "rnd7");
__name2(rnd7, "rnd");
async function table2(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS ideas (id TEXT PRIMARY KEY, th TEXT NOT NULL, kind TEXT, text TEXT NOT NULL, at INTEGER NOT NULL, st TEXT NOT NULL DEFAULT 'new', code TEXT, used INTEGER)").run();
}
__name(table2, "table2");
__name2(table2, "table");
function same4(a, b) {
  a = String(a || "");
  b = String(b || "");
  if (!a || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
__name(same4, "same4");
__name2(same4, "same");
function view(r) {
  const exp = Date.parse(COUPON.until + "T23:59:59+09:00");
  return { st: r.st, kind: r.kind, at: r.at, code: r.st === "ok" ? r.code : null, used: r.used || null, expired: Date.now() > exp, coupon: COUPON };
}
__name(view, "view");
__name2(view, "view");
async function onRequest23({ request, env }) {
  const db = env.DB;
  if (!db) return json34({ error: "no-db" }, 503);
  await table2(db);
  const u = new URL(request.url);
  if (request.method === "GET") {
    const ts = String(u.searchParams.get("t") || "").split(",").filter((x) => /^[A-Za-z0-9]{20,40}$/.test(x)).slice(0, 10);
    const out2 = [];
    for (const t2 of ts) {
      const r = await db.prepare("SELECT * FROM ideas WHERE th = ?").bind(await sha14(t2)).first();
      out2.push(r ? Object.assign({ t: t2 }, view(r)) : { t: t2, st: "gone" });
    }
    return json34({ items: out2, coupon: COUPON });
  }
  if (request.method !== "POST") return json34({ error: "bad" }, 405);
  let b = {};
  try {
    const t2 = await request.text();
    if (t2.length > 8e3) return json34({ error: "big" }, 413);
    b = JSON.parse(t2);
  } catch (e) {
    return json34({ error: "bad" }, 400);
  }
  if (b.admin !== void 0) {
    if (!env.ADMIN_KEY) return json34({ error: "setup" }, 503);
    if (await tooMany12(db, await ipKey6(request, "ideaadm"), 60, 3600)) return json34({ error: "slow" }, 429);
    if (!same4(b.admin, env.ADMIN_KEY)) return json34({ error: "key" }, 403);
    if (b.id && (b.st === "ok" || b.st === "no" || b.st === "new")) {
      const code = b.st === "ok" ? "SB-" + rnd7(6, "23456789ABCDEFGHJKMNPQRSTUVWXYZ") : null;
      await db.prepare("UPDATE ideas SET st = ?, code = COALESCE(code, ?) WHERE id = ?").bind(b.st, code, String(b.id)).run();
    }
    const { results } = await db.prepare("SELECT id, kind, text, at, st, code, used FROM ideas ORDER BY at DESC LIMIT 200").all();
    return json34({ items: results || [] });
  }
  if (b.use) {
    if (!env.COUPON_PIN) return json34({ error: "setup" }, 503);
    if (await tooMany12(db, await ipKey6(request, "ideapin"), 10, 3600)) return json34({ error: "slow" }, 429);
    if (!same4(b.pin, env.COUPON_PIN)) return json34({ error: "pin" }, 403);
    const r = await db.prepare("SELECT * FROM ideas WHERE th = ?").bind(await sha14(b.use)).first();
    if (!r || r.st !== "ok") return json34({ error: "nocoupon" }, 404);
    if (r.used) return json34({ error: "used", used: r.used }, 409);
    if (view(r).expired) return json34({ error: "expired" }, 410);
    await db.prepare("UPDATE ideas SET used = ? WHERE id = ? AND used IS NULL").bind(Date.now(), r.id).run();
    return json34({ ok: true });
  }
  const text = String(b.text || "").replace(/\s+/g, " ").trim().slice(0, 1e3);
  const kind = ["better", "idea", "bug"].includes(b.kind) ? b.kind : "idea";
  if (text.length < 10) return json34({ error: "short" }, 400);
  if (isBad4({ text })) return json34({ error: "bad-content" }, 422);
  if (await tooMany12(db, await ipKey6(request, "idea"), 5, 86400)) return json34({ error: "slow" }, 429);
  const t = rnd7(28, "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789");
  const id = rnd7(10, "abcdefghijkmnopqrstuvwxyz23456789");
  await db.prepare("INSERT INTO ideas (id, th, kind, text, at) VALUES (?, ?, ?, ?, ?)").bind(id, await sha14(t), kind, text, Date.now()).run();
  return json34({ ok: true, t });
}
__name(onRequest23, "onRequest23");
__name2(onRequest23, "onRequest");
var json35 = /* @__PURE__ */ __name2((o, s3 = 200) => new Response(JSON.stringify(o), { status: s3, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } }), "json");
var clean14 = /* @__PURE__ */ __name2((v, n) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n), "clean");
var digits = /* @__PURE__ */ __name2((v) => String(v || "").replace(/\D/g, ""), "digits");
var rand4 = /* @__PURE__ */ __name2((n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase(), "rand");
async function keyB64(env) {
  if (env.ORDER_DATA_KEY) return env.ORDER_DATA_KEY;
  if (!env.VIDEO) return null;
  const o = await env.VIDEO.get("secret/order-data-key");
  if (o) return (await o.text()).trim();
  const k = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
  await env.VIDEO.put("secret/order-data-key", k, { onlyIf: { etagDoesNotMatch: "*" } }).catch(() => {
  });
  const again = await env.VIDEO.get("secret/order-data-key");
  return again ? (await again.text()).trim() : null;
}
__name(keyB64, "keyB64");
__name2(keyB64, "keyB64");
async function getKey(env) {
  const b64 = await keyB64(env);
  if (!b64) return null;
  try {
    const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    if (raw.length !== 32) return null;
    return await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
  } catch (e) {
    return null;
  }
}
__name(getKey, "getKey");
__name2(getKey, "getKey");
async function seal(k, v) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, new TextEncoder().encode(JSON.stringify(v))));
  const a = new Uint8Array(12 + ct.length);
  a.set(iv);
  a.set(ct, 12);
  return btoa(String.fromCharCode(...a));
}
__name(seal, "seal");
__name2(seal, "seal");
async function unseal(k, v) {
  const a = Uint8Array.from(atob(v), (c) => c.charCodeAt(0));
  const p = await crypto.subtle.decrypt({ name: "AES-GCM", iv: a.slice(0, 12) }, k, a.slice(12));
  return JSON.parse(new TextDecoder().decode(p));
}
__name(unseal, "unseal");
__name2(unseal, "unseal");
async function ensure6(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS kimchi_orders (id TEXT PRIMARY KEY, uid INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL, created INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'new')").run();
  try {
    await db.prepare("ALTER TABLE kimchi_orders ADD COLUMN uid INTEGER NOT NULL DEFAULT 0").run();
  } catch (e) {
  }
  try {
    await db.prepare("ALTER TABLE kimchi_orders ADD COLUMN track TEXT NOT NULL DEFAULT ''").run();
  } catch (e) {
  }
}
__name(ensure6, "ensure6");
__name2(ensure6, "ensure");
var statuses = ["new", "paid", "preparing", "shipped", "done", "canceled"];
async function onRequest24({ request, env }) {
  if (request.method !== "POST") return json35({ error: "method" }, 405);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json35({ error: "origin" }, 403);
  if (!env.DB) return json35({ error: "no-db" }, 503);
  await ensure6(env.DB);
  let b = {};
  try {
    const raw = await request.text();
    if (raw.length > 16e3) return json35({ error: "large" }, 413);
    b = JSON.parse(raw);
  } catch (e) {
    return json35({ error: "bad" }, 400);
  }
  const user = await currentUser(request, env.DB);
  const kimchiAdmins = String(env.SAVA_ADMIN_UID || "").replace(/["'\s]/g, "").split(",").concat(String(env.SAVA_KIMCHI_ADMINS || "").split(",")).map(function(s3) {
    return String(s3 || "").trim();
  }).filter(Boolean);
  const owner = !!user && String(env.SAVA_ADMIN_UID || "").replace(/["'\s]/g, "").split(",").map(function(x) {
    return x.trim();
  }).filter(Boolean).indexOf(String(user.id)) >= 0;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS kimchi_admins (uid TEXT PRIMARY KEY, name TEXT, added INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS kimchi_invites (code TEXT PRIMARY KEY, expires INTEGER NOT NULL, used_by TEXT)").run();
  let admin = !!user && kimchiAdmins.indexOf(String(user.id)) >= 0;
  if (user && !admin) {
    const r = await env.DB.prepare("SELECT uid FROM kimchi_admins WHERE uid=?").bind(String(user.id)).first();
    admin = !!r;
  }
  if (b.action === "join") {
    if (!user) return json35({ error: "login" }, 401);
    const code = clean14(b.code, 40).toUpperCase();
    const r = code && await env.DB.prepare("SELECT code,expires,used_by FROM kimchi_invites WHERE code=?").bind(code).first();
    if (admin) return json35({ ok: true, already: true });
    if (!r || r.used_by || r.expires < Date.now()) return json35({ error: "invite" }, 400);
    await env.DB.prepare("INSERT OR REPLACE INTO kimchi_admins (uid,name,added) VALUES (?,?,?)").bind(String(user.id), clean14(user.alias || user.nick || "", 20), Date.now()).run();
    await env.DB.prepare("UPDATE kimchi_invites SET used_by=? WHERE code=?").bind(String(user.id), code).run();
    return json35({ ok: true });
  }
  if (b.action === "create") {
    const k = await getKey(env);
    if (!k) return json35({ error: "setup" }, 503);
    if (!b.agree) return json35({ error: "agree" }, 400);
    try {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))").run();
      const ip = request.headers.get("cf-connecting-ip") || "x", h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ko|" + ip)))].slice(0, 10).map((x) => x.toString(16).padStart(2, "0")).join("");
      const day = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), kk = "kimchi:" + h;
      const r = await env.DB.prepare("SELECT n FROM blog_use WHERE k=? AND day=?").bind(kk, day).first();
      if (r && r.n >= 10) return json35({ error: "limit" }, 429);
      await env.DB.prepare("INSERT INTO blog_use (k,day,n) VALUES (?,?,1) ON CONFLICT(k,day) DO UPDATE SET n=n+1").bind(kk, day).run();
    } catch (e) {
    }
    const o = b.order || {}, order = { buyer: clean14(o.buyer, 40), phone: clean14(o.phone, 30), orderType: o.orderType === "\uC120\uBB3C \uBCF4\uB0B4\uAE30" ? "\uC120\uBB3C \uBCF4\uB0B4\uAE30" : "\uC6B0\uB9AC \uC9D1 \uBC1B\uAE30", recipient: clean14(o.recipient, 40), recipientPhone: clean14(o.recipientPhone, 30), address: clean14(o.address, 300), giftMessage: clean14(o.giftMessage, 300), memo: clean14(o.memo, 300), payment: clean14(o.payment, 120), quantity: Math.max(1, Math.min(50, Number(o.quantity) || 1)) };
    order.amount = order.quantity * 6e4;
    if (!order.buyer || digits(order.phone).length < 9 || !order.address || order.orderType === "\uC120\uBB3C \uBCF4\uB0B4\uAE30" && (!order.recipient || digits(order.recipientPhone).length < 9)) return json35({ error: "required" }, 400);
    const now = Date.now(), id = "YK-" + rand4(5);
    await env.DB.prepare("INSERT INTO kimchi_orders (id,uid,data,created,status) VALUES (?,?,?,?,?)").bind(id, user ? user.id : 0, await seal(k, order), now, "new").run();
    return json35({ ok: true, orderNo: id, created: now, order, status: "new" });
  }
  if (b.action === "lookup") {
    const k = await getKey(env);
    if (!k) return json35({ error: "setup" }, 503);
    const id = clean14(b.orderNo, 30), phone = digits(b.phone);
    if (!id || phone.length < 9) return json35({ error: "required" }, 400);
    const r = await env.DB.prepare("SELECT id,data,created,status,track FROM kimchi_orders WHERE id=?").bind(id).first();
    if (!r) return json35({ error: "not-found" }, 404);
    let o;
    try {
      o = await unseal(k, r.data);
    } catch (e) {
      return json35({ error: "not-found" }, 404);
    }
    if (digits(o.phone) !== phone) return json35({ error: "not-found" }, 404);
    return json35({ ok: true, item: { id: r.id, created: r.created, status: r.status, track: r.track || "", order: { buyer: o.buyer, orderType: o.orderType, quantity: o.quantity, amount: o.amount, recipient: o.recipient, address: o.address } } });
  }
  if (b.action === "mine") {
    if (!user) return json35({ ok: true, items: [], login: 0 });
    const k = await getKey(env);
    if (!k) return json35({ error: "setup" }, 503);
    const { results } = await env.DB.prepare("SELECT id,data,created,status,track FROM kimchi_orders WHERE uid=? ORDER BY created DESC LIMIT 50").bind(user.id).all();
    const items2 = [];
    for (const r of results || []) {
      try {
        const o = await unseal(k, r.data);
        items2.push({ id: r.id, created: r.created, status: r.status, track: r.track || "", order: { buyer: o.buyer, orderType: o.orderType, quantity: o.quantity, amount: o.amount, recipient: o.recipient, address: o.address } });
      } catch (e) {
      }
    }
    return json35({ ok: true, items: items2, login: 1 });
  }
  if (!admin) return json35({ error: "forbidden" }, 403);
  if (b.action === "list") {
    const k = await getKey(env);
    if (!k) return json35({ error: "setup" }, 503);
    const { results } = await env.DB.prepare("SELECT id,data,created,status,track FROM kimchi_orders ORDER BY created DESC LIMIT 500").all();
    const items2 = [];
    for (const r of results || []) {
      try {
        items2.push({ id: r.id, created: r.created, status: r.status, track: r.track || "", order: await unseal(k, r.data) });
      } catch (e) {
      }
    }
    return json35({ ok: true, items: items2, owner });
  }
  if (b.action === "invite" || b.action === "admins" || b.action === "removeAdmin") {
    if (!owner) return json35({ error: "forbidden" }, 403);
    if (b.action === "invite") {
      const code = rand4(6);
      await env.DB.prepare("INSERT INTO kimchi_invites (code,expires) VALUES (?,?)").bind(code, Date.now() + 3 * 864e5).run();
      return json35({ ok: true, code, link: new URL(request.url).origin + "/app/orders/?join=" + code });
    }
    if (b.action === "admins") {
      const { results } = await env.DB.prepare("SELECT uid,name,added FROM kimchi_admins ORDER BY added").all();
      return json35({ ok: true, items: results || [] });
    }
    await env.DB.prepare("DELETE FROM kimchi_admins WHERE uid=?").bind(clean14(b.uid, 30)).run();
    return json35({ ok: true });
  }
  if (b.action === "track") {
    const c = clean14(b.courier, 20), num4 = String(b.num || "").replace(/[^0-9A-Za-z-]/g, "").slice(0, 30);
    const id = clean14(b.id, 40);
    if (!num4) {
      await env.DB.prepare("UPDATE kimchi_orders SET track='' WHERE id=?").bind(id).run();
      return json35({ ok: true });
    }
    await env.DB.prepare("UPDATE kimchi_orders SET track=?, status=CASE WHEN status IN ('new','paid','preparing') THEN 'shipped' ELSE status END WHERE id=?").bind(c + "|" + num4, id).run();
    return json35({ ok: true });
  }
  if (b.action === "status") {
    if (!statuses.includes(b.status)) return json35({ error: "status" }, 400);
    await env.DB.prepare("UPDATE kimchi_orders SET status=? WHERE id=?").bind(b.status, clean14(b.id, 40)).run();
    return json35({ ok: true });
  }
  return json35({ error: "bad-action" }, 400);
}
__name(onRequest24, "onRequest24");
__name2(onRequest24, "onRequest");
function json36(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store" } });
}
__name(json36, "json36");
__name2(json36, "json");
async function ledgerTable(db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS ledger (uid TEXT PRIMARY KEY, d TEXT NOT NULL, at INTEGER NOT NULL)").run();
}
__name(ledgerTable, "ledgerTable");
__name2(ledgerTable, "ledgerTable");
function num3(v) {
  const n = Math.round(+v || 0);
  return n > 0 && n < 1e12 ? n : "";
}
__name(num3, "num3");
__name2(num3, "num");
function cleanDay(v) {
  if (!v || typeof v !== "object") return null;
  const t = Math.min(Math.max(+v.t || 0, 0), Date.now() + 864e5);
  return { s: num3(v.s), e: num3(v.e), m: String(v.m == null ? "" : v.m).replace(/[\u0000-\u0008\u000b-\u001f]/g, "").slice(0, 300), t };
}
__name(cleanDay, "cleanDay");
__name2(cleanDay, "cleanDay");
function merge(a, b) {
  const out2 = {};
  for (const k of Object.keys(a || {})) if (/^\d{8}$/.test(k)) {
    const v = cleanDay(a[k]);
    if (v) out2[k] = v;
  }
  for (const k of Object.keys(b || {})) {
    if (!/^\d{8}$/.test(k)) continue;
    const v = cleanDay(b[k]);
    if (!v) continue;
    if (!out2[k] || v.t >= out2[k].t) out2[k] = v;
  }
  return out2;
}
__name(merge, "merge");
__name2(merge, "merge");
async function onRequest25({ request, env }) {
  const db = env.DB;
  if (!db) return json36({ error: "no-db" }, 503);
  const me = await currentUser(request, db).catch(() => null);
  if (!me) return json36({ login: 0 });
  await ledgerTable(db);
  const uid = String(me.id);
  const row = await db.prepare("SELECT d, at FROM ledger WHERE uid = ?").bind(uid).first();
  let cur = {};
  try {
    cur = row ? JSON.parse(row.d) : {};
  } catch (e) {
    cur = {};
  }
  const nick = me.alias || me.nick || "";
  if (request.method === "GET") return json36({ login: 1, nick, data: cur, at: row ? row.at : 0 });
  if (request.method !== "POST") return json36({ error: "bad" }, 405);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json36({ error: "origin" }, 403);
  let b = {};
  try {
    const t = await request.text();
    if (t.length > 4e5) return json36({ error: "big" }, 413);
    b = JSON.parse(t);
  } catch (e) {
    return json36({ error: "bad" }, 400);
  }
  const all2 = merge(cur, b.data);
  const keys = Object.keys(all2).sort();
  if (keys.length > 4e3) for (const k of keys.slice(0, keys.length - 4e3)) delete all2[k];
  const now = Date.now();
  await db.prepare("INSERT INTO ledger (uid, d, at) VALUES (?, ?, ?) ON CONFLICT(uid) DO UPDATE SET d = excluded.d, at = excluded.at").bind(uid, JSON.stringify(all2), now).run();
  return json36({ login: 1, nick, data: all2, at: now });
}
__name(onRequest25, "onRequest25");
__name2(onRequest25, "onRequest");
function json37(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store" } });
}
__name(json37, "json37");
__name2(json37, "json");
function decodeCard(d) {
  try {
    let b64 = String(d).replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0))));
  } catch (e) {
    return null;
  }
}
__name(decodeCard, "decodeCard");
__name2(decodeCard, "decodeCard");
function kday4(t) {
  return new Date((t || Date.now()) + 9 * 36e5).toISOString().slice(0, 10);
}
__name(kday4, "kday4");
__name2(kday4, "kday");
async function safeAll(db, sql, ...args) {
  try {
    return (await db.prepare(sql).bind(...args).all()).results || [];
  } catch (e) {
    return [];
  }
}
__name(safeAll, "safeAll");
__name2(safeAll, "safeAll");
async function onRequest26({ request, env }) {
  const db = env.DB;
  if (!db) return json37({ error: "no-db" }, 503);
  const me = await currentUser(request, db).catch(() => null);
  if (!me) return json37({ login: 0, cards: [], posts: [] });
  const uid = String(me.id);
  if (request.method === "GET") {
    const rows = await safeAll(db, "SELECT c.id, c.d, c.created FROM card_owner o JOIN cards c ON c.id = o.id WHERE o.uid = ? ORDER BY c.created DESC LIMIT 100", uid);
    const ids = rows.map((r) => r.id);
    const stat = {};
    if (ids.length) {
      const weekAgo = kday4(Date.now() - 6 * 864e5);
      const qs = ids.map(() => "?").join(",");
      const st = await safeAll(db, `SELECT cid, day, ev, n FROM card_stats WHERE cid IN (${qs})`, ...ids);
      for (const s3 of st) {
        const o = stat[s3.cid] || (stat[s3.cid] = { view: 0, week: 0, act: 0 });
        if (s3.ev === "view") {
          o.view += s3.n;
          if (s3.day >= weekAgo) o.week += s3.n;
        } else if (["call", "map", "kakaomap", "navermap", "googlemap", "reserve", "rsvp", "save"].includes(s3.ev)) o.act += s3.n;
      }
    }
    const blocked = new Set((await safeAll(db, ids.length ? `SELECT cid FROM blocked WHERE cid IN (${ids.map(() => "?").join(",")})` : "SELECT cid FROM blocked WHERE 0", ...ids)).map((r) => r.cid));
    const cards = [];
    for (const r of rows) {
      const o = decodeCard(r.d);
      if (!o) continue;
      cards.push({
        id: r.id,
        d: r.d,
        at: r.created,
        title: String(o.title || "").slice(0, 60),
        subtitle: String(o.subtitle || "").slice(0, 80),
        image: String(o.image || "").slice(0, 300),
        design: String(o.design || "").slice(0, 40),
        stat: stat[r.id] || { view: 0, week: 0, act: 0 },
        blocked: blocked.has(r.id) ? 1 : 0
      });
    }
    const pr = await safeAll(db, "SELECT ind, n, d, at FROM blog_posts WHERE uid = ? ORDER BY at DESC LIMIT 200", uid);
    const posts = pr.map((r) => {
      let p = {};
      try {
        p = JSON.parse(r.d) || {};
      } catch (e) {
      }
      const bits = [];
      (/* @__PURE__ */ __name2(/* @__PURE__ */ __name((function walk(x) {
        if (bits.length > 12) return;
        if (typeof x === "string") {
          if (/[가-힣]|\s/.test(x)) bits.push(x);
        } else if (Array.isArray(x)) x.forEach(walk);
        else if (x && typeof x === "object") Object.keys(x).forEach((k) => walk(x[k]));
      }), "walk"), "walk"))(typeof p.edited === "string" && p.edited ? p.edited : p.blocks || p.body || "");
      const body4 = bits.join(" ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      return { ind: r.ind, n: r.n, at: r.at, title: String(p.title || p.t || "").slice(0, 80), peek: body4.slice(0, 70) };
    });
    return json37({ login: 1, user: { id: me.id, nick: me.alias || me.nick || "\uC2F8\uBC14 \uCE5C\uAD6C" }, cards, posts });
  }
  if (request.method !== "POST") return json37({ error: "bad" }, 405);
  let b = {};
  try {
    const t = await request.text();
    if (t.length > 2e3) return json37({ error: "big" }, 413);
    b = JSON.parse(t);
  } catch (e) {
    return json37({ error: "bad" }, 400);
  }
  if (b.op === "delcard") {
    const id = String(b.id || "").replace(/[^0-9A-Za-z]/g, "").slice(0, 16);
    const own = id && await db.prepare("SELECT 1 AS x FROM card_owner WHERE id = ? AND uid = ?").bind(id, uid).first();
    if (!own) return json37({ error: "not-owner" }, 403);
    await db.prepare("DELETE FROM cards WHERE id = ?").bind(id).run();
    await db.prepare("DELETE FROM card_owner WHERE id = ?").bind(id).run();
    try {
      await db.prepare("DELETE FROM card_stats WHERE cid = ?").bind(id).run();
    } catch (e) {
    }
    return json37({ ok: 1 });
  }
  if (b.op === "delpost") {
    const ind3 = String(b.ind || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 24), n = parseInt(b.n, 10);
    if (!ind3 || !(n > 0)) return json37({ error: "bad" }, 400);
    try {
      await db.prepare("DELETE FROM blog_posts WHERE uid = ? AND ind = ? AND n = ?").bind(uid, ind3, n).run();
    } catch (e) {
    }
    return json37({ ok: 1 });
  }
  return json37({ error: "bad" }, 400);
}
__name(onRequest26, "onRequest26");
__name2(onRequest26, "onRequest");
function json38(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store" } });
}
__name(json38, "json38");
__name2(json38, "json");
var ind2 = /* @__PURE__ */ __name2((s3) => String(s3 || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 24), "ind");
async function onRequest27({ request, env }) {
  const db = env.DB;
  if (!db) return json38({ error: "no-db" }, 503);
  const me = await currentUser(request, db).catch(() => null);
  if (!me) return json38({ login: 0, posts: {} });
  await db.prepare("CREATE TABLE IF NOT EXISTS blog_posts (uid TEXT NOT NULL, ind TEXT NOT NULL, n INTEGER NOT NULL, d TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (uid, ind, n))").run();
  const uid = String(me.id);
  if (request.method === "GET") {
    const i2 = ind2(new URL(request.url).searchParams.get("ind"));
    const rs = await db.prepare("SELECT n, d, at FROM blog_posts WHERE uid = ? AND ind = ? ORDER BY n").bind(uid, i2).all();
    const posts = {};
    for (const r of rs.results || []) {
      try {
        posts[r.n] = Object.assign(JSON.parse(r.d), { at: r.at });
      } catch (e) {
      }
    }
    return json38({ login: 1, posts });
  }
  if (request.method !== "PUT") return json38({ error: "bad" }, 400);
  const t = await request.text();
  if (t.length > 2e5) return json38({ error: "big" }, 413);
  let b;
  try {
    b = JSON.parse(t);
  } catch (e) {
    return json38({ error: "bad" }, 400);
  }
  const i = ind2(b.ind);
  if (!i) return json38({ error: "bad" }, 400);
  const P = b.posts && typeof b.posts === "object" ? b.posts : {};
  const cnt = await db.prepare("SELECT COUNT(*) AS c FROM blog_posts WHERE uid = ?").bind(uid).first();
  let saved = 0;
  for (const k of Object.keys(P).slice(0, 30)) {
    const n = parseInt(k, 10);
    if (!(n > 0 && n < 1e3)) continue;
    const p = P[k];
    if (p === null) {
      await db.prepare("DELETE FROM blog_posts WHERE uid = ? AND ind = ? AND n = ?").bind(uid, i, n).run();
      continue;
    }
    if (cnt && cnt.c > 600) return json38({ error: "full" }, 409);
    const d = JSON.stringify(p);
    if (d.length > 4e4) continue;
    const at = Math.min(Date.now(), +p.at || Date.now());
    await db.prepare("INSERT INTO blog_posts (uid, ind, n, d, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(uid, ind, n) DO UPDATE SET d = excluded.d, at = excluded.at WHERE excluded.at >= blog_posts.at").bind(uid, i, n, d, at).run();
    saved++;
  }
  return json38({ ok: 1, saved });
}
__name(onRequest27, "onRequest27");
__name2(onRequest27, "onRequest");
var BAD8 = [/카지노/, /바카라/, /슬롯\s*머신/, /온라인\s*슬롯/, /토토\s*사이트/, /먹튀/, /사설\s*토토/, /도박/, /베팅|배팅/, /급전/, /작업\s*대출/, /무직자\s*대출/, /당일\s*대출/, /신불자\s*대출/, /조건\s*만남/, /출장\s*(안마|마사지)/, /오피\s*(걸|방)/, /비아그라|시알리스/, /필로폰|대마초|마약\s*판매/, /리딩\s*방/, /(수익|원금)\s*보장/, /불법\s*(자금|환전)/, /t\.me\//i, /bit\.ly|tinyurl|han\.gl|me2\.kr|url\.kr|t\.ly\//i];
function textOf6(o, out2) {
  out2 = out2 || [];
  if (typeof o === "string") out2.push(o);
  else if (Array.isArray(o)) o.forEach((x) => textOf6(x, out2));
  else if (o && typeof o === "object") Object.keys(o).forEach((k) => textOf6(o[k], out2));
  return out2;
}
__name(textOf6, "textOf6");
__name2(textOf6, "textOf");
function isBad5(obj) {
  const t = textOf6(obj).join(" ").replace(/\s+/g, " ");
  return BAD8.some((r) => r.test(t));
}
__name(isBad5, "isBad5");
__name2(isBad5, "isBad");
async function isBlocked3(db, cid) {
  try {
    await db.prepare("CREATE TABLE IF NOT EXISTS blocked (cid TEXT PRIMARY KEY, why TEXT, at INTEGER)").run();
    return !!await db.prepare("SELECT 1 AS x FROM blocked WHERE cid = ?").bind(cid).first();
  } catch (e) {
    return false;
  }
}
__name(isBlocked3, "isBlocked3");
__name2(isBlocked3, "isBlocked");
function decodeCard2(str) {
  try {
    let b64 = String(str).replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64), bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const o = JSON.parse(new TextDecoder().decode(bytes));
    return o && typeof o === "object" ? o : null;
  } catch (e) {
    return null;
  }
}
__name(decodeCard2, "decodeCard2");
__name2(decodeCard2, "decodeCard");
var clip = /* @__PURE__ */ __name2((s3, n) => String(s3 == null ? "" : s3).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n), "clip");
function rewrite(res, og) {
  const type = res.headers.get("content-type") || "";
  if (!/text\/html/.test(type)) return res;
  const set = /* @__PURE__ */ __name2((prop) => ({ element(el) {
    if (og[prop] === null) el.remove();
    else if (og[prop] != null) el.setAttribute("content", String(og[prop]));
  } }), "set");
  const out2 = new HTMLRewriter().on('meta[property="og:title"]', set("title")).on('meta[property="og:description"]', set("desc")).on('meta[property="og:image"]', set("image")).on('meta[property="og:image:width"]', set("w")).on('meta[property="og:image:height"]', set("h")).on("title", { element(el) {
    if (og.title) el.setInnerContent(og.title + " \xB7 \uC2F8\uBC14");
  } }).transform(res);
  const h = new Headers(out2.headers);
  h.set("cache-control", "no-cache");
  return new Response(out2.body, { status: out2.status, headers: h });
}
__name(rewrite, "rewrite");
__name2(rewrite, "rewrite");
async function onRequest28({ request, env }) {
  const res = await env.ASSETS.fetch(request);
  const u = new URL(request.url);
  let d = u.searchParams.get("d");
  const s3 = u.searchParams.get("s");
  if (!d && s3 && env.DB) {
    try {
      const row = await env.DB.prepare("SELECT d FROM cards WHERE id = ?").bind(s3.replace(/[^0-9A-Za-z]/g, "").slice(0, 16)).first();
      d = row && row.d;
    } catch (e) {
    }
  }
  const c = d && decodeCard2(d);
  if (c) {
    let cid = s3 ? s3.replace(/[^0-9A-Za-z]/g, "").slice(0, 16) : "";
    if (!cid && d) {
      const ABC9 = "0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
      const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(d)));
      for (let i = 0; i < 9; i++) cid += ABC9[h[i] % ABC9.length];
    }
    if (isBad5(c) || env.DB && cid && await isBlocked3(env.DB, cid)) return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>\uBCFC \uC218 \uC5C6\uB294 \uCE74\uB4DC \xB7 \uC2F8\uBC14</title><body style="font-family:sans-serif;text-align:center;padding:60px 20px;color:#333"><div style="font-size:48px">\u{1F352}</div><h2>\uC774 \uCE74\uB4DC\uB294 \uBCFC \uC218 \uC5C6\uC5B4\uC694</h2><p>\uC2F8\uBC14 \uC774\uC6A9 \uADDC\uCE59\uC5D0 \uB9DE\uC9C0 \uC54A\uAC70\uB098 \uC2E0\uACE0\uB41C \uB0B4\uC6A9\uC774\uC5D0\uC694.</p><p><a href="/app/" style="color:#97090E;font-weight:800">\uC2F8\uBC14\uB85C \uAC00\uAE30</a></p></body>', { status: 451, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  }
  if (!c || !c.title) return res;
  const own = /^\/(img|pics)\//.test(c.image || "") ? "https://sava.kr" + c.image : "";
  const dz = String(c.design || ""), tpl = "https://sava.kr/img/" + (c.shopq || /^shop-|^(restaurant|cafe|beauty|shop|academy|tutor)-/.test(dz) ? "card-share-shop" : c.meet || /^(meet|club|alumni|party|event)-/.test(dz) ? "card-share-meet" : "card-share") + ".jpg?v=1";
  const img = /^https:\/\//.test(c.og || "") ? c.og : /^https:\/\//.test(c.image || "") ? c.image : own || tpl || null;
  return rewrite(res, { title: clip(c.title, 60), desc: clip(c.subtitle || "\uB20C\uB7EC\uC11C \uC2F8\uBC14\uCE74\uB4DC\uB97C \uC5F4\uC5B4\uBCF4\uC138\uC694", 80), image: img || void 0, w: img ? null : void 0, h: img ? null : void 0 });
}
__name(onRequest28, "onRequest28");
__name2(onRequest28, "onRequest");
var BAD9 = [/카지노/, /바카라/, /슬롯\s*머신/, /온라인\s*슬롯/, /토토\s*사이트/, /먹튀/, /사설\s*토토/, /도박/, /베팅|배팅/, /급전/, /작업\s*대출/, /무직자\s*대출/, /당일\s*대출/, /신불자\s*대출/, /조건\s*만남/, /출장\s*(안마|마사지)/, /오피\s*(걸|방)/, /비아그라|시알리스/, /필로폰|대마초|마약\s*판매/, /리딩\s*방/, /(수익|원금)\s*보장/, /불법\s*(자금|환전)/, /t\.me\//i, /bit\.ly|tinyurl|han\.gl|me2\.kr|url\.kr|t\.ly\//i];
function textOf7(o, out2) {
  out2 = out2 || [];
  if (typeof o === "string") out2.push(o);
  else if (Array.isArray(o)) o.forEach((x) => textOf7(x, out2));
  else if (o && typeof o === "object") Object.keys(o).forEach((k) => textOf7(o[k], out2));
  return out2;
}
__name(textOf7, "textOf7");
__name2(textOf7, "textOf");
function isBad6(obj) {
  const t = textOf7(obj).join(" ").replace(/\s+/g, " ");
  return BAD9.some((r) => r.test(t));
}
__name(isBad6, "isBad6");
__name2(isBad6, "isBad");
function decodeCard3(str) {
  try {
    let b64 = String(str).replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bin = atob(b64), bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const o = JSON.parse(new TextDecoder().decode(bytes));
    return o && typeof o === "object" ? o : null;
  } catch (e) {
    return null;
  }
}
__name(decodeCard3, "decodeCard3");
__name2(decodeCard3, "decodeCard");
var clip2 = /* @__PURE__ */ __name2((s3, n) => String(s3 == null ? "" : s3).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n), "clip");
function rewrite2(res, og) {
  const type = res.headers.get("content-type") || "";
  if (!/text\/html/.test(type)) return res;
  const set = /* @__PURE__ */ __name2((prop) => ({ element(el) {
    if (og[prop] === null) el.remove();
    else if (og[prop] != null) el.setAttribute("content", String(og[prop]));
  } }), "set");
  const out2 = new HTMLRewriter().on('meta[property="og:title"]', set("title")).on('meta[property="og:description"]', set("desc")).on('meta[property="og:image"]', set("image")).on('meta[property="og:image:width"]', set("w")).on('meta[property="og:image:height"]', set("h")).on("title", { element(el) {
    if (og.title) el.setInnerContent(og.title + " \xB7 \uC2F8\uBC14");
  } }).transform(res);
  const h = new Headers(out2.headers);
  h.set("cache-control", "no-cache");
  return new Response(out2.body, { status: out2.status, headers: h });
}
__name(rewrite2, "rewrite2");
__name2(rewrite2, "rewrite");
var IMG = "https://sava.kr/img/";
async function onRequest29({ request, env }) {
  const res = await env.ASSETS.fetch(request);
  const sp = new URL(request.url).searchParams, d = sp.get("d");
  if (!d && !sp.get("s")) return rewrite2(res, { title: "\u{1F4CD} \uC5B4\uB514\uC57C", desc: "\uC548\uBD80 \uBB3B\uACE0, \uC704\uCE58\uB85C \uB2F5\uC7A5\uBC1B\uC544\uC694 \xB7 \uB20C\uB7EC\uC11C \uC5F4\uAE30", image: IMG + "eodiya-app.png?v=1", w: 1e3, h: 600 });
  const c = d && decodeCard3(d);
  if (!c) return res;
  if (isBad6(c)) return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>\uBCFC \uC218 \uC5C6\uB294 \uBA54\uC2DC\uC9C0 \xB7 \uC2F8\uBC14</title><body style="font-family:sans-serif;text-align:center;padding:60px 20px;color:#333"><div style="font-size:48px">\u{1F352}</div><h2>\uC774 \uBA54\uC2DC\uC9C0\uB294 \uBCFC \uC218 \uC5C6\uC5B4\uC694</h2><p>\uC2F8\uBC14 \uC774\uC6A9 \uADDC\uCE59\uC5D0 \uB9DE\uC9C0 \uC54A\uB294 \uB0B4\uC6A9\uC774\uC5D0\uC694.</p><p><a href="/app/" style="color:#97090E;font-weight:800">\uC2F8\uBC14\uB85C \uAC00\uAE30</a></p></body>', { status: 451, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  const from = clip2(c.from, 12), nim = from ? from + "\uB2D8\uC774 " : "";
  let og;
  if (c.m === "play") og = { title: (from ? from + ": " : "") + "\uCE5C\uAD6C\uC57C \uB180\uC790!", desc: clip2(c.act || "", 30) + " \xB7 \uB20C\uB7EC\uC11C \uB2F5\uC7A5\uD558\uAE30", image: IMG + "eodiya-play.png?v=4", w: 800, h: 800 };
  else if (c.m === "come") og = { title: c.here ? from ? nim + "\uC5EC\uAE30 \uC788\uB300\uC694" : "\uC5EC\uAE30\uC57C!" : from ? nim + "\uC5EC\uAE30\uC11C \uB9CC\uB098\uC7AC\uC694" : "\uC5EC\uAE30\uC11C \uB9CC\uB098!", desc: clip2(c.place && c.place.name || "\uB20C\uB7EC\uC11C \uC9C0\uB3C4 \uBCF4\uAE30", 40), image: IMG + "eodiya-here.png?v=6", w: 1e3, h: 600 };
  else {
    const q = Array.isArray(c.q) && c.q.length ? c.q.map((x) => clip2(x, 40)).join(" ") : "\uC5B4\uB514\uC57C?";
    const onlyWhere = q === "\uC5B4\uB514\uC57C?";
    og = { title: q, desc: (from ? from + "\uB2D8\uC774 \uBCF4\uB0C8\uC5B4\uC694 \xB7 " : "") + "\uB20C\uB7EC\uC11C \uB2F5\uC7A5\uD558\uAE30", image: IMG + (onlyWhere ? "eodiya-ask.png?v=7" : "eodiya-hi.png?v=1"), w: 1e3, h: 600 };
  }
  return rewrite2(res, og);
}
__name(onRequest29, "onRequest29");
__name2(onRequest29, "onRequest");
var BAD10 = [/카지노/, /바카라/, /도박/, /베팅|배팅/, /급전/, /조건\s*만남/, /필로폰|대마초|마약\s*판매/, /(수익|원금)\s*보장/, /t\.me\//i, /bit\.ly|tinyurl|han\.gl|me2\.kr|url\.kr|t\.ly\//i];
function textOf8(o, out2) {
  out2 = out2 || [];
  if (typeof o === "string") out2.push(o);
  else if (Array.isArray(o)) o.forEach((x) => textOf8(x, out2));
  else if (o && typeof o === "object") Object.keys(o).forEach((k) => textOf8(o[k], out2));
  return out2;
}
__name(textOf8, "textOf8");
__name2(textOf8, "textOf");
var isBad7 = /* @__PURE__ */ __name2((obj) => {
  const t = textOf8(obj).join(" ");
  return BAD10.some((r) => r.test(t));
}, "isBad");
function decodeCard4(str) {
  try {
    let b64 = String(str).replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const o = JSON.parse(new TextDecoder().decode(bytes));
    return o && typeof o === "object" ? o : null;
  } catch (e) {
    return null;
  }
}
__name(decodeCard4, "decodeCard4");
__name2(decodeCard4, "decodeCard");
var clip3 = /* @__PURE__ */ __name2((s3, n) => String(s3 == null ? "" : s3).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n), "clip");
async function onRequest30({ request, env }) {
  const res = await env.ASSETS.fetch(request);
  const d = new URL(request.url).searchParams.get("d");
  const c = d && decodeCard4(d);
  if (!c) return res;
  if (isBad7(c)) return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>\uBCFC \uC218 \uC5C6\uB294 \uBA54\uC2DC\uC9C0 \xB7 \uC2F8\uBC14</title><body style="font-family:sans-serif;text-align:center;padding:60px 20px"><div style="font-size:48px">\u{1F352}</div><h2>\uC774 \uBA54\uC2DC\uC9C0\uB294 \uBCFC \uC218 \uC5C6\uC5B4\uC694</h2></body>', { status: 451, headers: { "content-type": "text/html; charset=utf-8" } });
  const from = clip3(c.f, 12);
  const og = {
    title: clip3(c.q || "\uC774\uAC70 \uC5B4\uB54C?", 40),
    desc: (from ? from + (c.m === "re" ? "\uB2D8\uC758 \uB2F5\uC7A5 \xB7 " : "\uB2D8\uC774 \uBCF4\uB0C8\uC5B4\uC694 \xB7 ") : "") + clip3(c.t || "\uCFE0\uD321 \uC0C1\uD488", 50),
    image: /^https:\/\//.test(c.i || "") ? c.i : null
  };
  const type = res.headers.get("content-type") || "";
  if (!/text\/html/.test(type)) return res;
  const set = /* @__PURE__ */ __name2((k) => ({ element(el) {
    if (og[k]) el.setAttribute("content", og[k]);
  } }), "set");
  const out2 = new HTMLRewriter().on('meta[property="og:title"]', set("title")).on('meta[property="og:description"]', set("desc")).on('meta[property="og:image"]', set("image")).transform(res);
  const h = new Headers(out2.headers);
  h.set("cache-control", "no-cache");
  return new Response(out2.body, { status: out2.status, headers: h });
}
__name(onRequest30, "onRequest30");
__name2(onRequest30, "onRequest");
var OG = {
  letter: ["\u{1F48C} \uC624\uB298\uB3C4 \uC2F8\uBC14?", "\uB9E4\uC77C \uC544\uCE68 \uC4F8\uBAA8 \uC788\uB294 \uC815\uBCF4\uB9CC \uACE8\uB77C \uB4DC\uB824\uC694"],
  news: ["\u{1F5DE}\uFE0F \uC624\uB298\uC758 \uB274\uC2A4 \u2014 \uB300\uD45C\uB2D8 \uC544\uCE68 3\uC904", "\uC624\uB298 \uAF2D \uC54C\uC544\uC57C \uD560 \uB274\uC2A4\uB97C 3\uC904\uB85C"],
  wx: ["\u2600\uFE0F \uC624\uB298\uC758 \uB0A0\uC528 \xB7 \uBBF8\uC138\uBA3C\uC9C0", "\uB3D9\uB124 \uB0A0\uC528\uC640 \uBBF8\uC138\uBA3C\uC9C0, \uBB50 \uC785\uACE0 \uB098\uAC08\uC9C0\uAE4C\uC9C0"],
  google: ["\u{1F525} \uC9C0\uAE08 \uD55C\uAD6D \uC778\uAE30 \uAC80\uC0C9\uC5B4", "\uC9C0\uAE08 \uC0AC\uB78C\uB4E4\uC774 \uAC00\uC7A5 \uB9CE\uC774 \uCC3E\uB294 \uB9D0"],
  yt: ["\u25B6\uFE0F \uC720\uD29C\uBE0C \uC778\uAE30 \uB3D9\uC601\uC0C1", "\uC9C0\uAE08 \uD55C\uAD6D\uC5D0\uC11C \uAC00\uC7A5 \uB9CE\uC774 \uBCF4\uB294 \uC601\uC0C1"],
  naver: ["\u{1F7E2} \uB124\uC774\uBC84 \uBC14\uB85C\uAC00\uAE30", "\uB274\uC2A4\xB7\uB370\uC774\uD130\uB7A9\xB7\uC9C0\uB3C4\xB7\uB0A0\uC528"],
  world: ["\u{1F30F} \uC138\uACC4 \uBC29\uC1A1\uC744 \uD55C\uAD6D\uC5B4\uB85C", "BBC\xB7NHK\xB7\uC54C\uC790\uC9C0\uB77C \uB274\uC2A4\uB97C \uD55C\uAD6D\uC5B4 \uC81C\uBAA9\uC73C\uB85C"],
  biz: ["\u{1F514} \uB300\uD45C\uB2D8 \uD61C\uD0DD \uC54C\uB9AC\uBBF8", "\uC9C0\uAE08 \uC2E0\uCCAD\uD560 \uC218 \uC788\uB294 \uC815\uBD80 \uC9C0\uC6D0\uC0AC\uC5C5 \xB7 \uB9C8\uAC10 \uAC00\uAE4C\uC6B4 \uC21C"],
  minwon: ["\u{1F3DB}\uFE0F \uC138\uAE08\xB7\uBBFC\uC6D0 \uBC14\uB85C\uAC00\uAE30", "\uB2E4\uAC00\uC624\uB294 \uC2E0\uACE0 \uB9C8\uAC10\uACFC \uC790\uC8FC \uCC3E\uB294 \uBBFC\uC6D0"],
  sns: ["\u{1F4F1} SNS \uACC4\uC815 \uB9CC\uB4E4\uAE30 \uB530\uB77C\uD558\uAE30", "\uAD6C\uAE00 \uBA54\uC77C\uBD80\uD130 \uC778\uC2A4\uD0C0\xB7\uCE74\uD1A1 \uCC44\uB110\uAE4C\uC9C0 \uCC28\uB840\uB300\uB85C"],
  health: ["\u{1F48A} \uC624\uB298\uC758 \uAC74\uAC15 \uD55C\uB9C8\uB514", "\uC5B4\uB974\uC2E0\uC744 \uC704\uD55C \uB0A0\uB9C8\uB2E4 \uD55C \uAC00\uC9C0 \uAC74\uAC15 \uC2B5\uAD00"],
  senior: ["\u{1F381} \uC5B4\uB974\uC2E0 \uD61C\uD0DD \uBAA8\uC74C", "\uAE30\uCD08\uC5F0\uAE08\xB7\uB178\uC778\uC77C\uC790\uB9AC\xB7\uBCF5\uC9C0 \uD61C\uD0DD \uACF5\uC2DD \uCC3D\uAD6C"],
  insure: ["\u{1F6E1}\uFE0F \uB0B4 \uBCF4\uD5D8 \uC810\uAC80 \u2014 \uBCF4\uD5D8\uB8CC \uC0C8\uB294 \uACF3 \uCC3E\uAE30", "\uD30C\uB294 \uACF3 \uC544\uB2CC \uACF5\uC2DD \uAE30\uAD00 \uC870\uD68C + 5\uBD84 \uC810\uAC80 + AI \uBCF4\uC7A5 \uB0B4\uC5ED \uC815\uB9AC"],
  fest: ["\u{1F3AA} \uC804\uAD6D \uCD95\uC81C\xB7\uD589\uC0AC", "\uC9C0\uAE08 \uC5F4\uB9AC\uB294 \uCD95\uC81C\uC640 \uACE7 \uC5F4\uB9B4 \uCD95\uC81C (\uD55C\uAD6D\uAD00\uAD11\uACF5\uC0AC)"],
  near: ["\u{1F4CD} \uB0B4 \uC8FC\uBCC0 \uAC00\uBCFC \uACF3\xB7\uB9DB\uC9D1", "15km \uC548 \uAD00\uAD11\uC9C0\xB7\uB9DB\uC9D1\xB7\uC219\uC18C (\uD55C\uAD6D\uAD00\uAD11\uACF5\uC0AC)"],
  fx: ["\u{1F4B1} \uC624\uB298\uC758 \uD658\uC728", "\uB2EC\uB7EC\xB7\uC5D4\xB7\uC720\uB85C, \uC6D0\uD654\uB85C \uC5BC\uB9C8?"]
};
async function onRequest31({ request, env }) {
  const res = await env.ASSETS.fetch(request);
  const t = new URL(request.url).searchParams.get("t") || "";
  const og = OG[t];
  if (!og || !/text\/html/.test(res.headers.get("content-type") || "")) return res;
  const url2 = "https://sava.kr/today/?t=" + t;
  const set = /* @__PURE__ */ __name2((v) => ({ element(el) {
    el.setAttribute("content", v);
  } }), "set");
  return new HTMLRewriter().on('meta[property="og:title"]', set(og[0] + " \xB7 \uC2F8\uBC14")).on('meta[property="og:description"]', set(og[1])).on('meta[property="og:url"]', set(url2)).on("title", { element(el) {
    el.setInnerContent(og[0] + " \xB7 \uC2F8\uBC14");
  } }).transform(res);
}
__name(onRequest31, "onRequest31");
__name2(onRequest31, "onRequest");
var esc2 = /* @__PURE__ */ __name2((s3) => String(s3 == null ? "" : s3).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), "esc");
async function onRequest32(ctx) {
  const { request, env, params } = ctx;
  const slug = String(params.slug || "");
  if (request.method !== "GET" || !/^[a-z0-9-]{3,30}$/.test(slug) || RESERVED.indexOf(slug) > -1 || !env.DB) return ctx.next();
  const row = await getSite(env.DB, slug);
  if (!row) return ctx.next();
  let d;
  try {
    d = JSON.parse(row.d);
  } catch (e) {
    return ctx.next();
  }
  const origin = "https://sava.kr";
  const p0 = (d.photos || []).find((p) => p && p.u);
  const img = p0 ? origin + p0.u : origin + "/img/card-share-shop.jpg";
  const title = (d.name || "\uC2F8\uBC14 \uD648\uD398\uC774\uC9C0") + (d.kick ? " \u2014 " + d.kick : "");
  const desc = String(d.sub || d.band || "").replace(/\n/g, " ");
  const data = JSON.stringify(d).replace(/</g, "\\u003c");
  const html = `<!DOCTYPE html>
<html lang="ko"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc2(title)}</title>
<meta name="description" content="${esc2(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${origin}/${slug}">
<meta property="og:title" content="${esc2(title)}">
<meta property="og:description" content="${esc2(desc)}">
<meta property="og:image" content="${esc2(img)}">
<meta name="theme-color" content="#ffffff">
<link rel="stylesheet" href="/css/hp.css?v=4">
<link rel="stylesheet" href="/css/hpx.css?v=2">
<link rel="stylesheet" href="/css/hpf.css?v=3">
<link rel="stylesheet" href="/css/hpb.css?v=1">
</head><body class="hp-pub">
<div id="hp"></div>
<script>window.HP_ID=${JSON.stringify(slug)};window.HP_D=${data};<\/script>
<script src="/js/hp.js?v=5"><\/script>
<script src="/js/hpx.js?v=2"><\/script>
<script>SavaHP.publicPage(document.getElementById('hp'), window.HP_D, window.HP_ID);<\/script>
</body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
__name(onRequest32, "onRequest32");
__name2(onRequest32, "onRequest");
async function onRequest33(ctx) {
  const u = new URL(ctx.request.url);
  if (u.hostname !== "www.sava.kr") return ctx.next();
  const to = "https://sava.kr" + u.pathname + u.search;
  const acc = ctx.request.headers.get("accept") || "";
  if (ctx.request.method !== "GET" || !acc.includes("text/html")) return Response.redirect(to, 301);
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>\uC2F8\uBC14</title>
<p style="font:17px sans-serif;padding:28px;color:#555">\u{1F352} sava.kr \uB85C \uC62E\uAE30\uB294 \uC911\u2026</p>
<script>
(function () {
  var to = ${JSON.stringify(to)} + location.hash, o = {}, n = 0;
  try {
    if (!localStorage.getItem('sava-moved')) {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i), v = localStorage.getItem(k);
        if (/^(sava|ssaka|eodiya)/.test(k) && v && v.length < 30000 && n < 250000) { o[k] = v; n += v.length; }
      }
      localStorage.setItem('sava-moved', '1');
    }
  } catch (e) {}
  if (n) location.replace('https://sava.kr/mig#' + encodeURIComponent(JSON.stringify(o)) + '|' + encodeURIComponent(to));
  else location.replace(to);
})();
<\/script>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
__name(onRequest33, "onRequest33");
__name2(onRequest33, "onRequest");
var routes = [
  {
    routePath: "/api/reel/script",
    mountPath: "/api/reel",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost]
  },
  {
    routePath: "/api/reel/tts",
    mountPath: "/api/reel",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet]
  },
  {
    routePath: "/api/reel/tts",
    mountPath: "/api/reel",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost2]
  },
  {
    routePath: "/api/reel/kling",
    mountPath: "/api/reel",
    method: "",
    middlewares: [],
    modules: [onRequest2]
  },
  {
    routePath: "/api/album/:id*",
    mountPath: "/api/album",
    method: "",
    middlewares: [],
    modules: [onRequest3]
  },
  {
    routePath: "/api/auth/:path*",
    mountPath: "/api/auth",
    method: "",
    middlewares: [],
    modules: [onRequest]
  },
  {
    routePath: "/api/blogimg/:id*",
    mountPath: "/api/blogimg",
    method: "",
    middlewares: [],
    modules: [onRequest4]
  },
  {
    routePath: "/api/bview/:id*",
    mountPath: "/api/bview",
    method: "",
    middlewares: [],
    modules: [onRequest5]
  },
  {
    routePath: "/api/card/:id*",
    mountPath: "/api/card",
    method: "",
    middlewares: [],
    modules: [onRequest6]
  },
  {
    routePath: "/api/hp/:id*",
    mountPath: "/api/hp",
    method: "",
    middlewares: [],
    modules: [onRequest7]
  },
  {
    routePath: "/api/hpx/:id*",
    mountPath: "/api/hpx",
    method: "",
    middlewares: [],
    modules: [onRequest8]
  },
  {
    routePath: "/api/pool/:id*",
    mountPath: "/api/pool",
    method: "",
    middlewares: [],
    modules: [onRequest9]
  },
  {
    routePath: "/api/room/:id*",
    mountPath: "/api/room",
    method: "",
    middlewares: [],
    modules: [onRequest10]
  },
  {
    routePath: "/api/roster/:id*",
    mountPath: "/api/roster",
    method: "",
    middlewares: [],
    modules: [onRequest11]
  },
  {
    routePath: "/api/site/:id*",
    mountPath: "/api/site",
    method: "",
    middlewares: [],
    modules: [onRequest12]
  },
  {
    routePath: "/api/star/:path*",
    mountPath: "/api/star",
    method: "",
    middlewares: [],
    modules: [onRequest13]
  },
  {
    routePath: "/api/stats/:id*",
    mountPath: "/api/stats",
    method: "",
    middlewares: [],
    modules: [onRequest14]
  },
  {
    routePath: "/api/survey/:id*",
    mountPath: "/api/survey",
    method: "",
    middlewares: [],
    modules: [onRequest15]
  },
  {
    routePath: "/api/video/:id*",
    mountPath: "/api/video",
    method: "",
    middlewares: [],
    modules: [onRequest16]
  },
  {
    routePath: "/api/insure",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost3]
  },
  {
    routePath: "/api/letter",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet2]
  },
  {
    routePath: "/api/live",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet3]
  },
  {
    routePath: "/api/menuread",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost4]
  },
  {
    routePath: "/api/pic",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet4]
  },
  {
    routePath: "/api/place",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet5]
  },
  {
    routePath: "/api/public",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet6]
  },
  {
    routePath: "/api/radio",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet7]
  },
  {
    routePath: "/api/report",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost5]
  },
  {
    routePath: "/api/shopinfo",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet8]
  },
  {
    routePath: "/api/today",
    mountPath: "/api",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet9]
  },
  {
    routePath: "/api/today",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost6]
  },
  {
    routePath: "/api/voice",
    mountPath: "/api",
    method: "POST",
    middlewares: [],
    modules: [onRequestPost7]
  },
  {
    routePath: "/api/admin",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest19]
  },
  {
    routePath: "/api/ai-studio",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest20]
  },
  {
    routePath: "/api/blog",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest22]
  },
  {
    routePath: "/api/blog-patterns",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest21]
  },
  {
    routePath: "/api/idea",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest23]
  },
  {
    routePath: "/api/kimchi-orders",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest24]
  },
  {
    routePath: "/api/ledger",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest25]
  },
  {
    routePath: "/api/manage",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest26]
  },
  {
    routePath: "/api/posts",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest27]
  },
  {
    routePath: "/api/promo",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest18]
  },
  {
    routePath: "/api/story",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest17]
  },
  {
    routePath: "/c",
    mountPath: "/c",
    method: "",
    middlewares: [],
    modules: [onRequest28]
  },
  {
    routePath: "/eodiya",
    mountPath: "/eodiya",
    method: "",
    middlewares: [],
    modules: [onRequest29]
  },
  {
    routePath: "/ottae",
    mountPath: "/ottae",
    method: "",
    middlewares: [],
    modules: [onRequest30]
  },
  {
    routePath: "/today",
    mountPath: "/today",
    method: "",
    middlewares: [],
    modules: [onRequest31]
  },
  {
    routePath: "/:slug",
    mountPath: "/",
    method: "",
    middlewares: [],
    modules: [onRequest32]
  },
  {
    routePath: "/",
    mountPath: "/",
    method: "",
    middlewares: [onRequest33],
    modules: []
  }
];
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count--;
          if (count === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
__name2(lexer, "lexer");
function parse2(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name2(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name2(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name2(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name2(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name2(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse2, "parse2");
__name2(parse2, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
__name2(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name2(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
__name2(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
__name2(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
__name2(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
__name2(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
__name2(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse2(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
__name2(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
__name2(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");
__name2(pathToRegexp, "pathToRegexp");
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
__name2(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
__name2(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name2(async (input, init) => {
      if (input !== void 0) {
        let url2 = input;
        if (typeof input === "string") {
          url2 = new URL(input, request.url).toString();
        }
        request = new Request(url2, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name2(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error) {
      if (isFailOpen) {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name2((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
var drainBody = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
__name2(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body4 = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body4);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body4, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = pages_template_worker_default;
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
__name2(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
__name2(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");
__name2(__facade_invoke__, "__facade_invoke__");
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  static {
    __name(this, "___Facade_ScheduledController__");
  }
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name2(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name2(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name2(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
__name2(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name2((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name2((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
__name2(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;

// ../.npm/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default2 = drainBody2;

// ../.npm/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError2(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError2(e.cause)
  };
}
__name(reduceError2, "reduceError");
var jsonError2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError2(e);
    const body4 = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body4);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body4, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default2 = jsonError2;

// .wrangler/tmp/bundle-0VGwFD/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__2 = [
  middleware_ensure_req_body_drained_default2,
  middleware_miniflare3_json_error_default2
];
var middleware_insertion_facade_default2 = middleware_loader_entry_default;

// ../.npm/_npx/32026684e21afda6/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__2 = [];
function __facade_register__2(...args) {
  __facade_middleware__2.push(...args.flat());
}
__name(__facade_register__2, "__facade_register__");
function __facade_invokeChain__2(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__2(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__2, "__facade_invokeChain__");
function __facade_invoke__2(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__2(request, env, ctx, dispatch, [
    ...__facade_middleware__2,
    finalMiddleware
  ]);
}
__name(__facade_invoke__2, "__facade_invoke__");

// .wrangler/tmp/bundle-0VGwFD/middleware-loader.entry.ts
var __Facade_ScheduledController__2 = class ___Facade_ScheduledController__2 {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__2)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler2(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__2(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__2(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler2, "wrapExportedHandler");
function wrapWorkerEntrypoint2(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__2(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__2(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint2, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY2;
if (typeof middleware_insertion_facade_default2 === "object") {
  WRAPPED_ENTRY2 = wrapExportedHandler2(middleware_insertion_facade_default2);
} else if (typeof middleware_insertion_facade_default2 === "function") {
  WRAPPED_ENTRY2 = wrapWorkerEntrypoint2(middleware_insertion_facade_default2);
}
var middleware_loader_entry_default2 = WRAPPED_ENTRY2;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__2 as __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default2 as default
};
//# sourceMappingURL=functionsWorker-0.49703961119393614.js.map
