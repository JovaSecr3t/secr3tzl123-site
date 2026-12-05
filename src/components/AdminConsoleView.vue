<script setup lang="ts">
import { computed } from "vue";
import type {
  AdminSubTab,
  AdminUserItem,
  AnnouncementItem,
  PaletteKey,
  PaletteOption,
  PostItem,
  PwdChecks,
  ThemeMode,
  UserStatus,
} from "../types/community";
import { formatTime, getInitials, getStatusLabel } from "../utils/community";
import AppIcon from "./AppIcon.vue";

const props = defineProps<{
  isLoggedIn: boolean;
  isAdmin: boolean;
  userId: string | null;
  userUid: number | null;
  userPersonalId: string;
  displayCurrentUser: string;
  theme: ThemeMode;
  palette: PaletteKey;
  palettes: PaletteOption[];
  hasAdminAccount: boolean;
  checkingAdminStatus: boolean;
  adminSubTab: AdminSubTab;
  adminUserQuery: string;
  adminStatusFilter: "all" | UserStatus;
  adminLoginAccount: string;
  adminLoginPassword: string;
  adminRegEmail: string;
  adminRegPassword: string;
  adminRegConfirm: string;
  adminPwdChecks: PwdChecks;
  showAdminLoginPwd: boolean;
  showAdminRegPwd: boolean;
  showAdminRegConfirmPwd: boolean;
  authMsg: string;
  authBusy: boolean;
  adminUsers: AdminUserItem[];
  filteredAdminUsers: AdminUserItem[];
  adminTotalUsers: number;
  restrictedUsersCount: number;
  publicPosts: PostItem[];
  announcements: AnnouncementItem[];
  editingAnnouncementId: string | null;
  announcementTitle: string;
  announcementContent: string;
  announcementPinned: boolean;
  announcementBroadcast: boolean;
  publishingAnnouncement: boolean;
  broadcastingAnnouncementId: string | null;
  loadingAdmin: boolean;
}>();

const emit = defineEmits<{
  (e: "update:adminSubTab", tab: AdminSubTab): void;
  (e: "update:adminUserQuery", q: string): void;
  (e: "update:adminStatusFilter", f: "all" | UserStatus): void;
  (e: "update:adminLoginAccount", v: string): void;
  (e: "update:adminLoginPassword", v: string): void;
  (e: "update:adminRegEmail", v: string): void;
  (e: "update:adminRegPassword", v: string): void;
  (e: "update:adminRegConfirm", v: string): void;
  (e: "update:announcementTitle", v: string): void;
  (e: "update:announcementContent", v: string): void;
  (e: "update:announcementPinned", v: boolean): void;
  (e: "update:announcementBroadcast", v: boolean): void;
  (e: "toggle-admin-login-pwd"): void;
  (e: "toggle-admin-reg-pwd"): void;
  (e: "toggle-admin-reg-confirm-pwd"): void;
  (e: "admin-login"): void;
  (e: "admin-register"): void;
  (e: "refresh-users"): void;
  (e: "refresh-posts"): void;
  (e: "publish-announcement"): void;
  (e: "start-edit-announcement", ann: AnnouncementItem): void;
  (e: "cancel-edit-announcement"): void;
  (e: "broadcast-announcement", ann: AnnouncementItem): void;
  (e: "read-announcement", ann: AnnouncementItem): void;
  (e: "toggle-announcement-pin", ann: AnnouncementItem): void;
  (e: "delete-announcement", id: string): void;
  (e: "toggle-user-role", user: AdminUserItem): void;
  (e: "set-user-status", user: AdminUserItem, status: UserStatus): void;
  (e: "read-post", post: PostItem): void;
  (e: "delete-post", id: string): void;
  (e: "set-palette", key: PaletteKey): void;
  (e: "toggle-theme"): void;
  (e: "go-home"): void;
  (e: "logout"): void;
}>();

const ANNOUNCEMENT_PRESETS = ["更新内容", "重要公告", "系统维护", "社区活动"] as const;

function applyAnnouncementTag(tag: string): void {
  const clean = props.announcementTitle.replace(/^【[^】]{1,12}】\s*/, "");
  emit("update:announcementTitle", `【${tag}】${clean}`);
}

