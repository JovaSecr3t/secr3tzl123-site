<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import AppIcon from "./AppIcon.vue";
import { formatTime, getInitials } from "../utils/community";
import type { AuthMode, ConversationItem, DirectMessageItem } from "../types/community";

const props = defineProps<{
  isLoggedIn: boolean;
  isDisabledUser: boolean;
  conversations: ConversationItem[];
  activePeerId: string | null;
  activePeerName: string;
  activePeerUid: number | null;
  messages: DirectMessageItem[];
  loadingMessages: boolean;
  sendingMessage: boolean;
  messageInput: string;
}>();

const emit = defineEmits<{
  (e: "update:messageInput", value: string): void;
  (e: "open-auth", mode: AuthMode): void;
  (e: "go-friends"): void;
  (e: "refresh-conversations"): void;
  (e: "select-peer", conv: ConversationItem): void;
  (e: "refresh-messages"): void;
  (e: "send-message"): void;
  (e: "open-user", userKey: string): void;
}>();

const msgListRef = ref<HTMLElement | null>(null);

watch(
  () => props.messages.length,
  async () => {
    await nextTick();
    if (msgListRef.value) {
      msgListRef.value.scrollTop = msgListRef.value.scrollHeight;
    }
  }
);
</script>

<template>
  <section class="glass-card">
    <div class="section-header">
      <div>
        <h2 class="section-title icon-inline">
          <AppIcon name="message-circle" :size="19" />
          <span>好友私聊</span>
        </h2>
        <p class="section-sub">仅限互为好友的用户之间 1v1 私密消息往来</p>
      </div>
      <div v-if="isLoggedIn" class="row-gap">
        <button type="button" class="btn-mini icon-inline" @click="emit('go-friends')">
          <AppIcon name="user-plus" :size="13" />
          <span>管理好友</span>
        </button>
        <button type="button" class="btn-mini icon-inline" @click="emit('refresh-conversations')">
          <AppIcon name="refresh" :size="13" />
          <span>刷新会话</span>
        </button>
      </div>
    </div>

    <div v-if="!isLoggedIn" class="notice-bar">
      <span>登录后即可查看好友会话并发送私聊消息</span>
      <button type="button" class="btn-primary" @click="emit('open-auth', 'login')">立即登录</button>
    </div>

    <div v-else-if="conversations.length === 0" class="empty-state">
      <p style="margin-bottom: 14px">暂无可私聊的好友，先去「好友中心」添加好友吧~</p>
      <button type="button" class="btn-primary icon-inline" @click="emit('go-friends')">
        <AppIcon name="user-plus" :size="15" />
        <span>前往添加好友</span>
      </button>
    </div>

    <div v-else class="chat-shell">
      <!-- 左侧会话列表 -->
      <aside class="chat-sidebar">
        <div class="chat-sidebar-title">好友会话 ({{ conversations.length }})</div>
        <div class="chat-conv-list">
          <button
            v-for="conv in conversations"
            :key="conv.peer_id"
            type="button"
            class="chat-conv-item"
            :class="{ active: activePeerId === conv.peer_id }"
            @click="emit('select-peer', conv)"
          >
            <span class="chat-conv-avatar">{{ getInitials(conv.peer_name) }}</span>
            <div class="chat-conv-meta">
              <div class="chat-conv-top">
                <span class="chat-conv-name">{{ conv.peer_name }}</span>
                <span v-if="conv.unread_count > 0" class="unread-badge">
                  {{ conv.unread_count > 99 ? "99+" : conv.unread_count }}
                </span>
              </div>
              <div class="chat-conv-preview">
                {{ conv.last_content || "点击开始聊天..." }}
              </div>
            </div>
          </button>
        </div>
      </aside>

      <!-- 右侧聊天窗口 -->
      <div class="chat-main">
        <template v-if="!activePeerId">
          <div class="empty-state" style="margin: auto">
            请在左侧选择一位好友开始私聊
          </div>
        </template>

        <template v-else>
          <div class="chat-main-header">
            <button type="button" class="friend-user-btn" @click="emit('open-user', activePeerId)">
              <span class="chat-conv-avatar">{{ getInitials(activePeerName) }}</span>
              <div>
                <div class="friend-user-name">
                  <span>{{ activePeerName }}</span>
                  <span v-if="activePeerUid" class="uid-tag">#{{ activePeerUid }}</span>
                </div>
                <div class="card-meta">点击查看 TA 的公开主页</div>
              </div>
            </button>
            <button type="button" class="btn-mini icon-inline" @click="emit('refresh-messages')">
              <AppIcon name="refresh" :size="13" />
              <span>刷新消息</span>
            </button>
          </div>

          <div ref="msgListRef" class="chat-messages">
            <div v-if="loadingMessages" class="empty-state">加载聊天记录中...</div>
            <div v-else-if="messages.length === 0" class="empty-state">
              还没有聊天记录，发送第一条消息打个招呼吧~
            </div>
            <template v-else>
              <div
                v-for="msg in messages"
                :key="msg.id"
                class="chat-bubble-row"
                :class="{ mine: msg.is_mine }"
              >
                <div class="chat-bubble" :class="{ mine: msg.is_mine }">
                  <div class="chat-bubble-text">{{ msg.content }}</div>
                  <div class="chat-bubble-time">{{ formatTime(msg.created_at) }}</div>
                </div>
              </div>
            </template>
          </div>

          <form class="chat-composer" @submit.prevent="emit('send-message')">
            <input
              :value="messageInput"
              type="text"
              maxlength="1000"
              class="field-input"
              :disabled="isDisabledUser || sendingMessage"
              :placeholder="isDisabledUser ? '账号已被禁用，暂无法发送私聊' : `发消息给 ${activePeerName}...`"
              @input="emit('update:messageInput', ($event.target as HTMLInputElement).value)"
            />
            <button
              type="submit"
              class="btn-primary icon-inline"
              style="white-space: nowrap"
              :disabled="isDisabledUser || sendingMessage || !messageInput.trim()"
            >
              <AppIcon name="send" :size="14" />
              <span>{{ sendingMessage ? "发送中" : "发送" }}</span>
            </button>
          </form>
        </template>
      </div>
    </div>
  </section>
</template>
