<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import AdminConsoleView from "./components/AdminConsoleView.vue";
import AnnouncementModal from "./components/AnnouncementModal.vue";
import AppIcon from "./components/AppIcon.vue";
import ChatView from "./components/ChatView.vue";
import CommunityModals from "./components/CommunityModals.vue";
import CommunityView from "./components/CommunityView.vue";
import FriendsView from "./components/FriendsView.vue";
import HomeView from "./components/HomeView.vue";
import MomentsView from "./components/MomentsView.vue";
import NavHeader from "./components/NavHeader.vue";
import NotificationsView from "./components/NotificationsView.vue";
import PrivateSpaceView from "./components/PrivateSpaceView.vue";
import ProfileView from "./components/ProfileView.vue";
import ToastBanner from "./components/ToastBanner.vue";
import UserProfileModal from "./components/UserProfileModal.vue";
import {
  MOODS,
  PALETTES,
  TOKEN_KEY,
  type AdminSubTab,
  type AdminUserItem,
  type AnnouncementItem,
  type AuthMode,
  type AuthSessionResponse,
  type CommentItem,
  type CommentNode,
  type ConversationItem,
  type DirectMessageItem,
  type FriendItem,
  type FriendsOverviewResponse,
  type FrontendTab,
  type NoteItem,
  type NotificationItem,
  type NotificationsResponse,
  type PaletteKey,
  type PostItem,
  type PublicUserProfileResponse,
  type PwdChecks,
  type RegSuccessInfo,
  type ReplyTarget,
  type ThemeMode,
  type UserRole,
  type UserSearchItem,
  type UserStatus,
} from "./types/community";
import {
  apiFetch,
  checkPwdError,
  copyText,
  getErrorMessage,
  getPwdChecks,
} from "./utils/community";

const activeTab = ref<FrontendTab>("home");
const communitySubTab = ref<"posts" | "moments">("posts");
const chatSubTab = ref<"dm" | "notifications">("dm");
const isAdminRoute = ref<boolean>(window.location.pathname.replace(/\/+$/, "") === "/admin");
const theme = ref<ThemeMode>("dark");
const palette = ref<PaletteKey>("ocean");
const clockText = ref<string>("--:--:--");
const toastMsg = ref<string>("");

// 密码显隐开关
const pwdVisible = ref({
  front: false,
  frontConfirm: false,
  adminLogin: false,
  adminReg: false,
  adminRegConfirm: false,
});

// 当前登录用户状态
const userId = ref<string | null>(null);
const userUid = ref<number | null>(null);
const userPersonalId = ref<string>("");
const personalIdChanged = ref<boolean>(false);
const nextPersonalIdChangeAt = ref<string | null>(null);
const userEmail = ref<string | null>(null);
const userName = ref<string>("");
const userRole = ref<UserRole>("user");
const userStatus = ref<UserStatus>("active");

// 前台登录 / 注册弹窗状态
const showAuthModal = ref<boolean>(false);
const authMode = ref<AuthMode>("login");
const accountInput = ref<string>("");
const usernameInput = ref<string>("");
const emailInput = ref<string>("");
const passwordInput = ref<string>("");
const confirmPasswordInput = ref<string>("");
const authMsg = ref<string>("");
const authBusy = ref<boolean>(false);
const regSuccessInfo = ref<RegSuccessInfo | null>(null);

// 独立 /admin 控制台状态
const hasAdminAccount = ref<boolean>(true);
const checkingAdminStatus = ref<boolean>(false);
const adminSubTab = ref<AdminSubTab>("users");
const adminUserQuery = ref<string>("");
const adminStatusFilter = ref<"all" | UserStatus>("all");
const adminLoginAccount = ref<string>("");
const adminLoginPassword = ref<string>("");
const adminRegEmail = ref<string>("");
const adminRegPassword = ref<string>("");
const adminRegConfirm = ref<string>("");
const adminUsers = ref<AdminUserItem[]>([]);
const adminTotalUsers = ref<number>(0);
const loadingAdmin = ref<boolean>(false);

// 用户中心与数据状态
const profileNameInput = ref<string>("");
const savingProfile = ref<boolean>(false);
const profileIdInput = ref<string>("");
const savingPersonalId = ref<boolean>(false);
const posts = ref<PostItem[]>([]);
const notes = ref<NoteItem[]>([]);
const announcements = ref<AnnouncementItem[]>([]);
const loadingData = ref<boolean>(true);

// 站点公告与全站播报状态
const editingAnnouncementId = ref<string | null>(null);
const announcementTitle = ref<string>("");
const announcementContent = ref<string>("");
const announcementPinned = ref<boolean>(true);
const announcementBroadcast = ref<boolean>(true);
const publishingAnnouncement = ref<boolean>(false);
const broadcastingAnnouncementId = ref<string | null>(null);
const readingAnnouncement = ref<AnnouncementItem | null>(null);
const showAllAnnouncements = ref<boolean>(false);
const dismissedBroadcastId = ref<string>(
  sessionStorage.getItem("secr3tzl_dismissed_broadcast") || ""
);

const topPinnedAnnouncement = computed<AnnouncementItem | null>(() => {
  const pinned = announcements.value.find((a) => a.is_pinned);
  if (!pinned) return null;
  if (dismissedBroadcastId.value === pinned.id) return null;
  return pinned;
});

function dismissBroadcastBanner(id: string): void {
  dismissedBroadcastId.value = id;
  sessionStorage.setItem("secr3tzl_dismissed_broadcast", id);
}

// 好友系统状态
const friendsList = ref<FriendItem[]>([]);
const incomingFriendRequests = ref<FriendItem[]>([]);
const outgoingFriendRequests = ref<FriendItem[]>([]);
const loadingFriends = ref<boolean>(false);
const userSearchQuery = ref<string>("");
const userSearchResults = ref<UserSearchItem[]>([]);
const searchingUsers = ref<boolean>(false);

// 私聊系统状态
const conversations = ref<ConversationItem[]>([]);
const activeChatPeerId = ref<string | null>(null);
const activeChatPeerName = ref<string>("");
const activeChatPeerUid = ref<number | null>(null);
const directMessages = ref<DirectMessageItem[]>([]);
const loadingMessages = ref<boolean>(false);
const sendingMessage = ref<boolean>(false);
const messageInput = ref<string>("");

// 站内消息提醒状态
const notificationsList = ref<NotificationItem[]>([]);
const unreadNotifCount = ref<number>(0);
const unreadDmCount = ref<number>(0);
const loadingNotifications = ref<boolean>(false);

// 他人公开主页弹窗状态
const viewingUserProfile = ref<PublicUserProfileResponse | null>(null);
const loadingUserProfile = ref<boolean>(false);

// 社区评论与楼中楼回复状态
const openCommentPostId = ref<string | null>(null);
const postComments = ref<CommentItem[]>([]);
const loadingComments = ref<boolean>(false);
const commentInput = ref<string>("");
const replyTarget = ref<ReplyTarget | null>(null);
const submittingComment = ref<boolean>(false);

// 发日常 & 发社区帖子弹窗
const noteContent = ref<string>("");
const mood = ref<string>("日常");
const noteIsPublic = ref<boolean>(true);
const publishingNote = ref<boolean>(false);
const showPostModal = ref<boolean>(false);
const postTitle = ref<string>("");
const postContent = ref<string>("");
const postIsPublic = ref<boolean>(true);
const publishingPost = ref<boolean>(false);
const readingPost = ref<PostItem | null>(null);

