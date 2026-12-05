interface Env {
  DB?: D1Database;
  JWT_SECRET?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET?: string;
  TURNSTILE_HOSTNAMES?: string;
}

interface TurnstileVerifyResponse {
  success?: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
}

type UserRole = "admin" | "user";
type UserStatus = "active" | "disabled" | "banned";

interface UserRow {
  id: string;
  uid: number;
  personal_id: string | null;
  personal_id_changed: number;
  username: string;
  email: string | null;
  role: string | null;
  status: string | null;
  password_hash?: string;
  salt?: string;
  created_at?: string;
}

interface AuthUser {
  id: string;
  uid: number;
  personal_id: string;
  personal_id_changed: boolean;
  username: string;
  email: string | null;
  role: UserRole;
  status: UserStatus;
}

interface PostRow {
  id: string;
  title: string;
  content: string;
  is_public: number;
  author_email: string;
  author_uid: number | null;
  author_name: string;
  created_at: string;
  like_count: number;
  comment_count: number;
  liked_by_me: number;
}

interface CommentRow {
  id: string;
  post_id: string;
  parent_id: string | null;
  reply_to_name: string | null;
  user_id: string;
  content: string;
  created_at: string;
  author_uid: number | null;
  author_name: string;
  like_count: number;
  liked_by_me: number;
}

interface NoteRow {
  id: string;
  content: string;
  mood: string;
  is_public: number;
  author_email: string;
  author_uid: number | null;
  author_name: string;
  created_at: string;
}

interface JwtPayload {
  uid?: string;
  email?: string;
  exp?: number;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function jsonRes(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array<ArrayBuffer> {
  const padded =
    str.replace(/-/g, "+").replace(/_/g, "/") +
    "==".slice(0, (4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  const raw = await request.json().catch(() => ({}));
  return raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
}

function normalizeRole(role?: string | null): UserRole {
  return role === "admin" ? "admin" : "user";
}

function normalizeStatus(status?: string | null): UserStatus {
  if (status === "disabled" || status === "banned") return status;
  return "active";
}

function validateUsername(username: string): string | null {
  if (!username || username.length < 2 || username.length > 20) {
    return "用户名长度需为 2~20 个字符";
  }
  if (/\s/.test(username)) return "用户名不能包含空格";
  return null;
}

function validatePassword(password: string): string | null {
  if (!password || password.length < 8) return "密码长度至少需要 8 位";
  if (!/[A-Z]/.test(password)) return "密码必须包含至少 1 个大写字母";
  if (!/\d/.test(password)) return "密码必须包含至少 1 个数字";
  return null;
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password) as BufferSource,
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: hexToBytes(saltHex) as BufferSource, iterations: 60000, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

async function signToken(userId: string, secret: string): Promise<string> {
  const header = toBase64Url(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const payload = toBase64Url(
    encoder.encode(
      JSON.stringify({ uid: userId, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30 })
    )
  );
  const data = `${header}.${payload}`;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret) as BufferSource,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data) as BufferSource);
  return `${data}.${toBase64Url(new Uint8Array(sig))}`;
}

async function verifyToken(token: string, secret: string): Promise<string | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const data = `${parts[0]}.${parts[1]}`;
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret) as BufferSource,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      fromBase64Url(parts[2]) as BufferSource,
      encoder.encode(data) as BufferSource
    );
    if (!valid) return null;
    const payload = JSON.parse(decoder.decode(fromBase64Url(parts[1]))) as JwtPayload;
    const subject = payload.uid || payload.email;
    if (!subject || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return subject;
  } catch {
    return null;
  }
}

async function getCurrentUser(
  db: D1Database,
  request: Request,
  secret: string
): Promise<AuthUser | null> {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  const subject = await verifyToken(auth.slice(7).trim(), secret);
  if (!subject) return null;
  const user = await db
    .prepare(
      "SELECT id, uid, personal_id, personal_id_changed, username, email, role, status FROM users WHERE id = ? OR email = ?"
    )
    .bind(subject, subject)
    .first<UserRow>();
  if (!user) return null;
  return {
    id: user.id,
    uid: user.uid,
    personal_id: user.personal_id || user.id,
    personal_id_changed: Boolean(user.personal_id_changed),
    username: user.username,
    email: user.email || null,
    role: normalizeRole(user.role),
    status: normalizeStatus(user.status),
  };
}

function checkUserWritePermission(
  user: AuthUser | null,
  allowDisabled = false
): Response | null {
  if (!user) return jsonRes({ error: "请先登录" }, 401);
  if (user.status === "banned") {
    return jsonRes({ error: "该账号已被封号，已强制退出登录", banned: true }, 403);
  }
  if (!allowDisabled && user.status === "disabled") {
    return jsonRes({ error: "您的账号已被管理员禁用，暂无法执行此操作" }, 403);
  }
  return null;
}

