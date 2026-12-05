export type ThemeMode = "dark" | "light";
export type PaletteKey = "ocean" | "violet" | "emerald" | "sunset" | "rose";
export type FrontendTab = "home" | "community" | "moments" | "private_space" | "profile";
export type AdminSubTab = "users" | "posts";
export type AuthMode = "login" | "register";
export type UserRole = "admin" | "user";
export type UserStatus = "active" | "disabled" | "banned";

export interface PaletteOption {
  key: PaletteKey;
  label: string;
  color: string;
}

export interface AuthSessionResponse {
  id: string | null;
  uid: number | null;
  personal_id?: string | null;
  personal_id_changed?: boolean;
  username: string | null;
  email: string | null;
  role: UserRole;
  status: UserStatus;
  token?: string;
}

export interface AdminUserItem {
  id: string;
  uid: number;
  personal_id: string;
  username: string;
  email: string | null;
  role: UserRole;
  status: UserStatus;
  created_at: string;
}

export interface PostItem {
  id: string;
  title: string;
  content: string;
  is_public: boolean;
  author_email: string;
  author_uid: number | null;
  author_name: string;
  like_count: number;
  comment_count: number;
  liked_by_me: boolean;
  is_mine: boolean;
  created_at: string;
}

export interface CommentItem {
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
  liked_by_me: boolean;
  is_mine: boolean;
}

export interface CommentNode extends CommentItem {
  replies: CommentItem[];
}

export interface NoteItem {
  id: string;
  content: string;
  mood: string;
  is_public: boolean;
  author_email: string;
  author_uid: number | null;
  author_name: string;
  is_mine: boolean;
  created_at: string;
}

export interface RegSuccessInfo {
  uid: number | null;
  id: string;
  username: string;
}

export interface ReplyTarget {
  parentId: string;
  replyToName: string;
}

export interface PwdChecks {
  len: boolean;
  upper: boolean;
  digit: boolean;
}

export interface ApiErrorPayload {
  error?: string;
  banned?: boolean;
}

export const MOODS = ["日常", "记录", "碎碎念", "推荐"] as const;

export const TOKEN_KEY = "secr3tzl_d1_token";

export const PALETTES: PaletteOption[] = [
  { key: "ocean", label: "深海蓝", color: "#3b82f6" },
  { key: "violet", label: "星云紫", color: "#8b5cf6" },
  { key: "emerald", label: "森语绿", color: "#10b981" },
  { key: "sunset", label: "暖阳橙", color: "#f97316" },
  { key: "rose", label: "绯樱粉", color: "#ec4899" },
];