const isLoggedIn = computed<boolean>(() => Boolean(userId.value));
const isAdmin = computed<boolean>(
  () => userRole.value === "admin" && userStatus.value === "active"
);
const isDisabledUser = computed<boolean>(
  () => isLoggedIn.value && userStatus.value === "disabled"
);
const displayCurrentUser = computed<string>(() =>
  isLoggedIn.value ? userName.value || "用户" : "访客"
);

const publicPosts = computed<PostItem[]>(() => posts.value.filter((p) => p.is_public));
const privatePosts = computed<PostItem[]>(() =>
  posts.value.filter((p) => !p.is_public && p.is_mine)
);
const publicNotes = computed<NoteItem[]>(() => notes.value.filter((n) => n.is_public));
const privateNotes = computed<NoteItem[]>(() =>
  notes.value.filter((n) => !n.is_public && n.is_mine)
);

const filteredAdminUsers = computed<AdminUserItem[]>(() => {
  const q = adminUserQuery.value.trim().toLowerCase();
  return adminUsers.value.filter((u) => {
    if (adminStatusFilter.value !== "all" && (u.status || "active") !== adminStatusFilter.value) {
      return false;
    }
    if (!q) return true;
    return (
      String(u.uid || "").includes(q) ||
      u.username.toLowerCase().includes(q) ||
      (u.personal_id || u.id).toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q)
    );
  });
});

const restrictedUsersCount = computed<number>(
  () => adminUsers.value.filter((u) => u.status === "disabled" || u.status === "banned").length
);

// 将平铺评论组装成两级楼中楼结构
const commentTree = computed<CommentNode[]>(() => {
  const roots: CommentNode[] = [];
  const replyMap = new Map<string, CommentItem[]>();
  for (const c of postComments.value) {
    if (!c.parent_id) {
      roots.push({ ...c, replies: [] });
    } else {
      const list = replyMap.get(c.parent_id) ?? [];
      list.push(c);
      replyMap.set(c.parent_id, list);
    }
  }
  for (const root of roots) {
    root.replies = replyMap.get(root.id) ?? [];
  }
  return roots;
});

const regPwdChecks = computed<PwdChecks>(() => getPwdChecks(passwordInput.value));
const adminPwdChecks = computed<PwdChecks>(() => getPwdChecks(adminRegPassword.value));

let toastTimer: number | null = null;
function showNotice(msg: string): void {
  if (toastTimer !== null) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }
  toastMsg.value = msg;
  toastTimer = window.setTimeout(() => {
    if (toastMsg.value === msg) toastMsg.value = "";
    toastTimer = null;
  }, 3500);
}

function dismissToast(): void {
  if (toastTimer !== null) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }
  toastMsg.value = "";
}

function handleCopy(val: string | number | null, label: string): void {
  void copyText(val, label, showNotice);
}

function resetCommentsState(): void {
  openCommentPostId.value = null;
  postComments.value = [];
  replyTarget.value = null;
  commentInput.value = "";
}

function applyUserSession(res: AuthSessionResponse): void {
  if (res.token) localStorage.setItem(TOKEN_KEY, res.token);
  userId.value = res.id || null;
  userUid.value = res.uid ?? null;
  userPersonalId.value = res.personal_id || res.id || "";
  personalIdChanged.value =
    res.can_change_personal_id !== undefined
      ? !res.can_change_personal_id
      : Boolean(res.personal_id_changed);
  nextPersonalIdChangeAt.value = res.next_personal_id_change_at ?? null;
  userName.value = res.username || "";
  userEmail.value = res.email || null;
  userRole.value = res.role || "user";
  userStatus.value = res.status || "active";
  profileNameInput.value = userName.value;
  profileIdInput.value = userPersonalId.value;
}

function clearUserSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  userId.value = null;
  userUid.value = null;
  userPersonalId.value = "";
  personalIdChanged.value = false;
  nextPersonalIdChangeAt.value = null;
  userName.value = "";
  userEmail.value = null;
  userRole.value = "user";
  userStatus.value = "active";
  profileNameInput.value = "";
  profileIdInput.value = "";
  friendsList.value = [];
  incomingFriendRequests.value = [];
  outgoingFriendRequests.value = [];
  userSearchResults.value = [];
  conversations.value = [];
  activeChatPeerId.value = null;
  activeChatPeerName.value = "";
  activeChatPeerUid.value = null;
  directMessages.value = [];
  notificationsList.value = [];
  unreadNotifCount.value = 0;
  unreadDmCount.value = 0;
  resetCommentsState();
  if (
    activeTab.value === "private_space" ||
    activeTab.value === "profile" ||
    activeTab.value === "notifications"
  ) {
    activeTab.value = "home";
  }
}

function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  return apiFetch<T>(path, init, { onBanned: clearUserSession });
}

async function fetchAllData(): Promise<void> {
  loadingData.value = true;
  try {
    const [postsData, notesData, annData] = await Promise.all([
      request<PostItem[]>("/api/posts"),
      request<NoteItem[]>("/api/notes"),
      request<AnnouncementItem[]>("/api/announcements").catch(() => [] as AnnouncementItem[]),
    ]);
    posts.value = postsData;
    notes.value = notesData;
    announcements.value = annData;
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "加载数据失败"));
  } finally {
    loadingData.value = false;
  }
}

async function fetchFriends(): Promise<void> {
  if (!isLoggedIn.value) return;
  loadingFriends.value = true;
  try {
    const data = await request<FriendsOverviewResponse>("/api/friends");
    friendsList.value = data.friends || [];
    incomingFriendRequests.value = data.incoming || [];
    outgoingFriendRequests.value = data.outgoing || [];
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "加载好友列表失败"));
  } finally {
    loadingFriends.value = false;
  }
}

async function handleSearchUsers(): Promise<void> {
  const q = userSearchQuery.value.trim();
  if (!q) {
    userSearchResults.value = [];
    return;
  }
  searchingUsers.value = true;
  try {
    userSearchResults.value = await request<UserSearchItem[]>(
      `/api/users/search?q=${encodeURIComponent(q)}`
    );
    if (userSearchResults.value.length === 0) {
      showNotice("未找到匹配的用户");
    }
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "搜索用户失败"));
  } finally {
    searchingUsers.value = false;
  }
}

async function handleSendFriendRequest(targetId: string): Promise<void> {
  if (!isLoggedIn.value) {
    openAuthModal("login");
    return;
  }
  try {
    const res = await request<{ message?: string }>("/api/friends/request", {
      method: "POST",
      body: JSON.stringify({ target_user_id: targetId }),
    });
    showNotice(res.message || "好友申请已发送");
    await Promise.all([fetchFriends(), fetchConversations()]);
    if (userSearchQuery.value.trim()) await handleSearchUsers();
    if (viewingUserProfile.value?.user.id === targetId) {
      await openUserProfile(targetId);
    }
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "发送好友申请失败"));
  }
}

async function handleAcceptFriendRequest(friendshipId: string): Promise<void> {
  try {
    await request(`/api/friends/${friendshipId}/accept`, { method: "POST" });
    showNotice("已同意好友申请，现在可以开始私聊了");
    await Promise.all([fetchFriends(), fetchConversations()]);
    if (userSearchQuery.value.trim()) await handleSearchUsers();
    if (viewingUserProfile.value?.friendship_id === friendshipId) {
      await openUserProfile(viewingUserProfile.value.user.id);
    }
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "同意申请失败"));
  }
}