async function generateNextUserUid(db: D1Database): Promise<number> {
  const row = await db
    .prepare("SELECT MAX(uid) AS max_uid FROM users WHERE uid >= 10001")
    .first<{ max_uid: number | null }>();
  return Number(row?.max_uid || 10000) + 1;
}

function generatePersonalId(): string {
  return `u_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

const DEFAULT_TURNSTILE_SITE_KEY = "0x4AAAAAAGgtD0azMC6oZped";

function getTurnstileConfig(env: Env): { enabled: boolean; siteKey: string; secret: string } {
  const siteKey = (env.TURNSTILE_SITE_KEY || DEFAULT_TURNSTILE_SITE_KEY).trim();
  const secret = (env.TURNSTILE_SECRET || "").trim();
  const enabled = Boolean(siteKey && secret);
  return { enabled, siteKey, secret };
}

async function verifyTurnstileToken(
  env: Env,
  request: Request,
  token: unknown,
  allowedActions: string[]
): Promise<Response | null> {
  const cfg = getTurnstileConfig(env);
  if (!cfg.enabled) return null;

  if (typeof token !== "string" || token.trim().length === 0 || token.length > 2048) {
    return jsonRes({ error: "请先完成 Cloudflare 人机安全验证" }, 403);
  }

  const clientIp =
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "";

  const formData = new URLSearchParams({
    secret: cfg.secret,
    response: token.trim(),
  });
  if (clientIp) formData.set("remoteip", clientIp);

  let result: TurnstileVerifyResponse;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body: formData,
    });
    if (!res.ok) {
      return jsonRes({ error: "Cloudflare 安全验证服务响应异常，请重试" }, 403);
    }
    result = (await res.json()) as TurnstileVerifyResponse;
  } catch {
    return jsonRes({ error: "Cloudflare 安全验证超时或网络异常，请重试" }, 403);
  }

  if (!result.success) {
    const codes = Array.isArray(result["error-codes"]) ? result["error-codes"] : [];
    if (codes.includes("invalid-input-secret") || codes.includes("missing-input-secret")) {
      return jsonRes(
        { error: "后端 TURNSTILE_SECRET 密钥配置有误，请检查 Cloudflare Pages 环境变量" },
        403
      );
    }
    if (codes.includes("timeout-or-duplicate")) {
      return jsonRes({ error: "人机验证已过期或已使用，请重新勾选后再试" }, 403);
    }
    const detail = codes.length > 0 ? `（${codes.join(", ")}）` : "";
    return jsonRes({ error: `Cloudflare 人机验证未通过${detail}，请重新勾选` }, 403);
  }

  if (result.action && !allowedActions.includes(result.action)) {
    return jsonRes({ error: "安全验证场景不匹配，请刷新后重试" }, 403);
  }

  const configuredHosts = (env.TURNSTILE_HOSTNAMES || "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  const requestHost = new URL(request.url).hostname.toLowerCase();
  const allowedHosts = new Set(configuredHosts.length > 0 ? configuredHosts : [requestHost]);

  if (result.hostname && !allowedHosts.has(result.hostname.toLowerCase())) {
    return jsonRes({ error: "安全验证域名不匹配，请检查 Turnstile 域名配置" }, 403);
  }

  return null;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const method = request.method.toUpperCase();
  const rawPath = params.path;
  const segments = Array.isArray(rawPath) ? rawPath : rawPath ? [rawPath] : [];
  const secret = env.JWT_SECRET || "secr3tzl-fallback-secret-change-in-cf";

  if (!env.DB) {
    return jsonRes({ error: "未在 Cloudflare Pages 中绑定 D1 数据库 (DB)" }, 500);
  }

  try {
    // 1. 账号接口：/api/auth/*
    if (segments[0] === "auth") {
      if (segments[1] === "turnstile-config" && method === "GET") {
        const cfg = getTurnstileConfig(env);
        return jsonRes({ enabled: cfg.enabled, siteKey: cfg.siteKey });
      }

      if (segments[1] === "me" && method === "GET") {
        const user = await getCurrentUser(env.DB, request, secret);
        if (user && user.status === "banned") {
          return jsonRes({ error: "您的账号已被管理员封号，已自动退出", banned: true }, 403);
        }
        return jsonRes(
          user || {
            id: null,
            uid: null,
            personal_id: null,
            personal_id_changed: false,
            username: null,
            email: null,
            role: "user",
            status: "active",
          }
        );
      }

      if (segments[1] === "register" && method === "POST") {
        const body = await readJsonBody(request);
        const turnstileErr = await verifyTurnstileToken(
          env,
          request,
          body.turnstileToken ?? body["cf-turnstile-response"],
          ["register"]
        );
        if (turnstileErr) return turnstileErr;

        const username = String(body.username || "").trim();
        const email = String(body.email || "").trim().toLowerCase() || null;
        const password = String(body.password || "");

        const nameErr = validateUsername(username);
        if (nameErr) return jsonRes({ error: nameErr }, 400);
        if (username.toLowerCase() === "admin") {
          return jsonRes({ error: "admin 为系统后台保留账号，普通用户请使用其他用户名" }, 403);
        }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return jsonRes({ error: "邮箱格式不正确" }, 400);
        }
        const pwdErr = validatePassword(password);
        if (pwdErr) return jsonRes({ error: pwdErr }, 400);

        const existingName = await env.DB.prepare(
          "SELECT id FROM users WHERE LOWER(username) = LOWER(?)"
        )
          .bind(username)
          .first<{ id: string }>();
        if (existingName) return jsonRes({ error: "该用户名已被占用，请换一个" }, 409);

        if (email) {
          const existingEmail = await env.DB.prepare(
            "SELECT id FROM users WHERE LOWER(email) = LOWER(?)"
          )
            .bind(email)
            .first<{ id: string }>();
          if (existingEmail) return jsonRes({ error: "该邮箱已被注册" }, 409);
        }

        const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
        const passwordHash = await hashPassword(password, salt);
        const id = generatePersonalId();
        const uid = await generateNextUserUid(env.DB);
        const createdAt = new Date().toISOString();

        await env.DB.prepare(
          "INSERT INTO users (id, uid, personal_id, personal_id_changed, username, email, role, status, password_hash, salt, created_at) VALUES (?, ?, ?, 0, ?, ?, 'user', 'active', ?, ?, ?)"
        )
          .bind(id, uid, id, username, email, passwordHash, salt, createdAt)
          .run();

        const token = await signToken(id, secret);
        return jsonRes({
          id,
          uid,
          personal_id: id,
          personal_id_changed: false,
          username,
          email,
          role: "user",
          status: "active",
          token,
        });
      }

      if (segments[1] === "login" && method === "POST") {
        const body = await readJsonBody(request);
        const turnstileErr = await verifyTurnstileToken(
          env,
          request,
          body.turnstileToken ?? body["cf-turnstile-response"],
          ["login", "admin_login"]
        );
        if (turnstileErr) return turnstileErr;

        const account = String(body.account || body.username || body.email || "").trim();
        const password = String(body.password || "");
        if (!account || !password) {
          return jsonRes({ error: "请输入 UID、个人 ID、用户名或邮箱，以及密码" }, 400);
        }

        const numericUid = /^\d+$/.test(account) ? Number(account) : -1;
        const user = await env.DB.prepare(
          "SELECT id, uid, personal_id, personal_id_changed, username, email, role, status, password_hash, salt FROM users WHERE uid = ? OR LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?) OR LOWER(personal_id) = LOWER(?)"
        )
          .bind(numericUid, account, account, account)
          .first<UserRow>();

        if (!user || !user.salt || !user.password_hash) {
          return jsonRes({ error: "账号不存在或密码错误" }, 401);
        }

        const computed = await hashPassword(password, user.salt);
        if (computed !== user.password_hash) {
          return jsonRes({ error: "账号不存在或密码错误" }, 401);
        }

        const status = normalizeStatus(user.status);
        if (status === "banned") {
          return jsonRes({ error: "该账号已被封号，无法登录，请联系管理员解禁" }, 403);
        }

        const token = await signToken(user.id, secret);
        return jsonRes({
          id: user.id,
          uid: user.uid,
          personal_id: user.personal_id || user.id,
          personal_id_changed: Boolean(user.personal_id_changed),
          username: user.username,
          email: user.email || null,
          role: normalizeRole(user.role),
          status,
          token,
        });
      }
    }

    // 2. 用户中心修改用户名：PATCH /api/user/profile
    if (segments[0] === "user" && segments[1] === "profile" && method === "PATCH") {
      const currentUser = await getCurrentUser(env.DB, request, secret);
      const errRes = checkUserWritePermission(currentUser);
      if (errRes || !currentUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
      if (currentUser.id === "admin_root" || currentUser.username.toLowerCase() === "admin") {
        return jsonRes({ error: "默认管理员 admin 用户名不可修改" }, 403);
      }

      const body = await readJsonBody(request);
      const username = String(body.username || "").trim();
      const nameErr = validateUsername(username);
      if (nameErr) return jsonRes({ error: nameErr }, 400);
      if (username.toLowerCase() === "admin") {
        return jsonRes({ error: "admin 为系统保留用户名" }, 403);
      }

      const conflict = await env.DB.prepare(
        "SELECT id FROM users WHERE LOWER(username) = LOWER(?) AND id != ?"
      )
        .bind(username, currentUser.id)
        .first<{ id: string }>();
      if (conflict) return jsonRes({ error: "该用户名已被其他用户占用" }, 409);

      await env.DB.prepare("UPDATE users SET username = ? WHERE id = ?")
        .bind(username, currentUser.id)
        .run();
      return jsonRes({ ok: true, username });
    }

    // 2.5 用户中心修改个人 ID（仅允许修改一次）：PATCH /api/user/personal-id
    if (segments[0] === "user" && segments[1] === "personal-id" && method === "PATCH") {
      const currentUser = await getCurrentUser(env.DB, request, secret);
      const errRes = checkUserWritePermission(currentUser);
      if (errRes || !currentUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
      if (currentUser.personal_id_changed) {
        return jsonRes({ error: "个人 ID 只能修改一次，您已使用过修改机会" }, 403);
      }

      const body = await readJsonBody(request);
      const nextId = String(body.personal_id || "").trim();
      if (!/^[a-zA-Z0-9_-]{3,24}$/.test(nextId)) {
        return jsonRes({ error: "个人 ID 需为 3~24 位字母、数字、下划线或短横线" }, 400);
      }

      const conflict = await env.DB.prepare(
        "SELECT id FROM users WHERE (LOWER(personal_id) = LOWER(?) OR LOWER(id) = LOWER(?)) AND id != ?"
      )
        .bind(nextId, nextId, currentUser.id)
        .first<{ id: string }>();
      if (conflict) return jsonRes({ error: "该个人 ID 已被占用，请更换" }, 409);

      await env.DB.prepare(
        "UPDATE users SET personal_id = ?, personal_id_changed = 1 WHERE id = ?"
      )
        .bind(nextId, currentUser.id)
        .run();

      return jsonRes({ ok: true, personal_id: nextId, personal_id_changed: true });
    }

    // 3. 独立后台接口：/api/admin/*
    if (segments[0] === "admin") {
      if (segments[1] === "status" && method === "GET") {
        const existingAdmin = await env.DB.prepare(
          "SELECT id FROM users WHERE id = 'admin_root' OR LOWER(username) = 'admin' LIMIT 1"
        ).first<{ id: string }>();
        return jsonRes({ hasAdmin: Boolean(existingAdmin) });
      }

      if (segments[1] === "register" && method === "POST") {
        const existingAdmin = await env.DB.prepare(
          "SELECT id FROM users WHERE id = 'admin_root' OR LOWER(username) = 'admin' LIMIT 1"
        ).first<{ id: string }>();
        if (existingAdmin) {
          return jsonRes({ error: "管理员账号 admin 已存在，请直接登录" }, 409);
        }

        const body = await readJsonBody(request);
        const turnstileErr = await verifyTurnstileToken(
          env,
          request,
          body.turnstileToken ?? body["cf-turnstile-response"],
          ["admin_register"]
        );
        if (turnstileErr) return turnstileErr;

        const email = String(body.email || "").trim().toLowerCase() || null;
        const password = String(body.password || "");

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return jsonRes({ error: "邮箱格式不正确" }, 400);
        }
        const pwdErr = validatePassword(password);
        if (pwdErr) return jsonRes({ error: pwdErr }, 400);

        if (email) {
          const existingEmail = await env.DB.prepare(
            "SELECT id FROM users WHERE LOWER(email) = LOWER(?)"
          )
            .bind(email)
            .first<{ id: string }>();
          if (existingEmail) return jsonRes({ error: "该邮箱已被其他用户绑定" }, 409);
        }

        const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
        const passwordHash = await hashPassword(password, salt);
        const id = "admin_root";
        const uid = 10000;
        const createdAt = new Date().toISOString();

        await env.DB.prepare(
          "INSERT INTO users (id, uid, personal_id, personal_id_changed, username, email, role, status, password_hash, salt, created_at) VALUES (?, ?, ?, 0, 'admin', ?, 'admin', 'active', ?, ?, ?)"
        )
          .bind(id, uid, id, email, passwordHash, salt, createdAt)
          .run();

        const token = await signToken(id, secret);
        return jsonRes({
          id,
          uid,
          personal_id: id,
          personal_id_changed: false,
          username: "admin",
          email,
          role: "admin",
          status: "active",
          token,
        });
      }

      const currentUser = await getCurrentUser(env.DB, request, secret);
      const errRes = checkUserWritePermission(currentUser);
      if (errRes || !currentUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
      if (currentUser.role !== "admin") {
        return jsonRes({ error: "无管理员权限" }, 403);
      }

      // 获取所有用户列表
      if (segments[1] === "users" && !segments[2] && method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT id, uid, personal_id, username, email, role, status, created_at FROM users ORDER BY uid ASC"
        ).all<UserRow>();
        return jsonRes({
          total: results.length,
          users: results.map((u) => ({
            id: u.id,
            uid: u.uid,
            personal_id: u.personal_id || u.id,
            username: u.username,
            email: u.email || null,
            role: normalizeRole(u.role),
            status: normalizeStatus(u.status),
            created_at: u.created_at || "",
          })),
        });
      }

      // 修改管理员权限
      if (
        segments[1] === "users" &&
        segments[2] &&
        segments[3] === "role" &&
        method === "PATCH"
      ) {
        const targetId = segments[2];
        const body = await readJsonBody(request);
        const nextRole: UserRole = body.role === "admin" ? "admin" : "user";
        if (targetId === currentUser.id && nextRole !== "admin") {
          return jsonRes({ error: "不能取消自己的管理员权限" }, 400);
        }
        if (targetId === "admin_root" && nextRole !== "admin") {
          return jsonRes({ error: "系统默认管理员 admin 权限不可取消" }, 403);
        }
        await env.DB.prepare("UPDATE users SET role = ? WHERE id = ?")
          .bind(nextRole, targetId)
          .run();
        return jsonRes({ ok: true, role: nextRole });
      }

      // 封号 / 禁用 / 解禁
      if (
        segments[1] === "users" &&
        segments[2] &&
        segments[3] === "status" &&
        method === "PATCH"
      ) {
        const targetId = segments[2];
        const body = await readJsonBody(request);
        const rawStatus = String(body.status || "");
        if (rawStatus !== "active" && rawStatus !== "disabled" && rawStatus !== "banned") {
          return jsonRes({ error: "无效的账号状态" }, 400);
        }
        if (targetId === "admin_root") {
          return jsonRes({ error: "系统默认管理员 admin 受保护，无法禁用或封号" }, 403);
        }
        if (targetId === currentUser.id) {
          return jsonRes({ error: "不能对自己执行禁用或封号操作" }, 400);
        }
        await env.DB.prepare("UPDATE users SET status = ? WHERE id = ?")
          .bind(rawStatus, targetId)
          .run();
        return jsonRes({ ok: true, status: rawStatus });
      }
    }

    // 4. 社区帖子、点赞、评论（含楼中楼与评论点赞）接口：/api/posts/*
    if (segments[0] === "posts") {
      const rawUser = await getCurrentUser(env.DB, request, secret);
      const currentUser = rawUser && rawUser.status !== "banned" ? rawUser : null;

      // 4.1 帖子点赞 / 取消点赞
      if (segments[1] && segments[2] === "like" && method === "POST") {
        const errRes = checkUserWritePermission(rawUser);
        if (errRes || !rawUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
        const postId = segments[1];
        const post = await env.DB.prepare(
          "SELECT id, is_public, author_email FROM posts WHERE id = ?"
        )
          .bind(postId)
          .first<{ id: string; is_public: number; author_email: string }>();
        if (!post) return jsonRes({ error: "帖子不存在" }, 404);
        if (
          !post.is_public &&
          post.author_email !== rawUser.id &&
          post.author_email !== rawUser.email
        ) {
          return jsonRes({ error: "无权操作该帖子" }, 403);
        }

        const existed = await env.DB.prepare(
          "SELECT 1 AS ok FROM post_likes WHERE post_id = ? AND user_id = ?"
        )
          .bind(postId, rawUser.id)
          .first<{ ok: number }>();

        let liked = false;
        if (existed) {
          await env.DB.prepare("DELETE FROM post_likes WHERE post_id = ? AND user_id = ?")
            .bind(postId, rawUser.id)
            .run();
        } else {
          await env.DB.prepare(
            "INSERT INTO post_likes (post_id, user_id, created_at) VALUES (?, ?, ?)"
          )
            .bind(postId, rawUser.id, new Date().toISOString())
            .run();
          liked = true;
        }

        const cnt = await env.DB.prepare(
          "SELECT COUNT(*) AS c FROM post_likes WHERE post_id = ?"
        )
          .bind(postId)
          .first<{ c: number }>();
        return jsonRes({ liked, like_count: Number(cnt?.c || 0) });
      }

      // 4.2 评论点赞 / 取消点赞
      if (
        segments[1] &&
        segments[2] === "comments" &&
        segments[3] &&
        segments[4] === "like" &&
        method === "POST"
      ) {
        const errRes = checkUserWritePermission(rawUser);
        if (errRes || !rawUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
        const postId = segments[1];
        const commentId = segments[3];

        const comment = await env.DB.prepare(
          "SELECT id FROM post_comments WHERE id = ? AND post_id = ?"
        )
          .bind(commentId, postId)
          .first<{ id: string }>();
        if (!comment) return jsonRes({ error: "评论不存在" }, 404);

        const existed = await env.DB.prepare(
          "SELECT 1 AS ok FROM comment_likes WHERE comment_id = ? AND user_id = ?"
        )
          .bind(commentId, rawUser.id)
          .first<{ ok: number }>();

        let liked = false;
        if (existed) {
          await env.DB.prepare("DELETE FROM comment_likes WHERE comment_id = ? AND user_id = ?")
            .bind(commentId, rawUser.id)
            .run();
        } else {
          await env.DB.prepare(
            "INSERT INTO comment_likes (comment_id, user_id, created_at) VALUES (?, ?, ?)"
          )
            .bind(commentId, rawUser.id, new Date().toISOString())
            .run();
          liked = true;
        }

        const cnt = await env.DB.prepare(
          "SELECT COUNT(*) AS c FROM comment_likes WHERE comment_id = ?"
        )
          .bind(commentId)
          .first<{ c: number }>();
        return jsonRes({ liked, like_count: Number(cnt?.c || 0) });
      }

      // 4.3 获取评论列表
      if (segments[1] && segments[2] === "comments" && !segments[3] && method === "GET") {
        const post = await env.DB.prepare(
          "SELECT id, is_public, author_email FROM posts WHERE id = ?"
        )
          .bind(segments[1])
          .first<{ id: string; is_public: number; author_email: string }>();
        if (!post) return jsonRes({ error: "帖子不存在" }, 404);
        const isOwner =
          currentUser &&
          (post.author_email === currentUser.id ||
            (currentUser.email && post.author_email === currentUser.email));
        if (!post.is_public && !isOwner) {
          return jsonRes({ error: "无权查看该帖子的评论" }, 403);
        }

        const viewerId = currentUser ? currentUser.id : "__guest__";
        const { results } = await env.DB.prepare(
          "SELECT c.id, c.post_id, c.parent_id, c.reply_to_name, c.user_id, c.content, c.created_at, u.uid AS author_uid, COALESCE(u.username, '已注销用户') AS author_name, (SELECT COUNT(*) FROM comment_likes cl WHERE cl.comment_id = c.id) AS like_count, (SELECT COUNT(*) FROM comment_likes cl WHERE cl.comment_id = c.id AND cl.user_id = ?) AS liked_by_me FROM post_comments c LEFT JOIN users u ON c.user_id = u.id WHERE c.post_id = ? ORDER BY c.created_at ASC"
        )
          .bind(viewerId, segments[1])
          .all<CommentRow>();

        return jsonRes(
          results.map((r) => ({
            ...r,
            parent_id: r.parent_id || null,
            reply_to_name: r.reply_to_name || null,
            like_count: Number(r.like_count || 0),
            liked_by_me: Boolean(r.liked_by_me),
            is_mine: Boolean(currentUser && r.user_id === currentUser.id),
          }))
        );
      }

      // 4.4 发表主评论或楼中楼回复
      if (segments[1] && segments[2] === "comments" && !segments[3] && method === "POST") {
        const errRes = checkUserWritePermission(rawUser);
        if (errRes || !rawUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
        const post = await env.DB.prepare(
          "SELECT id, is_public, author_email FROM posts WHERE id = ?"
        )
          .bind(segments[1])
          .first<{ id: string; is_public: number; author_email: string }>();
        if (!post) return jsonRes({ error: "帖子不存在" }, 404);
        const isOwner =
          post.author_email === rawUser.id ||
          (rawUser.email && post.author_email === rawUser.email);
        if (!post.is_public && !isOwner) {
          return jsonRes({ error: "无权评论该帖子" }, 403);
        }

        const body = await readJsonBody(request);
        const content = String(body.content || "").trim();
        if (!content || content.length > 500) {
          return jsonRes({ error: "评论内容需为 1~500 字" }, 400);
        }

        let effectiveParentId: string | null = null;
        let replyToName: string | null = null;
        if (body.parent_id) {
          const parentRow = await env.DB.prepare(
            "SELECT id, parent_id FROM post_comments WHERE id = ? AND post_id = ?"
          )
            .bind(String(body.parent_id), segments[1])
            .first<{ id: string; parent_id: string | null }>();
          if (!parentRow) return jsonRes({ error: "要回复的评论不存在或已被删除" }, 404);
          effectiveParentId = parentRow.parent_id || parentRow.id;
          replyToName = String(body.reply_to_name || "").trim() || null;
        }

        const id = crypto.randomUUID();
        const createdAt = new Date().toISOString();
        await env.DB.prepare(
          "INSERT INTO post_comments (id, post_id, parent_id, reply_to_name, user_id, content, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
        )
          .bind(id, segments[1], effectiveParentId, replyToName, rawUser.id, content, createdAt)
          .run();

        return jsonRes({
          id,
          post_id: segments[1],
          parent_id: effectiveParentId,
          reply_to_name: replyToName,
          user_id: rawUser.id,
          content,
          created_at: createdAt,
          author_uid: rawUser.uid,
          author_name: rawUser.username,
          like_count: 0,
          liked_by_me: false,
          is_mine: true,
        });
      }

      // 4.5 删除评论（含级联删除楼中楼子回复）
      if (
        segments[1] &&
        segments[2] === "comments" &&
        segments[3] &&
        !segments[4] &&
        method === "DELETE"
      ) {
        const errRes = checkUserWritePermission(rawUser, true);
        if (errRes || !rawUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
        const postId = segments[1];
        const commentId = segments[3];

        const post = await env.DB.prepare("SELECT is_public FROM posts WHERE id = ?")
          .bind(postId)
          .first<{ is_public: number }>();
        const canAdminDelete =
          rawUser.role === "admin" && rawUser.status === "active" && Boolean(post?.is_public);

        const target = await env.DB.prepare(
          "SELECT id, user_id FROM post_comments WHERE id = ? AND post_id = ?"
        )
          .bind(commentId, postId)
          .first<{ id: string; user_id: string }>();
        if (!target) return jsonRes({ error: "评论不存在" }, 404);
        if (target.user_id !== rawUser.id && !canAdminDelete) {
          return jsonRes({ error: "无权删除该评论" }, 403);
        }

        await env.DB.prepare(
          "DELETE FROM comment_likes WHERE comment_id = ? OR comment_id IN (SELECT id FROM post_comments WHERE parent_id = ?)"
        )
          .bind(commentId, commentId)
          .run();
        await env.DB.prepare("DELETE FROM post_comments WHERE id = ? OR parent_id = ?")
          .bind(commentId, commentId)
          .run();

        const cnt = await env.DB.prepare(
          "SELECT COUNT(*) AS c FROM post_comments WHERE post_id = ?"
        )
          .bind(postId)
          .first<{ c: number }>();

        return jsonRes({ ok: true, comment_count: Number(cnt?.c || 0) });
      }

      // 4.6 获取帖子列表
      if (!segments[1] && method === "GET") {
        const viewerId = currentUser ? currentUser.id : "__guest__";
        const stmt = currentUser
          ? env.DB.prepare(
              "SELECT p.id, p.title, p.content, p.is_public, p.author_email, u.uid AS author_uid, COALESCE(u.username, p.author_email) AS author_name, p.created_at, (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) AS like_count, (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) AS comment_count, (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id AND pl.user_id = ?) AS liked_by_me FROM posts p LEFT JOIN users u ON (p.author_email = u.id OR p.author_email = u.email) WHERE p.is_public = 1 OR p.author_email = ? OR p.author_email = ? ORDER BY p.created_at DESC"
            ).bind(viewerId, currentUser.id, currentUser.email || "__no_email__")
          : env.DB.prepare(
              "SELECT p.id, p.title, p.content, p.is_public, p.author_email, u.uid AS author_uid, COALESCE(u.username, p.author_email) AS author_name, p.created_at, (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) AS like_count, (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) AS comment_count, 0 AS liked_by_me FROM posts p LEFT JOIN users u ON (p.author_email = u.id OR p.author_email = u.email) WHERE p.is_public = 1 ORDER BY p.created_at DESC"
            );
        const { results } = await stmt.all<PostRow>();
        return jsonRes(
          results.map((r) => ({
            ...r,
            is_public: Boolean(r.is_public),
            like_count: Number(r.like_count || 0),
            comment_count: Number(r.comment_count || 0),
            liked_by_me: Boolean(r.liked_by_me),
            is_mine: Boolean(
              currentUser &&
                (r.author_email === currentUser.id ||
                  (currentUser.email && r.author_email === currentUser.email))
            ),
          }))
        );
      }

      // 4.7 发布帖子
      if (!segments[1] && method === "POST") {
        const errRes = checkUserWritePermission(rawUser);
        if (errRes || !rawUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
        const body = await readJsonBody(request);
        const title = String(body.title || "").trim();
        const content = String(body.content || "").trim();
        if (!title || !content) return jsonRes({ error: "标题和正文不能为空" }, 400);

        const id = crypto.randomUUID();
        const createdAt = new Date().toISOString();
        const isPublicInt = body.is_public === false ? 0 : 1;

        await env.DB.prepare(
          "INSERT INTO posts (id, title, content, is_public, author_email, created_at) VALUES (?, ?, ?, ?, ?, ?)"
        )
          .bind(id, title, content, isPublicInt, rawUser.id, createdAt)
          .run();

        return jsonRes({
          id,
          title,
          content,
          is_public: Boolean(isPublicInt),
          author_email: rawUser.id,
          author_uid: rawUser.uid,
          author_name: rawUser.username,
          like_count: 0,
          comment_count: 0,
          liked_by_me: false,
          is_mine: true,
          created_at: createdAt,
        });
      }

      // 4.8 切换公开/私密
      if (segments[1] && !segments[2] && method === "PATCH") {
        const errRes = checkUserWritePermission(rawUser);
        if (errRes || !rawUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
        const body = await readJsonBody(request);
        const isPublicInt = body.is_public ? 1 : 0;
        await env.DB.prepare(
          "UPDATE posts SET is_public = ? WHERE id = ? AND (author_email = ? OR author_email = ?)"
        )
          .bind(isPublicInt, segments[1], rawUser.id, rawUser.email || "__no_email__")
          .run();
        return jsonRes({ ok: true, is_public: Boolean(isPublicInt) });
      }

      // 4.9 删除帖子
      if (segments[1] && !segments[2] && method === "DELETE") {
        const errRes = checkUserWritePermission(rawUser, true);
        if (errRes || !rawUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
        const isActiveAdmin = rawUser.role === "admin" && rawUser.status === "active";
        const result = isActiveAdmin
          ? await env.DB.prepare(
              "DELETE FROM posts WHERE id = ? AND (is_public = 1 OR author_email = ? OR author_email = ?)"
            )
              .bind(segments[1], rawUser.id, rawUser.email || "__no_email__")
              .run()
          : await env.DB.prepare(
              "DELETE FROM posts WHERE id = ? AND (author_email = ? OR author_email = ?)"
            )
              .bind(segments[1], rawUser.id, rawUser.email || "__no_email__")
              .run();
        if (result.meta?.changes === 0) {
          return jsonRes({ error: "无权删除该内容或内容不存在" }, 403);
        }
        await env.DB.prepare(
          "DELETE FROM comment_likes WHERE comment_id IN (SELECT id FROM post_comments WHERE post_id = ?)"
        )
          .bind(segments[1])
          .run();
        await env.DB.prepare("DELETE FROM post_likes WHERE post_id = ?").bind(segments[1]).run();
        await env.DB.prepare("DELETE FROM post_comments WHERE post_id = ?").bind(segments[1]).run();
        return jsonRes({ ok: true });
      }
    }

    // 5. 日常动态接口：/api/notes & /api/notes/:id
    if (segments[0] === "notes") {
      const rawUser = await getCurrentUser(env.DB, request, secret);
      const currentUser = rawUser && rawUser.status !== "banned" ? rawUser : null;

      if (!segments[1] && method === "GET") {
        const stmt = currentUser
          ? env.DB.prepare(
              "SELECT n.id, n.content, n.mood, n.is_public, n.author_email, u.uid AS author_uid, COALESCE(u.username, n.author_email) AS author_name, n.created_at FROM daily_notes n LEFT JOIN users u ON (n.author_email = u.id OR n.author_email = u.email) WHERE n.is_public = 1 OR n.author_email = ? OR n.author_email = ? ORDER BY n.created_at DESC"
            ).bind(currentUser.id, currentUser.email || "__no_email__")
          : env.DB.prepare(
              "SELECT n.id, n.content, n.mood, n.is_public, n.author_email, u.uid AS author_uid, COALESCE(u.username, n.author_email) AS author_name, n.created_at FROM daily_notes n LEFT JOIN users u ON (n.author_email = u.id OR n.author_email = u.email) WHERE n.is_public = 1 ORDER BY n.created_at DESC"
            );
        const { results } = await stmt.all<NoteRow>();
        return jsonRes(
          results.map((r) => ({
            ...r,
            is_public: Boolean(r.is_public),
            is_mine: Boolean(
              currentUser &&
                (r.author_email === currentUser.id ||
                  (currentUser.email && r.author_email === currentUser.email))
            ),
          }))
        );
      }

      if (!segments[1] && method === "POST") {
        const errRes = checkUserWritePermission(rawUser);
        if (errRes || !rawUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
        const body = await readJsonBody(request);
        const content = String(body.content || "").trim();
        if (!content) return jsonRes({ error: "动态内容不能为空" }, 400);

        const id = crypto.randomUUID();
        const createdAt = new Date().toISOString();
        const mood = String(body.mood || "日常");
        const isPublicInt = body.is_public === false ? 0 : 1;

        await env.DB.prepare(
          "INSERT INTO daily_notes (id, content, mood, is_public, author_email, created_at) VALUES (?, ?, ?, ?, ?, ?)"
        )
          .bind(id, content, mood, isPublicInt, rawUser.id, createdAt)
          .run();

        return jsonRes({
          id,
          content,
          mood,
          is_public: Boolean(isPublicInt),
          author_email: rawUser.id,
          author_uid: rawUser.uid,
          author_name: rawUser.username,
          is_mine: true,
          created_at: createdAt,
        });
      }

      if (segments[1] && method === "PATCH") {
        const errRes = checkUserWritePermission(rawUser);
        if (errRes || !rawUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
        const body = await readJsonBody(request);
        const isPublicInt = body.is_public ? 1 : 0;
        await env.DB.prepare(
          "UPDATE daily_notes SET is_public = ? WHERE id = ? AND (author_email = ? OR author_email = ?)"
        )
          .bind(isPublicInt, segments[1], rawUser.id, rawUser.email || "__no_email__")
          .run();
        return jsonRes({ ok: true, is_public: Boolean(isPublicInt) });
      }

      if (segments[1] && method === "DELETE") {
        const errRes = checkUserWritePermission(rawUser, true);
        if (errRes || !rawUser) return errRes ?? jsonRes({ error: "请先登录" }, 401);
        const isActiveAdmin = rawUser.role === "admin" && rawUser.status === "active";
        const result = isActiveAdmin
          ? await env.DB.prepare(
              "DELETE FROM daily_notes WHERE id = ? AND (is_public = 1 OR author_email = ? OR author_email = ?)"
            )
              .bind(segments[1], rawUser.id, rawUser.email || "__no_email__")
              .run()
          : await env.DB.prepare(
              "DELETE FROM daily_notes WHERE id = ? AND (author_email = ? OR author_email = ?)"
            )
              .bind(segments[1], rawUser.id, rawUser.email || "__no_email__")
              .run();
        if (result.meta?.changes === 0) {
          return jsonRes({ error: "无权删除该动态或动态不存在" }, 403);
        }
        return jsonRes({ ok: true });
      }
    }

    return jsonRes({ error: "API 路由不存在" }, 404);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "服务器内部错误";
    return jsonRes({ error: message }, 500);
  }
};