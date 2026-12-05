<script setup lang="ts">
import AppIcon from "./AppIcon.vue";
import { formatTime, getInitials } from "../utils/community";
import type { PostItem, PublicUserProfileResponse } from "../types/community";

defineProps<{
  profile: PublicUserProfileResponse | null;
  loading: boolean;
  isLoggedIn: boolean;
  isDisabledUser: boolean;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "send-request", targetId: string): void;
  (e: "accept-request", friendshipId: string): void;
  (e: "remove-friendship", friendshipId: string, label: string): void;
  (e: "open-chat", peer: { id: string; uid: number; personal_id: string; username: string }): void;
  (e: "read-post", post: PostItem): void;
}>();
</script>

<template>
  <div v-if="profile || loading" class="modal-backdrop" @click="emit('close')">
    <div class="modal-box modal-wide" @click.stop>
      <div class="section-header" style="margin-bottom: 0">
        <h3 class="section-title icon-inline">
          <AppIcon name="user" :size="18" />
          <span>用户公开主页</span>
        </h3>
        <button type="button" class="modal-close-btn" title="关闭" @click="emit('close')">
          <AppIcon name="x" :size="17" />
        </button>
      </div>

      <div v-if="loading" class="empty-state">加载用户主页中...</div>

      <template v-else-if="profile">
        <div class="user-profile-hero">
          <div class="hero-avatar" style="width: 60px; height: 60px; font-size: 21px; border-radius: 18px">
            {{ getInitials(profile.user.username) }}
          </div>
          <div style="flex: 1; min-width: 0">
            <div class="row-gap" style="gap: 8px">
              <strong style="font-size: 19px">{{ profile.user.username }}</strong>
              <span class="uid-tag">#{{ profile.user.uid }}</span>
              <span class="vis-badge icon-inline" :class="profile.user.role === 'admin' ? 'public' : 'private'">
                <AppIcon :name="profile.user.role === 'admin' ? 'shield' : 'user'" :size="12" />
                <span>{{ profile.user.role === "admin" ? "管理员" : "成员" }}</span>
              </span>
            </div>
            <div class="card-meta" style="margin-top: 6px; justify-content: flex-start; gap: 14px">
              <span>个人 ID：{{ profile.user.personal_id }}</span>
              <span>好友 {{ profile.user.friend_count }}</span>
              <span>公开帖子 {{ profile.posts.length }}</span>
            </div>
          </div>

          <div v-if="isLoggedIn && profile.relation !== 'self'" class="row-gap">
            <template v-if="profile.relation === 'friends'">
              <button
                type="button"
                class="btn-primary icon-inline"
                @click="
                  emit('open-chat', {
                    id: profile.user.id,
                    uid: profile.user.uid,
                    personal_id: profile.user.personal_id,
                    username: profile.user.username,
                  })
                "
              >
                <AppIcon name="message-circle" :size="15" />
                <span>发私聊</span>
              </button>
              <button
                v-if="profile.friendship_id"
                type="button"
                class="btn-danger-sm icon-inline"
                :disabled="isDisabledUser"
                @click="emit('remove-friendship', profile.friendship_id, `删除好友 ${profile.user.username}`)"
              >
                <AppIcon name="user-x" :size="13" />
                <span>删好友</span>
              </button>
            </template>
            <button
              v-else-if="profile.relation === 'incoming_pending' && profile.friendship_id"
              type="button"
              class="btn-ok-sm icon-inline"
              :disabled="isDisabledUser"
              @click="emit('accept-request', profile.friendship_id)"
            >
              <AppIcon name="check" :size="13" />
              <span>同意好友申请</span>
            </button>
            <span v-else-if="profile.relation === 'outgoing_pending'" class="status-badge disabled">
              已发送申请
            </span>
            <button
              v-else
              type="button"
              class="btn-primary icon-inline"
              :disabled="isDisabledUser"
              @click="emit('send-request', profile.user.id)"
            >
              <AppIcon name="user-plus" :size="15" />
              <span>加为好友</span>
            </button>
          </div>
        </div>

        <div class="col-gap" style="margin-top: 8px">
          <h4 class="sub-heading" style="margin-bottom: 0">公开帖子（{{ profile.posts.length }}）</h4>
          <div v-if="profile.posts.length === 0" class="card-meta">该用户暂无公开帖子</div>
          <div v-else class="feed-list">
            <button
              v-for="p in profile.posts.slice(0, 6)"
              :key="p.id"
              type="button"
              class="moment-card"
              style="text-align: left; cursor: pointer"
              @click="emit('read-post', p)"
            >
              <div class="card-meta">
                <strong style="font-size: 15px; color: var(--text-main)">{{ p.title }}</strong>
                <span>{{ formatTime(p.created_at) }}</span>
              </div>
              <p class="blog-excerpt" style="margin-top: 2px">{{ p.content }}</p>
            </button>
          </div>

          <h4 class="sub-heading" style="margin-bottom: 0; margin-top: 6px">
            公开日常（{{ profile.notes.length }}）
          </h4>
          <div v-if="profile.notes.length === 0" class="card-meta">该用户暂无公开日常</div>
          <div v-else class="feed-list">
            <div v-for="n in profile.notes.slice(0, 5)" :key="n.id" class="moment-card">
              <div class="card-meta">
                <span class="mood-badge">{{ n.mood || "日常" }}</span>
                <span>{{ formatTime(n.created_at) }}</span>
              </div>
              <p class="card-text">{{ n.content }}</p>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