async function handleRemoveFriendship(friendshipId: string, label: string): Promise<void> {
  if (!window.confirm(`确定要${label}吗？`)) return;
  try {
    await request(`/api/friends/${friendshipId}`, { method: "DELETE" });
    showNotice("操作成功");
    await Promise.all([fetchFriends(), fetchConversations()]);
    if (userSearchQuery.value.trim()) await handleSearchUsers();
    if (viewingUserProfile.value?.friendship_id === friendshipId) {
      await openUserProfile(viewingUserProfile.value.user.id);
    }
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "操作失败"));
  }
}

async function fetchConversations(): Promise<void> {
  if (!isLoggedIn.value) return;
  try {
    const list = await request<ConversationItem[]>("/api/messages/conversations");
    conversations.value = list;
    unreadDmCount.value = list.reduce((sum, c) => sum + (c.unread_count || 0), 0);
  } catch {
    // silent refresh
  }
}

async function fetchChatMessages(peerId: string): Promise<void> {
  if (!isLoggedIn.value || !peerId) return;
  loadingMessages.value = true;
  try {
    directMessages.value = await request<DirectMessageItem[]>(`/api/messages/${peerId}`);
    await Promise.all([fetchConversations(), fetchNotifications()]);
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "加载聊天记录失败"));
  } finally {
    loadingMessages.value = false;
  }
}

async function selectChatPeer(conv: ConversationItem): Promise<void> {
  activeChatPeerId.value = conv.peer_id;
  activeChatPeerName.value = conv.peer_name;
  activeChatPeerUid.value = conv.peer_uid;
  await fetchChatMessages(conv.peer_id);
}

async function openChatWithPeer(peer: {
  id: string;
  uid: number;
  personal_id: string;
  username: string;
}): Promise<void> {
  viewingUserProfile.value = null;
  activeTab.value = "chat";
  chatSubTab.value = "dm";
  activeChatPeerId.value = peer.id;
  activeChatPeerName.value = peer.username;
  activeChatPeerUid.value = peer.uid;
  await fetchConversations();
  await fetchChatMessages(peer.id);
}

async function handleSendDirectMessage(): Promise<void> {
  if (!activeChatPeerId.value || !messageInput.value.trim()) return;
  sendingMessage.value = true;
  try {
    const msg = await request<DirectMessageItem>(`/api/messages/${activeChatPeerId.value}`, {
      method: "POST",
      body: JSON.stringify({ content: messageInput.value.trim() }),
    });
    directMessages.value.push(msg);
    messageInput.value = "";
    await fetchConversations();
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "发送消息失败"));
  } finally {
    sendingMessage.value = false;
  }
}

async function fetchNotifications(): Promise<void> {
  if (!isLoggedIn.value) return;
  loadingNotifications.value = true;
  try {
    const data = await request<NotificationsResponse>("/api/notifications");
    notificationsList.value = data.items || [];
    unreadNotifCount.value = data.unread_count || 0;
    unreadDmCount.value = data.unread_dm_count || 0;
  } catch {
    // silent
  } finally {
    loadingNotifications.value = false;
  }
}

async function handleMarkAllNotificationsRead(): Promise<void> {
  try {
    await request("/api/notifications/read-all", { method: "POST" });
    notificationsList.value = notificationsList.value.map((n) => ({ ...n, is_read: true }));
    unreadNotifCount.value = 0;
    showNotice("已全部标为已读");
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "操作失败"));
  }
}

async function handleClickNotification(item: NotificationItem): Promise<void> {
  if (!item.is_read) {
    item.is_read = true;
    unreadNotifCount.value = Math.max(0, unreadNotifCount.value - 1);
    void request(`/api/notifications/${item.id}/read`, { method: "POST" }).catch(() => {});
  }
  if (item.type === "announcement" && item.target_id) {
    const foundAnn = announcements.value.find((a) => a.id === item.target_id);
    if (foundAnn) {
      readingAnnouncement.value = foundAnn;
    } else {
      showAllAnnouncements.value = true;
    }
  } else if (item.type === "dm" && item.actor_id) {
    await openChatWithPeer({
      id: item.actor_id,
      uid: item.actor_uid || 0,
      personal_id: item.actor_id,
      username: item.actor_name || "好友",
    });
  } else if (item.target_id) {
    const found = posts.value.find((p) => p.id === item.target_id);
    if (found) readingPost.value = found;
    else activeTab.value = "community";
  }
}

async function openUserProfile(userKey: string): Promise<void> {
  if (!userKey) return;
  loadingUserProfile.value = true;
  viewingUserProfile.value = null;
  try {
    viewingUserProfile.value = await request<PublicUserProfileResponse>(
      `/api/users/${encodeURIComponent(userKey)}`
    );
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "加载用户主页失败"));
  } finally {
    loadingUserProfile.value = false;
  }
}

function startEditAnnouncement(ann: AnnouncementItem): void {
  editingAnnouncementId.value = ann.id;
  announcementTitle.value = ann.title;
  announcementContent.value = ann.content;
  announcementPinned.value = ann.is_pinned;
  announcementBroadcast.value = false;
}

function cancelEditAnnouncement(): void {
  editingAnnouncementId.value = null;
  announcementTitle.value = "";
  announcementContent.value = "";
  announcementPinned.value = true;
  announcementBroadcast.value = true;
}

async function handlePublishAnnouncement(): Promise<void> {
  if (!announcementTitle.value.trim() || !announcementContent.value.trim()) return;
  publishingAnnouncement.value = true;
  try {
    if (editingAnnouncementId.value) {
      const targetId = editingAnnouncementId.value;
      const updated = await request<{
        ok: boolean;
        id: string;
        title: string;
        content: string;
        is_pinned: boolean;
        notified_count?: number;
      }>(`/api/announcements/${targetId}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: announcementTitle.value.trim(),
          content: announcementContent.value.trim(),
          is_pinned: announcementPinned.value,
          broadcast: announcementBroadcast.value,
        }),
      });
      announcements.value = announcements.value
        .map((a) =>
          a.id === targetId
            ? { ...a, title: updated.title, content: updated.content, is_pinned: updated.is_pinned }
            : a
        )
        .sort(
          (a, b) =>
            Number(b.is_pinned) - Number(a.is_pinned) || b.created_at.localeCompare(a.created_at)
        );
      cancelEditAnnouncement();
      showNotice(
        updated.notified_count
          ? `公告已保存，并已同步播报给 ${updated.notified_count} 位用户`
          : "公告修改已保存"
      );
      if (updated.notified_count) void fetchNotifications();
    } else {
      const created = await request<AnnouncementItem>("/api/announcements", {
        method: "POST",
        body: JSON.stringify({
          title: announcementTitle.value.trim(),
          content: announcementContent.value.trim(),
          is_pinned: announcementPinned.value,
          broadcast: announcementBroadcast.value,
        }),
      });
      announcements.value = [created, ...announcements.value].sort(
        (a, b) =>
          Number(b.is_pinned) - Number(a.is_pinned) || b.created_at.localeCompare(a.created_at)
      );
      announcementTitle.value = "";
      announcementContent.value = "";
      showNotice(
        created.notified_count
          ? `公告已发布，并成功向全站 ${created.notified_count} 位用户播报通知`
          : "站点公告已发布"
      );
      if (created.notified_count) void fetchNotifications();
    }
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "发布公告失败"));
  } finally {
    publishingAnnouncement.value = false;
  }
}

async function handleBroadcastAnnouncement(ann: AnnouncementItem): Promise<void> {
  if (!window.confirm(`确定要向全站用户重新播报公告「${ann.title}」吗？`)) return;
  broadcastingAnnouncementId.value = ann.id;
  try {
    const res = await request<{ ok: boolean; notified_count: number }>(
      `/api/announcements/${ann.id}/broadcast`,
      { method: "POST" }
    );
    showNotice(`已向全站 ${res.notified_count} 位用户播报该公告通知`);
    void fetchNotifications();
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "全站播报失败"));
  } finally {
    broadcastingAnnouncementId.value = null;
  }
}

async function handleToggleAnnouncementPin(ann: AnnouncementItem): Promise<void> {
  try {
    const nextPinned = !ann.is_pinned;
    await request(`/api/announcements/${ann.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_pinned: nextPinned }),
    });
    ann.is_pinned = nextPinned;
    announcements.value.sort(
      (a, b) => Number(b.is_pinned) - Number(a.is_pinned) || b.created_at.localeCompare(a.created_at)
    );
    showNotice(nextPinned ? "公告已置顶" : "已取消置顶");
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "操作失败"));
  }
}

