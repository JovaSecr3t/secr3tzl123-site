<script setup lang="ts">
import { ref } from "vue";
import AppIcon from "./AppIcon.vue";
import { formatTime, getInitials } from "../utils/community";
import type { AuthMode, FriendItem, UserSearchItem } from "../types/community";

defineProps<{
  isLoggedIn: boolean;
  isDisabledUser: boolean;
  friends: FriendItem[];
  incomingRequests: FriendItem[];
  outgoingRequests: FriendItem[];
  loadingFriends: boolean;
  userSearchQuery: string;
  userSearchResults: UserSearchItem[];
  searchingUsers: boolean;
}>();

const emit = defineEmits<{
  (e: "update:userSearchQuery", value: string): void;
  (e: "open-auth", mode: AuthMode): void;
  (e: "refresh-friends"): void;
  (e: "search-users"): void;
  (e: "send-request", target: string): void;
  (e: "accept-request", friendshipId: string): void;
  (e: "remove-friendship", friendshipId: string, label: string): void;
  (e: "open-chat", peer: { id: string; uid: number; personal_id: string; username: string }): void;
  (e: "open-user", userKey: string): void;
}>();

const activeSubTab = ref<"friends" | "incoming" | "outgoing">("friends");
</script>

<template>
  <section class="glass-card">
    <div class="section-header">
      <div>
        <h2 class="section-title icon-inline">
          <AppIcon name="users" :size="19" />
          <span>好友中心</span>
        </h2>
        <p class="section-sub">通过 UID、个人 ID 或用户名添加好友，成为好友后即可开启 1v1 私聊</p>
      </div>
      <button
        v-if="isLoggedIn"
        type="button"
        class="btn-mini icon-inline"
        @click="emit('refresh-friends')"
      >
        <AppIcon name="refresh" :size="13" />
        <span>刷新</span>
      </button>
    </div>

    <div v-if="!isLoggedIn" class="notice-bar">
      <span>登录后即可搜索用户、管理好友申请并与好友私聊</span>
      <button type="button" class="btn-primary" @click="emit('open-auth', 'login')">立即登录</button>
    </div>

    <template v-else>
      <!-- 搜索用户 / 添加好友 -->
      <div class="composer-form">
        <div class="section-sub" style="margin-top: 0; font-weight: 600; color: var(--text-main)">
          搜索用户并发送好友申请
        </div>
        <form class="row-gap" @submit.prevent="emit('search-users')">
          <div class="search-field" style="flex: 1; min-width: 200px">
            <AppIcon name="search" :size="15" />
            <input
              :value="userSearchQuery"
              type="text"
              class="search-input"
              style="width: 100%"
              placeholder="输入对方 UID（如 10001）、个人 ID 或用户名..."
              @input="emit('update:userSearchQuery', ($event.target as HTMLInputElement).value)"
            />
          </div>
          <button type="submit" class="btn-primary icon-inline" :disabled="searchingUsers || !userSearchQuery.trim()">
            <AppIcon name="search" :size="14" />
            <span>{{ searchingUsers ? "搜索中..." : "搜索用户" }}</span>
          </button>
        </form>

        <div v-if="userSearchResults.length > 0" class="friend-grid">
          <div v-for="u in userSearchResults" :key="u.id" class="friend-card">
            <div class="friend-card-head">
              <button type="button" class="friend-user-btn" @click="emit('open-user', u.id)">
                <span class="pyq-avatar" style="width: 40px; height: 40px; border-radius: 12px">
                  {{ getInitials(u.username) }}
                </span>
                <div class="friend-user-info">
                  <div class="friend-user-name">
                    <span>{{ u.username }}</span>
                    <span class="uid-tag">#{{ u.uid }}</span>
                  </div>
                  <div class="card-meta">ID: {{ u.personal_id }}</div>
                </div>
              </button>
            </div>
            <div class="friend-card-actions">
              <button type="button" class="btn-mini icon-inline" @click="emit('open-user', u.id)">
                <AppIcon name="user" :size="12" />
                <span>主页</span>
              </button>
              <span v-if="u.relation === 'self'" class="card-meta">这是你自己</span>
              <button
                v-else-if="u.relation === 'friends'"
                type="button"
                class="btn-ok-sm icon-inline"
                @click="emit('open-chat', { id: u.id, uid: u.uid, personal_id: u.personal_id, username: u.username })"
              >
                <AppIcon name="message-circle" :size="12" />
                <span>发私聊</span>
              </button>
              <button
                v-else-if="u.relation === 'incoming_pending' && u.friendship_id"
                type="button"
                class="btn-ok-sm icon-inline"
                :disabled="isDisabledUser"
                @click="emit('accept-request', u.friendship_id)"
              >
                <AppIcon name="check" :size="12" />
                <span>同意申请</span>
              </button>
              <span v-else-if="u.relation === 'outgoing_pending'" class="status-badge disabled">
                已申请 · 等待确认
              </span>
              <button
                v-else
                type="button"
                class="btn-primary icon-inline"
                style="padding: 5px 12px; font-size: 12px"
                :disabled="isDisabledUser"
                @click="emit('send-request', u.id)"
              >
                <AppIcon name="user-plus" :size="13" />
                <span>加好友</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 好友分类标签 -->
      <div class="filter-bar">
        <button
          type="button"
          class="filter-pill"
          :class="{ active: activeSubTab === 'friends' }"
          @click="activeSubTab = 'friends'"
        >
          我的好友 ({{ friends.length }})
        </button>
        <button
          type="button"
          class="filter-pill"
          :class="{ active: activeSubTab === 'incoming' }"
          @click="activeSubTab = 'incoming'"
        >
          收到申请 ({{ incomingRequests.length }})
        </button>
        <button
          type="button"
          class="filter-pill"
          :class="{ active: activeSubTab === 'outgoing' }"
          @click="activeSubTab = 'outgoing'"
        >
          发出申请 ({{ outgoingRequests.length }})
        </button>
      </div>

      <div v-if="loadingFriends" class="empty-state">加载好友数据中...</div>

      <!-- 1. 我的好友 -->
      <template v-else-if="activeSubTab === 'friends'">
        <div v-if="friends.length === 0" class="empty-state">
          还没有好友，快在上方搜索 UID 或用户名添加第一位好友吧~
        </div>
        <div v-else class="friend-grid">
          <div v-for="f in friends" :key="f.friendship_id" class="friend-card">
            <div class="friend-card-head">
              <button type="button" class="friend-user-btn" @click="emit('open-user', f.id)">
                <span class="pyq-avatar" style="width: 42px; height: 42px; border-radius: 13px">
                  {{ getInitials(f.username) }}
                </span>
                <div class="friend-user-info">
                  <div class="friend-user-name">
                    <span>{{ f.username }}</span>
                    <span class="uid-tag">#{{ f.uid }}</span>
                  </div>
                  <div class="card-meta">ID: {{ f.personal_id }}</div>
                </div>
              </button>
            </div>
            <div class="friend-card-actions">
              <button
                type="button"
                class="btn-primary icon-inline"
                style="padding: 5px 12px; font-size: 12px"
                @click="emit('open-chat', { id: f.id, uid: f.uid, personal_id: f.personal_id, username: f.username })"
              >
                <AppIcon name="message-circle" :size="13" />
                <span>发私聊</span>
              </button>
              <button type="button" class="btn-mini icon-inline" @click="emit('open-user', f.id)">
                <AppIcon name="user" :size="12" />
                <span>主页</span>
              </button>
              <button
                type="button"
                class="btn-danger-sm icon-inline"
                :disabled="isDisabledUser"
                @click="emit('remove-friendship', f.friendship_id, `删除好友 ${f.username}`)"
              >
                <AppIcon name="user-x" :size="12" />
                <span>删除</span>
              </button>
            </div>
          </div>
        </div>
      </template>

      <!-- 2. 收到的好友申请 -->
      <template v-else-if="activeSubTab === 'incoming'">
        <div v-if="incomingRequests.length === 0" class="empty-state">暂无待处理的好友申请</div>
        <div v-else class="friend-grid">
          <div v-for="req in incomingRequests" :key="req.friendship_id" class="friend-card">
            <div class="friend-card-head">
              <button type="button" class="friend-user-btn" @click="emit('open-user', req.id)">
                <span class="pyq-avatar" style="width: 42px; height: 42px; border-radius: 13px">
                  {{ getInitials(req.username) }}
                </span>
                <div class="friend-user-info">
                  <div class="friend-user-name">
                    <span>{{ req.username }}</span>
                    <span class="uid-tag">#{{ req.uid }}</span>
                  </div>
                  <div class="card-meta">申请于 {{ formatTime(req.created_at) }}</div>
                </div>
              </button>
            </div>
            <div class="friend-card-actions">
              <button
                type="button"
                class="btn-ok-sm icon-inline"
                :disabled="isDisabledUser"
                @click="emit('accept-request', req.friendship_id)"
              >
                <AppIcon name="check" :size="13" />
                <span>同意</span>
              </button>
              <button
                type="button"
                class="btn-danger-sm icon-inline"
                :disabled="isDisabledUser"
                @click="emit('remove-friendship', req.friendship_id, `拒绝 ${req.username} 的申请`)"
              >
                <AppIcon name="x" :size="13" />
                <span>拒绝</span>
              </button>
            </div>
          </div>
        </div>
      </template>

      <!-- 3. 发出的好友申请 -->
      <template v-else>
        <div v-if="outgoingRequests.length === 0" class="empty-state">暂无等待对方确认的好友申请</div>
        <div v-else class="friend-grid">
          <div v-for="req in outgoingRequests" :key="req.friendship_id" class="friend-card">
            <div class="friend-card-head">
              <button type="button" class="friend-user-btn" @click="emit('open-user', req.id)">
                <span class="pyq-avatar" style="width: 42px; height: 42px; border-radius: 13px">
                  {{ getInitials(req.username) }}
                </span>
                <div class="friend-user-info">
                  <div class="friend-user-name">
                    <span>{{ req.username }}</span>
                    <span class="uid-tag">#{{ req.uid }}</span>
                  </div>
                  <div class="card-meta">发出于 {{ formatTime(req.created_at) }}</div>
                </div>
              </button>
            </div>
            <div class="friend-card-actions">
              <span class="status-badge disabled">等待确认</span>
              <button
                type="button"
                class="btn-mini icon-inline"
                :disabled="isDisabledUser"
                @click="emit('remove-friendship', req.friendship_id, `撤回发给 ${req.username} 的申请`)"
              >
                <AppIcon name="x" :size="12" />
                <span>撤回</span>
              </button>
            </div>
          </div>
        </div>
      </template>
    </template>
  </section>
</template>