const adminCount = computed(
  () => props.adminUsers.filter((u) => u.role === "admin").length
);
const activeUsersCount = computed(
  () => props.adminUsers.filter((u) => (u.status || "active") === "active").length
);
const disabledUsersCount = computed(
  () => props.adminUsers.filter((u) => u.status === "disabled").length
);
const bannedUsersCount = computed(
  () => props.adminUsers.filter((u) => u.status === "banned").length
);
</script>

<template>
  <div class="console-shell">
    <aside class="console-sidebar">
      <div class="console-brand">
        <span class="console-logo">
          <AppIcon name="shield" :size="19" />
        </span>
        <div>
          <div class="console-brand-title">站点管理控制台</div>
          <div class="console-brand-sub">独立路由 · /admin</div>
        </div>
      </div>

      <div v-if="isLoggedIn" class="console-user-card">
        <div class="console-user-avatar">{{ getInitials(displayCurrentUser) }}</div>
        <div class="console-user-meta">
          <div class="console-user-name">{{ displayCurrentUser }}</div>
          <div class="console-user-sub">
            <span class="status-dot" />
            <span>UID #{{ userUid ?? "-" }}</span>
          </div>
        </div>
      </div>

      <nav v-if="isLoggedIn && isAdmin" class="console-nav">
        <div class="console-nav-label">核心管理</div>
        <button
          type="button"
          class="console-nav-item"
          :class="{ active: adminSubTab === 'users' }"
          @click="
            $emit('update:adminSubTab', 'users');
            $emit('refresh-users');
          "
        >
          <span class="console-nav-left">
            <AppIcon name="users" :size="17" />
            <span>用户与风控管理</span>
          </span>
          <span class="console-nav-count">{{ adminTotalUsers }}</span>
        </button>
        <button
          type="button"
          class="console-nav-item"
          :class="{ active: adminSubTab === 'posts' }"
          @click="
            $emit('update:adminSubTab', 'posts');
            $emit('refresh-posts');
          "
        >
          <span class="console-nav-left">
            <AppIcon name="file-text" :size="17" />
            <span>社区公开内容审核</span>
          </span>
          <span class="console-nav-count">{{ publicPosts.length }}</span>
        </button>
        <button
          type="button"
          class="console-nav-item"
          :class="{ active: adminSubTab === 'announcements' }"
          @click="
            $emit('update:adminSubTab', 'announcements');
            $emit('refresh-posts');
          "
        >
          <span class="console-nav-left">
            <AppIcon name="megaphone" :size="17" />
            <span>公告与全站播报</span>
          </span>
          <span class="console-nav-count">{{ announcements.length }}</span>
        </button>
      </nav>

      <div class="console-sidebar-footer">
        <div class="palette-picker" style="justify-content: center" title="切换整页背景色系">
          <button
            v-for="p in palettes"
            :key="p.key"
            type="button"
            class="palette-dot"
            :class="{ active: palette === p.key }"
            :style="{ background: p.color }"
            :title="p.label"
            @click="$emit('set-palette', p.key)"
          />
        </div>
        <button type="button" class="console-side-btn" @click="$emit('toggle-theme')">
          <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" :size="15" />
          <span>{{ theme === "dark" ? "切换浅色外观" : "切换深色外观" }}</span>
        </button>
        <button type="button" class="console-side-btn" @click="$emit('go-home')">
          <AppIcon name="arrow-left" :size="15" />
          <span>返回社区前台</span>
        </button>
        <button
          v-if="isLoggedIn"
          type="button"
          class="console-side-btn danger"
          @click="$emit('logout')"
        >
          <AppIcon name="log-out" :size="15" />
          <span>退出登录 ({{ displayCurrentUser }})</span>
        </button>
      </div>
    </aside>

    <section class="console-main">
      <header class="console-header">
        <div>
          <div class="console-eyebrow">
            <AppIcon name="shield-check" :size="13" />
            <span>ADMIN CONSOLE</span>
          </div>
          <h1 class="console-title">
            {{
              !isLoggedIn
                ? "管理员身份验证"
                : !isAdmin
                ? "权限不足"
                : adminSubTab === "users"
                ? "用户、UID 与账号风控"
                : adminSubTab === "announcements"
                ? "站点公告与全站通知播报"
                : "社区公开内容审核"
            }}
          </h1>
          <p class="card-meta" style="margin-top: 4px">
            {{
              isLoggedIn
                ? `当前登录：${displayCurrentUser} · UID #${userUid ?? "-"} · 个人 ID ${userPersonalId}`
                : "仅限管理员账号访问 /admin"
            }}
          </p>
        </div>

        <div class="row-gap">
          <button
            v-if="isLoggedIn && isAdmin"
            type="button"
            class="btn-ghost icon-inline"
            @click="adminSubTab === 'users' ? $emit('refresh-users') : $emit('refresh-posts')"
          >
            <AppIcon name="refresh" :size="14" />
            <span>同步数据</span>
          </button>
        </div>
      </header>

      <!-- 1. 未登录 -->
      <div v-if="!isLoggedIn" class="console-auth-box">
        <div v-if="checkingAdminStatus" class="empty-state">检查后台初始化状态...</div>

        <!-- 首次初始化注册默认管理员 admin -->
        <template v-else-if="!hasAdminAccount">
          <div class="console-auth-hero">
            <span class="console-auth-badge">
              <AppIcon name="key" :size="24" />
            </span>
            <h2 class="section-title">初始化注册系统管理员</h2>
            <p class="section-sub">
              首次进入后台，请创建默认管理员 <strong>admin</strong>（专属 UID #10000）
            </p>
          </div>
          <form class="col-gap" @submit.prevent="$emit('admin-register')">
            <input type="text" class="field-input" value="admin（系统默认管理员）" disabled />
            <input
              :value="adminRegEmail"
              type="email"
              class="field-input"
              placeholder="绑定邮箱（选填）"
              @input="$emit('update:adminRegEmail', ($event.target as HTMLInputElement).value)"
            />
            <div class="pwd-field">
              <input
                :value="adminRegPassword"
                :type="showAdminRegPwd ? 'text' : 'password'"
                class="field-input"
                placeholder="设置管理员密码（≥8 位，含大写字母和数字）"
                @input="$emit('update:adminRegPassword', ($event.target as HTMLInputElement).value)"
              />
              <button
                type="button"
                class="pwd-toggle"
                :title="showAdminRegPwd ? '隐藏密码' : '显示密码'"
                @click="$emit('toggle-admin-reg-pwd')"
              >
                <AppIcon :name="showAdminRegPwd ? 'eye-off' : 'eye'" :size="17" />
              </button>
            </div>
            <div class="pwd-field">
              <input
                :value="adminRegConfirm"
                :type="showAdminRegConfirmPwd ? 'text' : 'password'"
                class="field-input"
                placeholder="再次确认密码"
                @input="$emit('update:adminRegConfirm', ($event.target as HTMLInputElement).value)"
              />
              <button
                type="button"
                class="pwd-toggle"
                :title="showAdminRegConfirmPwd ? '隐藏密码' : '显示密码'"
                @click="$emit('toggle-admin-reg-confirm-pwd')"
              >
                <AppIcon :name="showAdminRegConfirmPwd ? 'eye-off' : 'eye'" :size="17" />
              </button>
            </div>
            <div class="pwd-rules">
              <span class="pwd-rule-item" :class="{ ok: adminPwdChecks.len }">
                <AppIcon :name="adminPwdChecks.len ? 'check-circle' : 'circle'" :size="14" />
                <span>至少 8 位字符</span>
              </span>
              <span class="pwd-rule-item" :class="{ ok: adminPwdChecks.upper }">
                <AppIcon :name="adminPwdChecks.upper ? 'check-circle' : 'circle'" :size="14" />
                <span>至少 1 个大写字母 (A-Z)</span>
              </span>
              <span class="pwd-rule-item" :class="{ ok: adminPwdChecks.digit }">
                <AppIcon :name="adminPwdChecks.digit ? 'check-circle' : 'circle'" :size="14" />
                <span>至少 1 个数字 (0-9)</span>
              </span>
            </div>

            <p v-if="authMsg" class="auth-msg icon-inline">
              <AppIcon name="alert-triangle" :size="15" />
              <span>{{ authMsg }}</span>
            </p>
            <button type="submit" class="btn-primary btn-block" :disabled="authBusy">
              <AppIcon name="shield-check" :size="16" />
              <span>{{ authBusy ? "创建中..." : "创建 admin 并进入后台" }}</span>
            </button>
          </form>
        </template>

        <!-- 管理员登录 -->
        <template v-else>
          <div class="console-auth-hero">
            <span class="console-auth-badge">
              <AppIcon name="shield-check" :size="24" />
            </span>
            <h2 class="section-title">管理员登录</h2>
            <p class="section-sub">
              支持使用管理员 UID（如 10000）、个人 ID、用户名（admin）或邮箱登录
            </p>
          </div>
          <form class="col-gap" @submit.prevent="$emit('admin-login')">
            <input
              :value="adminLoginAccount"
              type="text"
              class="field-input"
              placeholder="UID / 个人 ID / 用户名 / 邮箱"
              @input="$emit('update:adminLoginAccount', ($event.target as HTMLInputElement).value)"
            />
            <div class="pwd-field">
              <input
                :value="adminLoginPassword"
                :type="showAdminLoginPwd ? 'text' : 'password'"
                class="field-input"
                placeholder="登录密码"
                @input="$emit('update:adminLoginPassword', ($event.target as HTMLInputElement).value)"
              />
              <button
                type="button"
                class="pwd-toggle"
                :title="showAdminLoginPwd ? '隐藏密码' : '显示密码'"
                @click="$emit('toggle-admin-login-pwd')"
              >
                <AppIcon :name="showAdminLoginPwd ? 'eye-off' : 'eye'" :size="17" />
              </button>
            </div>

            <p v-if="authMsg" class="auth-msg icon-inline">
              <AppIcon name="alert-triangle" :size="15" />
              <span>{{ authMsg }}</span>
            </p>
            <button type="submit" class="btn-primary btn-block" :disabled="authBusy">
              <AppIcon name="log-in" :size="16" />
              <span>{{ authBusy ? "登录中..." : "登录管理控制台" }}</span>
            </button>
          </form>
        </template>
      </div>

      <!-- 2. 已登录但不是管理员 -->
      <div v-else-if="!isAdmin" class="console-auth-box">
        <div class="console-auth-hero">
          <span class="console-auth-badge danger">
            <AppIcon name="lock" :size="24" />
          </span>
          <h2 class="section-title">无权访问管理控制台</h2>
          <p class="section-sub">
            账号 {{ displayCurrentUser }}（UID #{{ userUid }}）目前无有效管理员权限。
          </p>
        </div>
        <div class="row-gap" style="justify-content: center; margin-top: 12px">
          <button type="button" class="btn-primary icon-inline" @click="$emit('logout')">
            <AppIcon name="log-out" :size="15" />
            <span>切换管理员账号</span>
          </button>
          <button type="button" class="btn-ghost icon-inline" @click="$emit('go-home')">
            <AppIcon name="arrow-left" :size="15" />
            <span>返回社区前台</span>
          </button>
        </div>
      </div>

      <!-- 3. 管理员已登录 -->
      <template v-else>
        <div class="console-metrics console-metrics-4">
          <div class="console-metric-card">
            <div class="metric-top">
              <span class="stat-label">注册用户总数</span>
              <span class="metric-icon accent">
                <AppIcon name="users" :size="18" />
              </span>
            </div>
            <strong class="stat-num">{{ adminTotalUsers }}</strong>
            <span class="metric-foot">含所有已注册成员</span>
          </div>
          <div class="console-metric-card">
            <div class="metric-top">
              <span class="stat-label">管理员人数</span>
              <span class="metric-icon success">
                <AppIcon name="shield" :size="18" />
              </span>
            </div>
            <strong class="stat-num">{{ adminCount }}</strong>
            <span class="metric-foot">拥有后台风控权限</span>
          </div>
          <div class="console-metric-card">
            <div class="metric-top">
              <span class="stat-label">禁用 / 封号数</span>
              <span class="metric-icon danger">
                <AppIcon name="ban" :size="18" />
              </span>
            </div>
            <strong class="stat-num" style="color: var(--danger)">{{
              restrictedUsersCount
            }}</strong>
            <span class="metric-foot">风控限制中账号</span>
          </div>
          <div class="console-metric-card">
            <div class="metric-top">
              <span class="stat-label">社区公开帖子</span>
              <span class="metric-icon violet">
                <AppIcon name="file-text" :size="18" />
              </span>
            </div>
            <strong class="stat-num">{{ publicPosts.length }}</strong>
            <span class="metric-foot">公开广场可见内容</span>
          </div>
        </div>

        <!-- 子面板 A：所有用户 UID / 用户名 / 个人 ID / 状态 / 风控 -->
        <div v-if="adminSubTab === 'users'" class="console-panel">
          <div class="section-header">
            <div>
              <h3 class="section-title">用户、权限与账号风控</h3>
              <p class="section-sub">
                禁用：限制发帖/评论/点赞 · 封号：强制下线并禁止登录 · 解禁：恢复正常
              </p>
            </div>
            <div class="row-gap">
              <div class="search-field">
                <AppIcon name="search" :size="15" />
                <input
                  :value="adminUserQuery"
                  type="text"
                  class="search-input"
                  placeholder="搜索 UID / 用户名 / 个人 ID / 邮箱..."
                  @input="$emit('update:adminUserQuery', ($event.target as HTMLInputElement).value)"
                />
              </div>
              <button type="button" class="btn-mini icon-inline" @click="$emit('refresh-users')">
                <AppIcon name="refresh" :size="13" />
                <span>刷新</span>
              </button>
            </div>
          </div>

          <div class="filter-bar">
            <button
              type="button"
              class="filter-pill"
              :class="{ active: adminStatusFilter === 'all' }"
              @click="$emit('update:adminStatusFilter', 'all')"
            >
              全部 ({{ adminUsers.length }})
            </button>
            <button
              type="button"
              class="filter-pill"
              :class="{ active: adminStatusFilter === 'active' }"
              @click="$emit('update:adminStatusFilter', 'active')"
            >
              正常 ({{ activeUsersCount }})
            </button>
            <button
              type="button"
              class="filter-pill"
              :class="{ active: adminStatusFilter === 'disabled' }"
              @click="$emit('update:adminStatusFilter', 'disabled')"
            >
              已禁用 ({{ disabledUsersCount }})
            </button>
            <button
              type="button"
              class="filter-pill"
              :class="{ active: adminStatusFilter === 'banned' }"
              @click="$emit('update:adminStatusFilter', 'banned')"
            >
              已封号 ({{ bannedUsersCount }})
            </button>
          </div>

          <div v-if="loadingAdmin" class="empty-state">加载用户数据中...</div>
          <div v-else-if="filteredAdminUsers.length === 0" class="empty-state">
            没有匹配筛选条件的用户记录
          </div>
          <div v-else class="console-table-wrap">
            <table class="console-table">
              <thead>
                <tr>
                  <th>专属 UID</th>
                  <th>用户信息</th>
                  <th>个人 ID</th>
                  <th>角色</th>
                  <th>账号状态</th>
                  <th>注册时间</th>
                  <th>管理操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in filteredAdminUsers" :key="u.id">
                  <td>
                    <span class="uid-tag">#{{ u.uid }}</span>
                  </td>
                  <td>
                    <div class="table-user-cell">
                      <span class="table-avatar" :class="{ admin: u.role === 'admin' }">
                        {{ getInitials(u.username) }}
                      </span>
                      <div>
                        <div class="table-user-name">{{ u.username }}</div>
                        <div v-if="u.email" class="card-meta">{{ u.email }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <code class="id-code">{{ u.personal_id || u.id }}</code>
                  </td>
                  <td>
                    <span
                      class="vis-badge icon-inline"
                      :class="u.role === 'admin' ? 'public' : 'private'"
                    >
                      <AppIcon :name="u.role === 'admin' ? 'shield' : 'user'" :size="12" />
                      <span>{{ u.role === "admin" ? "管理员" : "普通用户" }}</span>
                    </span>
                  </td>
                  <td>
                    <span class="status-badge" :class="u.status || 'active'">
                      {{ getStatusLabel(u.status) }}
                    </span>
                  </td>
                  <td class="muted-cell">{{ formatTime(u.created_at) }}</td>
                  <td>
                    <div v-if="u.id !== userId && u.id !== 'admin_root'" class="row-gap">
                      <button
                        type="button"
                        class="btn-mini icon-inline"
                        @click="$emit('toggle-user-role', u)"
                      >
                        <AppIcon :name="u.role === 'admin' ? 'user-x' : 'award'" :size="13" />
                        <span>{{ u.role === "admin" ? "取消管理" : "设为管理" }}</span>
                      </button>

                      <button
                        v-if="u.status === 'active'"
                        type="button"
                        class="btn-warn-sm icon-inline"
                        @click="$emit('set-user-status', u, 'disabled')"
                      >
                        <AppIcon name="alert-triangle" :size="12" />
                        <span>禁用</span>
                      </button>
                      <button
                        v-if="u.status !== 'banned'"
                        type="button"
                        class="btn-danger-sm icon-inline"
                        @click="$emit('set-user-status', u, 'banned')"
                      >
                        <AppIcon name="ban" :size="12" />
                        <span>封号</span>
                      </button>
                      <button
                        v-if="u.status === 'disabled' || u.status === 'banned'"
                        type="button"
                        class="btn-ok-sm icon-inline"
                        @click="$emit('set-user-status', u, 'active')"
                      >
                        <AppIcon name="user-check" :size="12" />
                        <span>解禁</span>
                      </button>
                    </div>
                    <span v-else class="card-meta icon-inline">
                      <AppIcon name="shield-check" :size="13" />
                      <span>{{ u.id === "admin_root" ? "系统默认管理员" : "当前账号" }}</span>
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 子面板 B：社区公开帖子审核删除 -->
        <div v-if="adminSubTab === 'posts'" class="console-panel">
          <div class="section-header">
            <div>
              <h3 class="section-title">社区公开帖子审核</h3>
              <p class="section-sub">
                管理员可直接删除社区中的违规公开帖子（他人私密内容不可见）
              </p>
            </div>
            <button type="button" class="btn-mini icon-inline" @click="$emit('refresh-posts')">
              <AppIcon name="refresh" :size="13" />
              <span>刷新列表</span>
            </button>
          </div>

          <div v-if="publicPosts.length === 0" class="empty-state">暂无社区公开帖子</div>
          <div v-else class="console-table-wrap">
            <table class="console-table">
              <thead>
                <tr>
                  <th>帖子标题</th>
                  <th>作者 / UID</th>
                  <th>互动数据</th>
                  <th>发布时间</th>
                  <th>审核操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="post in publicPosts" :key="post.id">
                  <td>
                    <strong class="table-post-title">{{ post.title }}</strong>
                  </td>
                  <td>
                    <div class="row-gap">
                      <span>{{ post.author_name }}</span>
                      <span v-if="post.author_uid" class="uid-tag">#{{ post.author_uid }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="metric-inline">
                      <span class="icon-inline">
                        <AppIcon name="heart" :size="13" />
                        <span>{{ post.like_count || 0 }}</span>
                      </span>
                      <span class="icon-inline">
                        <AppIcon name="message-circle" :size="13" />
                        <span>{{ post.comment_count || 0 }}</span>
                      </span>
                    </div>
                  </td>
                  <td class="muted-cell">{{ formatTime(post.created_at) }}</td>
                  <td>
                    <div class="row-gap">
                      <button
                        type="button"
                        class="btn-mini icon-inline"
                        @click="$emit('read-post', post)"
                      >
                        <AppIcon name="eye" :size="13" />
                        <span>查看</span>
                      </button>
                      <button
                        type="button"
                        class="btn-danger-sm icon-inline"
                        @click="$emit('delete-post', post.id)"
                      >
                        <AppIcon name="trash" :size="12" />
                        <span>删除违规</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 子面板 C：站点公告与全站通知播报 -->
        <div v-if="adminSubTab === 'announcements'" class="console-panel">
          <div class="section-header">
            <div>
              <h3 class="section-title">站点公告发布与全站播报</h3>
              <p class="section-sub">
                发布版本更新内容、系统维护或社区通知；开启「全站播报」将同步向所有正常用户推送站内红点提醒
              </p>
            </div>
            <button type="button" class="btn-mini icon-inline" @click="$emit('refresh-posts')">
              <AppIcon name="refresh" :size="13" />
              <span>刷新公告</span>
            </button>
          </div>

          <form class="composer-form" @submit.prevent="$emit('publish-announcement')">
            <div v-if="editingAnnouncementId" class="replying-bar">
              <span class="icon-inline">
                <AppIcon name="edit" :size="14" />
                <span>正在编辑已有公告</span>
              </span>
              <button
                type="button"
                class="btn-mini"
                @click="$emit('cancel-edit-announcement')"
              >
                取消编辑
              </button>
            </div>

            <div class="mood-bar" style="justify-content: flex-start">
              <span class="card-meta">快捷分类：</span>
              <div class="mood-pills">
                <button
                  v-for="tag in ANNOUNCEMENT_PRESETS"
                  :key="tag"
                  type="button"
                  class="mood-pill"
                  :class="{ active: announcementTitle.startsWith(`【${tag}】`) }"
                  @click="applyAnnouncementTag(tag)"
                >
                  {{ tag }}
                </button>
              </div>
            </div>

            <input
              :value="announcementTitle"
              type="text"
              maxlength="100"
              class="field-input"
              placeholder="公告标题（例如：【更新内容】新增好友私聊与界面焕新）..."
              @input="$emit('update:announcementTitle', ($event.target as HTMLInputElement).value)"
            />
            <textarea
              :value="announcementContent"
              maxlength="5000"
              class="field-textarea"
              style="min-height: 130px"
              placeholder="输入详细更新内容、维护时间或通知正文（支持多行换行排版）..."
              @input="$emit('update:announcementContent', ($event.target as HTMLTextAreaElement).value)"
            />
            <div class="mood-bar">
              <div class="row-gap">
                <button
                  type="button"
                  class="mood-pill icon-inline"
                  :class="{ active: announcementPinned }"
                  @click="$emit('update:announcementPinned', !announcementPinned)"
                >
                  <AppIcon name="pin" :size="13" />
                  <span>{{ announcementPinned ? "已开启：置顶横幅展示" : "普通展示" }}</span>
                </button>
                <button
                  type="button"
                  class="mood-pill icon-inline"
                  :class="{ active: announcementBroadcast }"
                  @click="$emit('update:announcementBroadcast', !announcementBroadcast)"
                >
                  <AppIcon name="bell" :size="13" />
                  <span>{{
                    announcementBroadcast ? "已开启：同步播报通知给全站用户" : "仅发布公告（不推通知）"
                  }}</span>
                </button>
              </div>
              <button
                type="submit"
                class="btn-primary icon-inline"
                :disabled="publishingAnnouncement || !announcementTitle.trim() || !announcementContent.trim()"
              >
                <AppIcon name="megaphone" :size="14" />
                <span>{{
                  publishingAnnouncement
                    ? "提交中..."
                    : editingAnnouncementId
                    ? announcementBroadcast
                      ? "保存并播报全站"
                      : "保存修改"
                    : announcementBroadcast
                    ? "发布并播报全站"
                    : "仅发布公告"
                }}</span>
              </button>
            </div>
          </form>

          <div v-if="announcements.length === 0" class="empty-state">
            暂无站点公告，在上方发布第一条更新内容或全站播报吧~
          </div>
          <div v-else class="feed-list">
            <div v-for="ann in announcements" :key="ann.id" class="moment-card">
              <div class="card-meta">
                <div class="row-gap">
                  <span v-if="ann.is_pinned" class="vis-badge public icon-inline">
                    <AppIcon name="pin" :size="11" />
                    <span>置顶播报</span>
                  </span>
                  <strong style="font-size: 15px; color: var(--text-main)">{{ ann.title }}</strong>
                </div>
                <div class="row-gap">
                  <span>{{ ann.author_name }} · {{ formatTime(ann.created_at) }}</span>
                  <button
                    type="button"
                    class="btn-mini icon-inline"
                    @click="$emit('read-announcement', ann)"
                  >
                    <AppIcon name="eye" :size="12" />
                    <span>预览</span>
                  </button>
                  <button
                    type="button"
                    class="btn-ok-sm icon-inline"
                    :disabled="broadcastingAnnouncementId === ann.id"
                    @click="$emit('broadcast-announcement', ann)"
                  >
                    <AppIcon name="bell" :size="12" />
                    <span>{{ broadcastingAnnouncementId === ann.id ? "播报中..." : "播报全站" }}</span>
                  </button>
                  <button
                    type="button"
                    class="btn-mini icon-inline"
                    @click="$emit('start-edit-announcement', ann)"
                  >
                    <AppIcon name="edit" :size="12" />
                    <span>编辑</span>
                  </button>
                  <button
                    type="button"
                    class="btn-mini icon-inline"
                    @click="$emit('toggle-announcement-pin', ann)"
                  >
                    <AppIcon name="pin" :size="12" />
                    <span>{{ ann.is_pinned ? "取消置顶" : "置顶" }}</span>
                  </button>
                  <button
                    type="button"
                    class="btn-danger-sm icon-inline"
                    @click="$emit('delete-announcement', ann.id)"
                  >
                    <AppIcon name="trash" :size="12" />
                    <span>删除</span>
                  </button>
                </div>
              </div>
              <p class="card-text" style="font-size: 14px">{{ ann.content }}</p>
            </div>
          </div>
        </div>
      </template>
    </section>
  </div>
</template>