async function handleDeleteAnnouncement(id: string): Promise<void> {
  if (!window.confirm("确定要删除这条公告吗？")) return;
  try {
    await request(`/api/announcements/${id}`, { method: "DELETE" });
    announcements.value = announcements.value.filter((a) => a.id !== id);
    if (editingAnnouncementId.value === id) cancelEditAnnouncement();
    if (readingAnnouncement.value?.id === id) readingAnnouncement.value = null;
    showNotice("公告已删除");
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "删除公告失败"));
  }
}

async function fetchSocialData(): Promise<void> {
  if (!isLoggedIn.value) return;
  await Promise.all([fetchFriends(), fetchConversations(), fetchNotifications()]);
}

async function checkSession(): Promise<void> {
  if (!localStorage.getItem(TOKEN_KEY)) {
    clearUserSession();
    return;
  }
  try {
    const res = await request<AuthSessionResponse>("/api/auth/me");
    if (res.id) applyUserSession(res);
    else clearUserSession();
  } catch (err: unknown) {
    clearUserSession();
    if (err instanceof Error && err.message) showNotice(err.message);
  }
}

async function fetchAdminStatus(): Promise<void> {
  checkingAdminStatus.value = true;
  try {
    const res = await request<{ hasAdmin: boolean }>("/api/admin/status");
    hasAdminAccount.value = Boolean(res.hasAdmin);
  } catch {
    hasAdminAccount.value = true;
  } finally {
    checkingAdminStatus.value = false;
  }
}

async function fetchAdminUsers(): Promise<void> {
  if (!isAdmin.value) return;
  loadingAdmin.value = true;
  try {
    const res = await request<{ total: number; users: AdminUserItem[] }>("/api/admin/users");
    adminTotalUsers.value = res.total || 0;
    adminUsers.value = res.users || [];
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "获取用户列表失败"));
  } finally {
    loadingAdmin.value = false;
  }
}

function syncRoute(): void {
  isAdminRoute.value = window.location.pathname.replace(/\/+$/, "") === "/admin";
  authMsg.value = "";
  showPostModal.value = false;
  showAuthModal.value = false;
  regSuccessInfo.value = null;
  readingPost.value = null;
  readingAnnouncement.value = null;
  showAllAnnouncements.value = false;
  viewingUserProfile.value = null;
  if (isAdminRoute.value) {
    void fetchAdminStatus();
    if (isAdmin.value) {
      void fetchAdminUsers();
      void fetchAllData();
    }
  }
}

function goToPath(path: string): void {
  if (window.location.pathname !== path) window.history.pushState({}, "", path);
  syncRoute();
}

function toggleTheme(): void {
  theme.value = theme.value === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", theme.value);
  localStorage.setItem("secr3tzl_theme", theme.value);
}

function setPalette(key: PaletteKey): void {
  palette.value = key;
  document.documentElement.setAttribute("data-palette", key);
  localStorage.setItem("secr3tzl_palette", key);
}

function openProfileTab(): void {
  profileNameInput.value = displayCurrentUser.value;
  profileIdInput.value = userPersonalId.value;
  activeTab.value = "profile";
}

function navigateTab(tab: FrontendTab): void {
  if (tab === "profile") {
    openProfileTab();
    return;
  }
  if (tab === "moments") {
    activeTab.value = "community";
    communitySubTab.value = "moments";
    return;
  }
  if (tab === "notifications") {
    activeTab.value = "chat";
    chatSubTab.value = "notifications";
    if (isLoggedIn.value) void fetchNotifications();
    return;
  }
  activeTab.value = tab;
  if (tab === "friends" && isLoggedIn.value) void fetchFriends();
  if (tab === "chat" && isLoggedIn.value) {
    void fetchConversations();
    void fetchNotifications();
  }
}

function openAuthModal(mode: AuthMode = "login"): void {
  authMode.value = mode;
  authMsg.value = "";
  regSuccessInfo.value = null;
  passwordInput.value = "";
  confirmPasswordInput.value = "";
  pwdVisible.value.front = false;
  pwdVisible.value.frontConfirm = false;
  showAuthModal.value = true;
}

function closeAuthModal(): void {
  showAuthModal.value = false;
  regSuccessInfo.value = null;
}

function finishRegSuccess(): void {
  showAuthModal.value = false;
  regSuccessInfo.value = null;
}

function switchAuthMode(mode: AuthMode): void {
  authMode.value = mode;
  authMsg.value = "";
  passwordInput.value = "";
  confirmPasswordInput.value = "";
  pwdVisible.value.front = false;
  pwdVisible.value.frontConfirm = false;
}

function openPostModal(defaultPublic = true): void {
  if (!isLoggedIn.value) {
    openAuthModal("login");
    authMsg.value = "请先登录后再发布帖子";
    return;
  }
  if (isDisabledUser.value) {
    showNotice("您的账号已被管理员禁用，暂无法发布帖子");
    return;
  }
  postIsPublic.value = defaultPublic;
  showPostModal.value = true;
}

