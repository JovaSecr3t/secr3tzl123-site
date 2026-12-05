export type ThemeMode = "dark" | "light";
export type PaletteKey = "ocean" | "violet" | "emerald" | "sunset" | "rose";
export type FrontendTab =
  | "home"
  | "community"
  | "moments"
  | "friends"
  | "chat"
  | "notifications"
  | "private_space"
  | "profile";
export type AdminSubTab = "users" | "posts" | "announcements";
export type AuthMode = "login" | "register";
export type UserRole = "admin" | "user";
export type UserStatus = "active" | "disabled" | "banned";
export type FriendRelation =
  | "none"
  | "self"
  | "friends"
  | "outgoing_pending"
  | "incoming_pending";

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
  personal_id_updated_at?: string | null;
  can_change_personal_id?: boolean;
  next_personal_id_change_at?: string | null;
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
  author_id?: string;
  author_email?: string;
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
  author_id?: string;
  author_email?: string;
  author_uid: number | null;
  author_name: string;
  is_mine: boolean;
  created_at: string;
}

export interface FriendItem {
  friendship_id: string;
  id: string;
  uid: number;
  personal_id: string;
  username: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
}

export interface FriendsOverviewResponse {
  friends: FriendItem[];
  incoming: FriendItem[];
  outgoing: FriendItem[];
}

export interface UserSearchItem {
  id: string;
  uid: number;
  personal_id: string;
  username: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  relation: FriendRelation;
  friendship_id: string | null;
}

export interface PublicUserProfileResponse {
  user: {
    id: string;
    uid: number;
    personal_id: string;
    username: string;
    role: UserRole;
    status: UserStatus;
    created_at: string;
    friend_count: number;
  };
  relation: FriendRelation;
  friendship_id: string | null;
  posts: PostItem[];
  notes: NoteItem[];
}

export interface ConversationItem {
  peer_id: string;
  peer_uid: number;
  peer_personal_id: string;
  peer_name: string;
  last_content: string | null;
  last_time: string | null;
  unread_count: number;
}

export interface DirectMessageItem {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  is_mine: boolean;
  created_at: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  is_pinned: boolean;
  author_id: string;
  author_name: string;
  created_at: string;
  notified_count?: number;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  actor_id: string;
  actor_name: string;
  actor_uid: number | null;
  type:
    | "like_post"
    | "like_comment"
    | "comment_post"
    | "reply_comment"
    | "dm"
    | "announcement"
    | string;
  target_id: string | null;
  preview: string;
  is_read: boolean;
  created_at: string;
}

export interface NotificationsResponse {
  unread_count: number;
  unread_dm_count: number;
  items: NotificationItem[];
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
