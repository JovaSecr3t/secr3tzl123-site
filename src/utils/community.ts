import {
  TOKEN_KEY,
  type ApiErrorPayload,
  type PwdChecks,
  type UserStatus,
} from "../types/community";

export function getErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

export function getPwdChecks(pwd: string): PwdChecks {
  return {
    len: pwd.length >= 8,
    upper: /[A-Z]/.test(pwd),
    digit: /\d/.test(pwd),
  };
}

export function checkPwdError(pwd: string, confirm: string): string {
  const c = getPwdChecks(pwd);
  if (!c.len) return "密码长度至少需要 8 位";
  if (!c.upper) return "密码必须包含至少 1 个大写字母";
  if (!c.digit) return "密码必须包含至少 1 个数字";
  if (pwd !== confirm) return "两次输入的密码不一致";
  return "";
}

export function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function getInitials(text: string | null | undefined): string {
  return String(text || "U")
    .slice(0, 2)
    .toUpperCase();
}

export function getStatusLabel(status: UserStatus): string {
  if (status === "banned") return "已封号";
  if (status === "disabled") return "已禁用";
  return "正常";
}

export async function copyText(
  val: string | number | null,
  label: string,
  onNotice?: (msg: string) => void
): Promise<void> {
  const str = String(val ?? "");
  try {
    await navigator.clipboard.writeText(str);
    onNotice?.(`已复制${label}：${str}`);
  } catch {
    onNotice?.(`${label}：${str}`);
  }
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  options?: { onBanned?: () => void }
): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(path, { ...init, headers });
  const data = (await res.json().catch(() => ({}))) as T & ApiErrorPayload;
  if (!res.ok) {
    if (data.banned) {
      localStorage.removeItem(TOKEN_KEY);
      options?.onBanned?.();
    }
    throw new Error(data.error || `请求失败 (${res.status})`);
  }
  return data;
}