// 前台登录 / 注册
async function handleFrontendAuth(): Promise<void> {
  authMsg.value = "";
  const isLogin = authMode.value === "login";

  if (isLogin) {
    if (!accountInput.value.trim() || !passwordInput.value) {
      authMsg.value = "请输入 UID、个人 ID、用户名或邮箱，以及密码";
      return;
    }
  } else {
    const name = usernameInput.value.trim();
    if (!name || name.length < 2 || name.length > 20 || /\s/.test(name)) {
      authMsg.value = "用户名需为 2~20 位非空格字符";
      return;
    }
    const pwdErr = checkPwdError(passwordInput.value, confirmPasswordInput.value);
    if (pwdErr) {
      authMsg.value = pwdErr;
      return;
    }
  }

  authBusy.value = true;
  try {
    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const payload = isLogin
      ? {
          account: accountInput.value.trim(),
          password: passwordInput.value,
        }
      : {
          username: usernameInput.value.trim(),
          email: emailInput.value.trim() || undefined,
          password: passwordInput.value,
        };

    const res = await request<AuthSessionResponse>(endpoint, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    applyUserSession(res);
    passwordInput.value = "";
    confirmPasswordInput.value = "";
    await Promise.all([fetchAllData(), fetchSocialData()]);

    if (isLogin) {
      showAuthModal.value = false;
      showNotice(
        res.status === "disabled"
          ? "登录成功，但您的账号当前已被禁用，暂无法发帖或互动"
          : `登录成功，欢迎回来 ${res.username}（UID: #${res.uid}）`
      );
    } else {
      regSuccessInfo.value = {
        uid: res.uid,
        id: res.personal_id || res.id || "",
        username: res.username || "",
      };
    }
  } catch (err: unknown) {
    authMsg.value = getErrorMessage(err, "操作失败，请检查输入信息");
  } finally {
    authBusy.value = false;
  }
}

// 后台 /admin 独立登录
async function handleAdminLogin(): Promise<void> {
  authMsg.value = "";
  if (!adminLoginAccount.value.trim() || !adminLoginPassword.value) {
    authMsg.value = "请输入管理员 UID、个人 ID、用户名或邮箱，以及密码";
    return;
  }
  authBusy.value = true;
  try {
    const res = await request<AuthSessionResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        account: adminLoginAccount.value.trim(),
        password: adminLoginPassword.value,
      }),
    });
    applyUserSession(res);
    adminLoginPassword.value = "";
    await fetchAllData();
    if (res.role === "admin" && res.status === "active") {
      showNotice(`欢迎进入控制台，${res.username}（UID: #${res.uid}）`);
      await fetchAdminUsers();
    } else if (res.status === "disabled") {
      authMsg.value = "该账号已被禁用，无法进入管理控制台";
    } else {
      authMsg.value = "登录成功，但该账号暂未获得管理员权限";
    }
  } catch (err: unknown) {
    authMsg.value = getErrorMessage(err, "登录失败");
  } finally {
    authBusy.value = false;
  }
}

// 后台 /admin 首次初始化注册默认管理员 admin
async function handleAdminRegister(): Promise<void> {
  authMsg.value = "";
  const pwdErr = checkPwdError(adminRegPassword.value, adminRegConfirm.value);
  if (pwdErr) {
    authMsg.value = pwdErr;
    return;
  }
  authBusy.value = true;
  try {
    const res = await request<AuthSessionResponse>("/api/admin/register", {
      method: "POST",
      body: JSON.stringify({
        email: adminRegEmail.value.trim() || undefined,
        password: adminRegPassword.value,
      }),
    });
    applyUserSession(res);
    hasAdminAccount.value = true;
    adminRegPassword.value = "";
    adminRegConfirm.value = "";
    showNotice("默认管理员 admin（UID: #10000）创建成功！");
    await Promise.all([fetchAllData(), fetchAdminUsers()]);
  } catch (err: unknown) {
    authMsg.value = getErrorMessage(err, "注册失败");
  } finally {
    authBusy.value = false;
  }
}

async function handleLogout(): Promise<void> {
  clearUserSession();
  adminUsers.value = [];
  adminTotalUsers.value = 0;
  showNotice("已退出登录");
  await fetchAllData();
  if (isAdminRoute.value) {
    await fetchAdminStatus();
  }
}

async function handlePublishPost(): Promise<void> {
  if (!postTitle.value.trim() || !postContent.value.trim()) return;
  publishingPost.value = true;
  try {
    const created = await request<PostItem>("/api/posts", {
      method: "POST",
      body: JSON.stringify({
        title: postTitle.value.trim(),
        content: postContent.value.trim(),
        is_public: postIsPublic.value,
      }),
    });
    posts.value.unshift(created);
    postTitle.value = "";
    postContent.value = "";
    showPostModal.value = false;
    activeTab.value = created.is_public ? "community" : "private_space";
    showNotice(created.is_public ? "已发布到社区" : "已保存到私密空间");
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "发布失败"));
  } finally {
    publishingPost.value = false;
  }
}

async function handleTogglePostVisibility(post: PostItem): Promise<void> {
  const nextPublic = !post.is_public;
  try {
    await request<{ ok: boolean; is_public: boolean }>(`/api/posts/${post.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_public: nextPublic }),
    });
    post.is_public = nextPublic;
    if (readingPost.value?.id === post.id) {
      readingPost.value = { ...post, is_public: nextPublic };
    }
    showNotice(nextPublic ? "帖子已转为社区公开" : "帖子已转为仅自己可见");
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "切换失败"));
  }
}

async function handleDeletePost(id: string): Promise<void> {
  try {
    await request<{ ok: boolean }>(`/api/posts/${id}`, { method: "DELETE" });
    posts.value = posts.value.filter((p) => p.id !== id);
    if (readingPost.value?.id === id) readingPost.value = null;
    if (openCommentPostId.value === id) {
      resetCommentsState();
    }
    showNotice("已删除帖子");
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "删除失败"));
  }
}

// 帖子点赞
async function handleToggleLike(post: PostItem): Promise<void> {
  if (!isLoggedIn.value) {
    openAuthModal("login");
    authMsg.value = "请先登录后再点赞";
    return;
  }
  try {
    const res = await request<{ liked: boolean; like_count: number }>(
      `/api/posts/${post.id}/like`,
      { method: "POST" }
    );
    post.liked_by_me = res.liked;
    post.like_count = res.like_count;
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "点赞操作失败"));
  }
}

// 展开评论面板
async function toggleCommentsPanel(postId: string): Promise<void> {
  if (openCommentPostId.value === postId) {
    resetCommentsState();
    return;
  }
  openCommentPostId.value = postId;
  commentInput.value = "";
  replyTarget.value = null;
  loadingComments.value = true;
  try {
    postComments.value = await request<CommentItem[]>(`/api/posts/${postId}/comments`);
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "加载评论失败"));
  } finally {
    loadingComments.value = false;
  }
}

// 选定楼中楼回复对象
function startReply(rootId: string, targetName: string): void {
  if (!isLoggedIn.value) {
    openAuthModal("login");
    authMsg.value = "请先登录后再回复评论";
    return;
  }
  if (isDisabledUser.value) {
    showNotice("您的账号已被禁用，暂无法回复评论");
    return;
  }
  replyTarget.value = { parentId: rootId, replyToName: targetName };
}

// 提交评论或楼中楼回复
async function handleSubmitComment(post: PostItem): Promise<void> {
  if (!isLoggedIn.value) {
    openAuthModal("login");
    authMsg.value = "请先登录后再发表评论";
    return;
  }
  const content = commentInput.value.trim();
  if (!content) return;
  submittingComment.value = true;
  try {
    const payload: { content: string; parent_id?: string; reply_to_name?: string } = { content };
    if (replyTarget.value) {
      payload.parent_id = replyTarget.value.parentId;
      payload.reply_to_name = replyTarget.value.replyToName;
    }
    const created = await request<CommentItem>(`/api/posts/${post.id}/comments`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    postComments.value.push(created);
    post.comment_count = (post.comment_count || 0) + 1;
    commentInput.value = "";
    replyTarget.value = null;
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "评论失败"));
  } finally {
    submittingComment.value = false;
  }
}

// 评论点赞
async function handleToggleCommentLike(post: PostItem, commentId: string): Promise<void> {
  if (!isLoggedIn.value) {
    openAuthModal("login");
    authMsg.value = "请先登录后再给评论点赞";
    return;
  }
  try {
    const res = await request<{ liked: boolean; like_count: number }>(
      `/api/posts/${post.id}/comments/${commentId}/like`,
      { method: "POST" }
    );
    const target = postComments.value.find((c) => c.id === commentId);
    if (target) {
      target.liked_by_me = res.liked;
      target.like_count = res.like_count;
    }
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "点赞失败"));
  }
}

// 删除评论
async function handleDeleteComment(post: PostItem, commentId: string): Promise<void> {
  try {
    const res = await request<{ ok: boolean; comment_count: number }>(
      `/api/posts/${post.id}/comments/${commentId}`,
      { method: "DELETE" }
    );
    postComments.value = postComments.value.filter(
      (c) => c.id !== commentId && c.parent_id !== commentId
    );
    post.comment_count =
      typeof res.comment_count === "number"
        ? res.comment_count
        : Math.max(0, (post.comment_count || 1) - 1);
    if (replyTarget.value?.parentId === commentId) replyTarget.value = null;
    showNotice("已删除评论");
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "删除评论失败"));
  }
}

async function handlePublishNote(): Promise<void> {
  if (!noteContent.value.trim()) return;
  publishingNote.value = true;
  try {
    const created = await request<NoteItem>("/api/notes", {
      method: "POST",
      body: JSON.stringify({
        content: noteContent.value.trim(),
        mood: mood.value,
        is_public: noteIsPublic.value,
      }),
    });
    notes.value.unshift(created);
    noteContent.value = "";
    showNotice(created.is_public ? "已发布公开日常" : "已保存到私密空间");
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "发布失败"));
  } finally {
    publishingNote.value = false;
  }
}

async function handleToggleNoteVisibility(note: NoteItem): Promise<void> {
  const nextPublic = !note.is_public;
  try {
    await request<{ ok: boolean; is_public: boolean }>(`/api/notes/${note.id}`, {
      method: "PATCH",
      body: JSON.stringify({ is_public: nextPublic }),
    });
    note.is_public = nextPublic;
    showNotice(nextPublic ? "日常已转为公开" : "日常已设为仅自己可见");
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "切换失败"));
  }
}

async function handleDeleteNote(id: string): Promise<void> {
  try {
    await request<{ ok: boolean }>(`/api/notes/${id}`, { method: "DELETE" });
    notes.value = notes.value.filter((n) => n.id !== id);
    showNotice("已删除日常");
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "删除失败"));
  }
}

async function handleUpdateUsername(): Promise<void> {
  const nextName = profileNameInput.value.trim();
  if (!nextName || nextName.length < 2 || nextName.length > 20 || /\s/.test(nextName)) {
    showNotice("用户名需为 2~20 位非空格字符");
    return;
  }
  savingProfile.value = true;
  try {
    const res = await request<{ ok: boolean; username: string }>("/api/user/profile", {
      method: "PATCH",
      body: JSON.stringify({ username: nextName }),
    });
    userName.value = res.username;
    showNotice("用户名已更新");
    await fetchAllData();
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "更新失败"));
  } finally {
    savingProfile.value = false;
  }
}

async function handleUpdatePersonalId(): Promise<void> {
  const nextId = profileIdInput.value.trim();
  if (!/^[a-zA-Z0-9_-]{3,24}$/.test(nextId)) {
    showNotice("个人 ID 需为 3~24 位字母、数字、下划线或短横线");
    return;
  }
  if (!window.confirm(`确认将个人 ID 修改为「${nextId}」吗？修改后需间隔 7 天才可再次修改。`)) {
    return;
  }
  savingPersonalId.value = true;
  try {
    const res = await request<{
      ok: boolean;
      personal_id: string;
      can_change_personal_id?: boolean;
      next_personal_id_change_at?: string | null;
    }>("/api/user/personal-id", {
      method: "PATCH",
      body: JSON.stringify({ personal_id: nextId }),
    });
    userPersonalId.value = res.personal_id;
    personalIdChanged.value = res.can_change_personal_id === false || true;
    nextPersonalIdChangeAt.value = res.next_personal_id_change_at ?? null;
    profileIdInput.value = res.personal_id;
    showNotice("个人 ID 修改成功（7 天后可再次修改）");
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "修改个人 ID 失败"));
  } finally {
    savingPersonalId.value = false;
  }
}

async function handleToggleUserRole(targetUser: AdminUserItem): Promise<void> {
  const nextRole: UserRole = targetUser.role === "admin" ? "user" : "admin";
  try {
    await request<{ ok: boolean; role: UserRole }>(`/api/admin/users/${targetUser.id}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role: nextRole }),
    });
    targetUser.role = nextRole;
    showNotice(
      nextRole === "admin"
        ? `已授予 ${targetUser.username} (#${targetUser.uid}) 管理员权限`
        : `已取消 ${targetUser.username} (#${targetUser.uid}) 的管理员权限`
    );
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "权限修改失败"));
  }
}

// 管理员封号 / 禁用 / 解禁
async function handleSetUserStatus(
  targetUser: AdminUserItem,
  nextStatus: UserStatus
): Promise<void> {
  const actionMap: Record<UserStatus, string> = {
    banned: `封号（将禁止 ${targetUser.username} 登录并强制下线）`,
    disabled: `禁用（将禁止 ${targetUser.username} 发帖、评论与点赞）`,
    active: `解禁（恢复 ${targetUser.username} 为正常状态）`,
  };
  if (nextStatus === "banned") {
    if (!window.confirm(`确认对用户「${targetUser.username} (#${targetUser.uid})」执行封号吗？`)) {
      return;
    }
  }
  try {
    await request<{ ok: boolean; status: UserStatus }>(
      `/api/admin/users/${targetUser.id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      }
    );
    targetUser.status = nextStatus;
    showNotice(`已执行：${actionMap[nextStatus]}`);
  } catch (err: unknown) {
    showNotice(getErrorMessage(err, "状态更新失败"));
  }
}

let timer: number | null = null;
onMounted(async () => {
  const savedTheme = localStorage.getItem("secr3tzl_theme");
  theme.value = savedTheme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", theme.value);

  const savedPalette = localStorage.getItem("secr3tzl_palette");
  const matched = PALETTES.find((p) => p.key === savedPalette);
  palette.value = matched ? matched.key : "ocean";
  document.documentElement.setAttribute("data-palette", palette.value);

  const updateClock = () => {
    clockText.value = new Date().toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };
  updateClock();
  timer = window.setInterval(updateClock, 1000);

  window.addEventListener("popstate", syncRoute);
  await checkSession();
  await Promise.all([fetchAllData(), fetchSocialData()]);
  if (isAdminRoute.value) {
    await fetchAdminStatus();
    if (isAdmin.value) await fetchAdminUsers();
  }
});

onUnmounted(() => {
  if (timer !== null) window.clearInterval(timer);
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  window.removeEventListener("popstate", syncRoute);
});
</script>

<template>
  <!-- 全局悬浮 Toast（前后台共用） -->
  <ToastBanner :message="toastMsg" @dismiss="dismissToast" />

  <!-- 独立 /admin 管理控制台 -->
  <AdminConsoleView
    v-if="isAdminRoute"
    v-model:admin-sub-tab="adminSubTab"
    v-model:admin-user-query="adminUserQuery"
    v-model:admin-status-filter="adminStatusFilter"
    v-model:admin-login-account="adminLoginAccount"
    v-model:admin-login-password="adminLoginPassword"
    v-model:admin-reg-email="adminRegEmail"
    v-model:admin-reg-password="adminRegPassword"
    v-model:admin-reg-confirm="adminRegConfirm"
    :is-logged-in="isLoggedIn"
    :is-admin="isAdmin"
    :user-id="userId"
    :user-uid="userUid"
    :user-personal-id="userPersonalId"
    :display-current-user="displayCurrentUser"
    :theme="theme"
    :palette="palette"
    :palettes="PALETTES"
    :has-admin-account="hasAdminAccount"
    :checking-admin-status="checkingAdminStatus"
    :admin-pwd-checks="adminPwdChecks"
    :show-admin-login-pwd="pwdVisible.adminLogin"
    :show-admin-reg-pwd="pwdVisible.adminReg"
    :show-admin-reg-confirm-pwd="pwdVisible.adminRegConfirm"
    :auth-msg="authMsg"
    :auth-busy="authBusy"
    :admin-users="adminUsers"
    :filtered-admin-users="filteredAdminUsers"
    :admin-total-users="adminTotalUsers"
    :restricted-users-count="restrictedUsersCount"
    :public-posts="publicPosts"
    :announcements="announcements"
    :editing-announcement-id="editingAnnouncementId"
    v-model:announcement-title="announcementTitle"
    v-model:announcement-content="announcementContent"
    v-model:announcement-pinned="announcementPinned"
    v-model:announcement-broadcast="announcementBroadcast"
    :publishing-announcement="publishingAnnouncement"
    :broadcasting-announcement-id="broadcastingAnnouncementId"
    :loading-admin="loadingAdmin"
    @toggle-admin-login-pwd="pwdVisible.adminLogin = !pwdVisible.adminLogin"
    @toggle-admin-reg-pwd="pwdVisible.adminReg = !pwdVisible.adminReg"
    @toggle-admin-reg-confirm-pwd="pwdVisible.adminRegConfirm = !pwdVisible.adminRegConfirm"
    @admin-login="handleAdminLogin"
    @admin-register="handleAdminRegister"
    @refresh-users="fetchAdminUsers"
    @refresh-posts="fetchAllData"
    @publish-announcement="handlePublishAnnouncement"
    @start-edit-announcement="startEditAnnouncement"
    @cancel-edit-announcement="cancelEditAnnouncement"
    @broadcast-announcement="handleBroadcastAnnouncement"
    @read-announcement="readingAnnouncement = $event"
    @toggle-announcement-pin="handleToggleAnnouncementPin"
    @delete-announcement="handleDeleteAnnouncement"
    @toggle-user-role="handleToggleUserRole"
    @set-user-status="handleSetUserStatus"
    @read-post="readingPost = $event"
    @delete-post="handleDeletePost"
    @set-palette="setPalette"
    @toggle-theme="toggleTheme"
    @go-home="goToPath('/')"
    @logout="handleLogout"
  />

  <!-- 前台主社区界面 -->
  <div v-else class="site-wrapper">
    <NavHeader
      :active-tab="activeTab"
      :is-logged-in="isLoggedIn"
      :is-admin="isAdmin"
      :display-current-user="displayCurrentUser"
      :user-uid="userUid"
      :theme="theme"
      :palette="palette"
      :palettes="PALETTES"
      :unread-dm-count="unreadDmCount"
      :unread-notif-count="unreadNotifCount"
      :incoming-friend-count="incomingFriendRequests.length"
      @update:active-tab="navigateTab"
      @open-post="openPostModal"
      @open-profile="openProfileTab"
      @go-admin="goToPath('/admin')"
      @set-palette="setPalette"
      @toggle-theme="toggleTheme"
      @open-auth="openAuthModal"
      @logout="handleLogout"
    />

    <main class="main-container">
      <!-- 全站顶部最新置顶公告播报条 -->
      <div v-if="topPinnedAnnouncement" class="broadcast-banner">
        <div class="broadcast-banner-left" @click="readingAnnouncement = topPinnedAnnouncement">
          <span class="broadcast-badge icon-inline">
            <AppIcon name="megaphone" :size="13" />
            <span>官方播报</span>
          </span>
          <strong class="broadcast-title">{{ topPinnedAnnouncement.title }}</strong>
          <span class="broadcast-snippet">{{ topPinnedAnnouncement.content }}</span>
        </div>
        <div class="row-gap" style="flex-shrink: 0">
          <button
            type="button"
            class="btn-mini icon-inline"
            @click="readingAnnouncement = topPinnedAnnouncement"
          >
            <AppIcon name="eye" :size="12" />
            <span>查看详情</span>
          </button>
          <button
            type="button"
            class="modal-close-btn"
            style="width: 28px; height: 28px"
            title="暂时收起"
            @click="dismissBroadcastBanner(topPinnedAnnouncement.id)"
          >
            <AppIcon name="x" :size="14" />
          </button>
        </div>
      </div>

      <div v-if="isDisabledUser" class="warn-bar icon-inline">
        <AppIcon name="alert-triangle" :size="17" />
        <span>您的账号当前已被管理员禁用，暂无法发布帖子、日常、评论、点赞或修改资料。</span>
      </div>

      <HomeView
        v-if="activeTab === 'home'"
        :is-logged-in="isLoggedIn"
        :display-current-user="displayCurrentUser"
        :user-uid="userUid"
        :user-personal-id="userPersonalId"
        :clock-text="clockText"
        :loading-data="loadingData"
        :public-posts="publicPosts"
        :public-notes="publicNotes"
        :announcements="announcements"
        @navigate="navigateTab"
        @read-post="readingPost = $event"
        @open-auth="openAuthModal"
        @read-announcement="readingAnnouncement = $event"
        @open-all-announcements="showAllAnnouncements = true"
      />

      <!-- 社区与日常动态（双子模块合并） -->
      <div v-else-if="activeTab === 'community'" class="col-gap">
        <div class="module-tabs-bar" role="tablist" aria-label="社区子模块">
          <button
            type="button"
            role="tab"
            class="module-tab-btn"
            :class="{ active: communitySubTab === 'posts' }"
            :aria-selected="communitySubTab === 'posts'"
            @click="communitySubTab = 'posts'"
          >
            <AppIcon name="compass" :size="16" />
            <span>社区帖子</span>
            <span class="module-tab-count">{{ publicPosts.length }}</span>
          </button>
          <button
            type="button"
            role="tab"
            class="module-tab-btn"
            :class="{ active: communitySubTab === 'moments' }"
            :aria-selected="communitySubTab === 'moments'"
            @click="communitySubTab = 'moments'"
          >
            <AppIcon name="sparkles" :size="16" />
            <span>日常动态</span>
            <span class="module-tab-count">{{ publicNotes.length }}</span>
          </button>
        </div>

        <CommunityView
          v-if="communitySubTab === 'posts'"
          v-model:comment-input="commentInput"
          :public-posts="publicPosts"
          :loading-data="loadingData"
          :is-logged-in="isLoggedIn"
          :is-admin="isAdmin"
          :is-disabled-user="isDisabledUser"
          :open-comment-post-id="openCommentPostId"
          :comment-tree="commentTree"
          :loading-comments="loadingComments"
          :reply-target="replyTarget"
          :submitting-comment="submittingComment"
          @open-post="openPostModal"
          @read-post="readingPost = $event"
          @toggle-like="handleToggleLike"
          @toggle-comments="toggleCommentsPanel"
          @toggle-visibility="handleTogglePostVisibility"
          @delete-post="handleDeletePost"
          @toggle-comment-like="handleToggleCommentLike"
          @start-reply="startReply"
          @cancel-reply="replyTarget = null"
          @delete-comment="handleDeleteComment"
          @submit-comment="handleSubmitComment"
        />

        <MomentsView
          v-else
          v-model:note-content="noteContent"
          v-model:mood="mood"
          :public-notes="publicNotes"
          :is-logged-in="isLoggedIn"
          :is-admin="isAdmin"
          :is-disabled-user="isDisabledUser"
          :note-is-public="noteIsPublic"
          :publishing-note="publishingNote"
          :moods="MOODS"
          @toggle-note-public="noteIsPublic = !noteIsPublic"
          @publish-note="handlePublishNote"
          @open-auth="openAuthModal"
          @toggle-note-visibility="handleToggleNoteVisibility"
          @delete-note="handleDeleteNote"
        />
      </div>

      <FriendsView
        v-else-if="activeTab === 'friends'"
        v-model:user-search-query="userSearchQuery"
        :is-logged-in="isLoggedIn"
        :is-disabled-user="isDisabledUser"
        :friends="friendsList"
        :incoming-requests="incomingFriendRequests"
        :outgoing-requests="outgoingFriendRequests"
        :loading-friends="loadingFriends"
        :user-search-results="userSearchResults"
        :searching-users="searchingUsers"
        @open-auth="openAuthModal"
        @refresh-friends="fetchFriends"
        @search-users="handleSearchUsers"
        @send-request="handleSendFriendRequest"
        @accept-request="handleAcceptFriendRequest"
        @remove-friendship="handleRemoveFriendship"
        @open-chat="openChatWithPeer"
        @open-user="openUserProfile"
      />

      <!-- 私聊与通知（双子模块合并） -->
      <div v-else-if="activeTab === 'chat'" class="col-gap">
        <div class="module-tabs-bar" role="tablist" aria-label="私聊与通知子模块">
          <button
            type="button"
            role="tab"
            class="module-tab-btn"
            :class="{ active: chatSubTab === 'dm' }"
            :aria-selected="chatSubTab === 'dm'"
            @click="chatSubTab = 'dm'; isLoggedIn && fetchConversations()"
          >
            <AppIcon name="message-circle" :size="16" />
            <span>好友私聊</span>
            <span v-if="isLoggedIn && unreadDmCount > 0" class="nav-badge">
              {{ unreadDmCount > 99 ? "99+" : unreadDmCount }}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            class="module-tab-btn"
            :class="{ active: chatSubTab === 'notifications' }"
            :aria-selected="chatSubTab === 'notifications'"
            @click="chatSubTab = 'notifications'; isLoggedIn && fetchNotifications()"
          >
            <AppIcon name="bell" :size="16" />
            <span>消息通知</span>
            <span v-if="isLoggedIn && unreadNotifCount > 0" class="nav-badge">
              {{ unreadNotifCount > 99 ? "99+" : unreadNotifCount }}
            </span>
          </button>
        </div>

        <ChatView
          v-if="chatSubTab === 'dm'"
          v-model:message-input="messageInput"
          :is-logged-in="isLoggedIn"
          :is-disabled-user="isDisabledUser"
          :conversations="conversations"
          :active-peer-id="activeChatPeerId"
          :active-peer-name="activeChatPeerName"
          :active-peer-uid="activeChatPeerUid"
          :messages="directMessages"
          :loading-messages="loadingMessages"
          :sending-message="sendingMessage"
          @open-auth="openAuthModal"
          @go-friends="navigateTab('friends')"
          @refresh-conversations="fetchConversations"
          @select-peer="selectChatPeer"
          @refresh-messages="activeChatPeerId && fetchChatMessages(activeChatPeerId)"
          @send-message="handleSendDirectMessage"
          @open-user="openUserProfile"
        />

        <NotificationsView
          v-else
          :is-logged-in="isLoggedIn"
          :notifications="notificationsList"
          :unread-count="unreadNotifCount"
          :loading-notifications="loadingNotifications"
          @open-auth="openAuthModal"
          @refresh="fetchNotifications"
          @mark-all-read="handleMarkAllNotificationsRead"
          @click-item="handleClickNotification"
        />
      </div>

      <PrivateSpaceView
        v-else-if="activeTab === 'private_space'"
        :is-logged-in="isLoggedIn"
        :private-posts="privatePosts"
        :private-notes="privateNotes"
        @open-auth="openAuthModal"
        @open-post="openPostModal"
        @read-post="readingPost = $event"
        @toggle-post-visibility="handleTogglePostVisibility"
        @delete-post="handleDeletePost"
        @toggle-note-visibility="handleToggleNoteVisibility"
        @delete-note="handleDeleteNote"
      />

      <ProfileView
        v-else-if="activeTab === 'profile' && isLoggedIn"
        v-model:profile-name-input="profileNameInput"
        v-model:profile-id-input="profileIdInput"
        :user-id="userId"
        :user-uid="userUid"
        :user-personal-id="userPersonalId"
        :personal-id-changed="personalIdChanged"
        :next-personal-id-change-at="nextPersonalIdChangeAt"
        :user-email="userEmail"
        :user-status="userStatus"
        :is-admin="isAdmin"
        :is-disabled-user="isDisabledUser"
        :saving-profile="savingProfile"
        :saving-personal-id="savingPersonalId"
        @copy="handleCopy"
        @update-personal-id="handleUpdatePersonalId"
        @update-username="handleUpdateUsername"
      />
    </main>

    <footer class="site-footer">
      <p>© 2026 Secr3tZL 保留所有权利 本网站是基于Vue 3 + Cloudflare D1 构建的社区</p>
    </footer>
  </div>

  <!-- 全局模态框套件（发布帖子 / 登录注册 / 全文阅读） -->
  <CommunityModals
    v-model:post-title="postTitle"
    v-model:post-content="postContent"
    v-model:post-is-public="postIsPublic"
    v-model:account-input="accountInput"
    v-model:username-input="usernameInput"
    v-model:email-input="emailInput"
    v-model:password-input="passwordInput"
    v-model:confirm-password-input="confirmPasswordInput"
    :show-post-modal="showPostModal"
    :publishing-post="publishingPost"
    :show-auth-modal="showAuthModal"
    :auth-mode="authMode"
    :auth-msg="authMsg"
    :auth-busy="authBusy"
    :reg-success-info="regSuccessInfo"
    :reg-pwd-checks="regPwdChecks"
    :show-front-pwd="pwdVisible.front"
    :show-front-confirm-pwd="pwdVisible.frontConfirm"
    :reading-post="readingPost"
    @close-post-modal="showPostModal = false"
    @publish-post="handlePublishPost"
    @close-auth-modal="closeAuthModal"
    @switch-auth-mode="switchAuthMode"
    @toggle-front-pwd="pwdVisible.front = !pwdVisible.front"
    @toggle-front-confirm-pwd="pwdVisible.frontConfirm = !pwdVisible.frontConfirm"
    @submit-auth="handleFrontendAuth"
    @copy="handleCopy"
    @finish-reg-success="finishRegSuccess"
    @close-reading-post="readingPost = null"
  />

  <UserProfileModal
    :profile="viewingUserProfile"
    :loading="loadingUserProfile"
    :is-logged-in="isLoggedIn"
    :is-disabled-user="isDisabledUser"
    @close="viewingUserProfile = null; loadingUserProfile = false"
    @send-request="handleSendFriendRequest"
    @accept-request="handleAcceptFriendRequest"
    @remove-friendship="handleRemoveFriendship"
    @open-chat="openChatWithPeer"
    @read-post="readingPost = $event; viewingUserProfile = null"
  />

  <AnnouncementModal
    :active-announcement="readingAnnouncement"
    :show-all-list="showAllAnnouncements"
    :announcements="announcements"
    @close="readingAnnouncement = null; showAllAnnouncements = false"
    @select="readingAnnouncement = $event"
    @back-to-list="readingAnnouncement = null; showAllAnnouncements = true"
  />
</template>
