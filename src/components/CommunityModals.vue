<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from "vue";
import type { AuthMode, PostItem, PwdChecks, RegSuccessInfo } from "../types/community";
import { formatTime } from "../utils/community";
import AppIcon from "./AppIcon.vue";

const props = defineProps<{
  showPostModal: boolean;
  postTitle: string;
  postContent: string;
  postIsPublic: boolean;
  publishingPost: boolean;
  showAuthModal: boolean;
  authMode: AuthMode;
  accountInput: string;
  usernameInput: string;
  emailInput: string;
  passwordInput: string;
  confirmPasswordInput: string;
  authMsg: string;
  authBusy: boolean;
  regSuccessInfo: RegSuccessInfo | null;
  regPwdChecks: PwdChecks;
  showFrontPwd: boolean;
  showFrontConfirmPwd: boolean;
  readingPost: PostItem | null;
}>();

const emit = defineEmits<{
  (e: "close-post-modal"): void;
  (e: "update:postTitle", value: string): void;
  (e: "update:postContent", value: string): void;
  (e: "update:postIsPublic", value: boolean): void;
  (e: "publish-post"): void;
  (e: "close-auth-modal"): void;
  (e: "switch-auth-mode", mode: AuthMode): void;
  (e: "update:accountInput", value: string): void;
  (e: "update:usernameInput", value: string): void;
  (e: "update:emailInput", value: string): void;
  (e: "update:passwordInput", value: string): void;
  (e: "update:confirmPasswordInput", value: string): void;
  (e: "toggle-front-pwd"): void;
  (e: "toggle-front-confirm-pwd"): void;
  (e: "submit-auth"): void;
  (e: "copy", val: string | number | null, label: string): void;
  (e: "finish-reg-success"): void;
  (e: "close-reading-post"): void;
}>();

const hasOpenModal = computed(
  () => props.showPostModal || props.showAuthModal || Boolean(props.readingPost)
);

watch(
  hasOpenModal,
  (open) => {
    document.body.style.overflow = open ? "hidden" : "";
  },
  { immediate: true }
);

function handleKeydown(e: KeyboardEvent): void {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key !== "Escape") return;
  if (props.readingPost) {
    emit("close-reading-post");
  } else if (props.showPostModal) {
    emit("close-post-modal");
  } else if (props.showAuthModal) {
    emit("close-auth-modal");
  }
}

onMounted(() => {
  window.addEventListener("keydown", handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown);
  document.body.style.overflow = "";
});
</script>

<template>
  <!-- 发布帖子弹窗 -->
  <Transition name="modal-fade">
    <div v-if="showPostModal" class="modal-backdrop" @click="$emit('close-post-modal')">
      <div class="modal-box modal-wide" @click.stop>
        <div class="modal-header-row">
          <h3 class="section-title">发布新帖子</h3>
          <button
            type="button"
            class="modal-close-btn"
            title="关闭"
            aria-label="关闭弹窗"
            @click="$emit('close-post-modal')"
          >
            <AppIcon name="x" :size="17" />
          </button>
        </div>

        <form class="col-gap" @submit.prevent="$emit('publish-post')">
          <input
            :value="postTitle"
            type="text"
            class="field-input"
            placeholder="输入帖子标题..."
            @input="$emit('update:postTitle', ($event.target as HTMLInputElement).value)"
          />
          <textarea
            :value="postContent"
            class="field-textarea"
            style="min-height: 200px"
            placeholder="写下你想分享的内容..."
            @input="$emit('update:postContent', ($event.target as HTMLTextAreaElement).value)"
          />

          <div>
            <div style="font-size: 13px; color: var(--text-muted); margin-bottom: 8px">
              可见范围
            </div>
            <div class="vis-selector">
              <button
                type="button"
                class="vis-option"
                :class="{ 'active-public': postIsPublic }"
                @click="$emit('update:postIsPublic', true)"
              >
                <span class="vis-option-title icon-inline">
                  <AppIcon name="globe" :size="15" />
                  <span>社区公开</span>
                </span>
                <span class="vis-option-desc">发布到「社区」，所有访客可见</span>
              </button>
              <button
                type="button"
                class="vis-option"
                :class="{ 'active-private': !postIsPublic }"
                @click="$emit('update:postIsPublic', false)"
              >
                <span class="vis-option-title icon-inline">
                  <AppIcon name="lock" :size="15" />
                  <span>仅自己可见</span>
                </span>
                <span class="vis-option-desc">仅存入「私密空间」，其他人不可见</span>
              </button>
            </div>
          </div>

          <div class="flex-end">
            <button type="button" class="btn-ghost" @click="$emit('close-post-modal')">
              取消
            </button>
            <button
              type="submit"
              class="btn-primary icon-inline"
              :disabled="publishingPost || !postTitle.trim() || !postContent.trim()"
            >
              <AppIcon name="send" :size="14" />
              <span>
                {{
                  publishingPost
                    ? "发布中..."
                    : postIsPublic
                    ? "发布到社区"
                    : "保存到私密空间"
                }}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </Transition>

  <!-- 前台登录 / 注册弹窗 -->
  <Transition name="modal-fade">
    <div v-if="showAuthModal" class="modal-backdrop" @click="$emit('close-auth-modal')">
      <div class="modal-box" @click.stop>
        <template v-if="regSuccessInfo">
          <div class="auth-success-box">
            <h3 class="section-title icon-inline" style="color: var(--public)">
              <AppIcon name="check-circle" :size="20" />
              <span>注册成功</span>
            </h3>
            <p class="section-sub">
              欢迎加入社区，系统已为你自动登录并分配专属身份编号：
            </p>
            <div class="copy-row">
              <span>用户名：<strong>{{ regSuccessInfo.username }}</strong></span>
            </div>
            <div class="copy-row">
              <span>专属 UID：<span class="uid-tag">#{{ regSuccessInfo.uid }}</span></span>
              <button
                type="button"
                class="btn-mini icon-inline"
                @click="$emit('copy', regSuccessInfo.uid, '专属 UID')"
              >
                <AppIcon name="copy" :size="12" />
                <span>复制</span>
              </button>
            </div>
            <div class="copy-row">
              <span>个人 ID：<code class="id-code">{{ regSuccessInfo.id }}</code></span>
              <button
                type="button"
                class="btn-mini icon-inline"
                @click="$emit('copy', regSuccessInfo.id, '个人 ID')"
              >
                <AppIcon name="copy" :size="12" />
                <span>复制</span>
              </button>
            </div>
            <button
              type="button"
              class="btn-primary btn-block"
              style="margin-top: 8px"
              @click="$emit('finish-reg-success')"
            >
              立即进入社区
            </button>
          </div>
        </template>

        <template v-else>
          <div class="section-header" style="margin-bottom: 0">
            <h3 class="section-title icon-inline">
              <AppIcon name="shield-check" :size="19" />
              <span>账号中心</span>
            </h3>
            <button
              type="button"
              class="modal-close-btn"
              title="关闭"
              aria-label="关闭弹窗"
              @click="$emit('close-auth-modal')"
            >
              <AppIcon name="x" :size="17" />
            </button>
          </div>

          <div class="modal-tabs">
            <button
              type="button"
              class="modal-tab"
              :class="{ active: authMode === 'login' }"
              @click="$emit('switch-auth-mode', 'login')"
            >
              立即登录
            </button>
            <button
              type="button"
              class="modal-tab"
              :class="{ active: authMode === 'register' }"
              @click="$emit('switch-auth-mode', 'register')"
            >
              注册账号
            </button>
          </div>

          <form class="col-gap" @submit.prevent="$emit('submit-auth')">
            <input
              v-if="authMode === 'login'"
              :value="accountInput"
              type="text"
              class="field-input"
              placeholder="输入 UID / 个人 ID / 用户名 / 邮箱"
              @input="$emit('update:accountInput', ($event.target as HTMLInputElement).value)"
            />
            <template v-else>
              <input
                :value="usernameInput"
                type="text"
                maxlength="20"
                class="field-input"
                placeholder="用户名（2~20 字，不可重复）"
                @input="$emit('update:usernameInput', ($event.target as HTMLInputElement).value)"
              />
              <input
                :value="emailInput"
                type="email"
                class="field-input"
                placeholder="邮箱地址（选填，可作为备用登录方式）"
                @input="$emit('update:emailInput', ($event.target as HTMLInputElement).value)"
              />
            </template>

            <div class="pwd-field">
              <input
                :value="passwordInput"
                :type="showFrontPwd ? 'text' : 'password'"
                class="field-input"
                :placeholder="
                  authMode === 'login'
                    ? '请输入密码'
                    : '设置密码（≥8 位，含大写字母和数字）'
                "
                @input="$emit('update:passwordInput', ($event.target as HTMLInputElement).value)"
              />
              <button
                type="button"
                class="pwd-toggle"
                :title="showFrontPwd ? '隐藏密码' : '显示密码'"
                @click="$emit('toggle-front-pwd')"
              >
                <AppIcon :name="showFrontPwd ? 'eye-off' : 'eye'" :size="17" />
              </button>
            </div>

            <template v-if="authMode === 'register'">
              <div class="pwd-field">
                <input
                  :value="confirmPasswordInput"
                  :type="showFrontConfirmPwd ? 'text' : 'password'"
                  class="field-input"
                  placeholder="再次确认密码"
                  @input="
                    $emit('update:confirmPasswordInput', ($event.target as HTMLInputElement).value)
                  "
                />
                <button
                  type="button"
                  class="pwd-toggle"
                  :title="showFrontConfirmPwd ? '隐藏密码' : '显示密码'"
                  @click="$emit('toggle-front-confirm-pwd')"
                >
                  <AppIcon :name="showFrontConfirmPwd ? 'eye-off' : 'eye'" :size="17" />
                </button>
              </div>
              <div class="pwd-rules">
                <span class="pwd-rule-item" :class="{ ok: regPwdChecks.len }">
                  <AppIcon :name="regPwdChecks.len ? 'check-circle' : 'circle'" :size="14" />
                  <span>至少 8 位字符</span>
                </span>
                <span class="pwd-rule-item" :class="{ ok: regPwdChecks.upper }">
                  <AppIcon :name="regPwdChecks.upper ? 'check-circle' : 'circle'" :size="14" />
                  <span>至少 1 个大写字母 (A-Z)</span>
                </span>
                <span class="pwd-rule-item" :class="{ ok: regPwdChecks.digit }">
                  <AppIcon :name="regPwdChecks.digit ? 'check-circle' : 'circle'" :size="14" />
                  <span>至少 1 个数字 (0-9)</span>
                </span>
              </div>
            </template>

            <p v-if="authMsg" class="auth-msg icon-inline">
              <AppIcon name="alert-triangle" :size="15" />
              <span>{{ authMsg }}</span>
            </p>
            <button type="submit" class="btn-primary btn-block" :disabled="authBusy">
              <AppIcon :name="authMode === 'login' ? 'log-in' : 'sparkles'" :size="16" />
              <span>
                {{
                  authBusy
                    ? "处理中..."
                    : authMode === "login"
                    ? "立即登录"
                    : "注册并获取专属 UID"
                }}
              </span>
            </button>
          </form>
        </template>
      </div>
    </div>
  </Transition>

  <!-- 帖子全文弹窗（前台与 /admin 后台共用） -->
  <Transition name="modal-fade">
    <div v-if="readingPost" class="modal-backdrop" @click="$emit('close-reading-post')">
      <div class="modal-box modal-wide" @click.stop>
        <div class="modal-header-row">
          <h2 class="section-title" style="font-size: 22px">
            {{ readingPost.title }}
          </h2>
          <button
            type="button"
            class="modal-close-btn"
            title="关闭"
            aria-label="关闭弹窗"
            @click="$emit('close-reading-post')"
          >
            <AppIcon name="x" :size="17" />
          </button>
        </div>
        <div class="card-meta">
          <div class="row-gap">
            <span
              class="vis-badge icon-inline"
              :class="readingPost.is_public ? 'public' : 'private'"
            >
              <AppIcon :name="readingPost.is_public ? 'globe' : 'lock'" :size="12" />
              <span>{{ readingPost.is_public ? "社区公开" : "仅自己可见" }}</span>
            </span>
            <span>作者：{{ readingPost.author_name }}</span>
            <span v-if="readingPost.author_uid" class="uid-tag">#{{ readingPost.author_uid }}</span>
          </div>
          <span>发布于 {{ formatTime(readingPost.created_at) }}</span>
        </div>
        <div class="card-text read-body">{{ readingPost.content }}</div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-active .modal-box,
.modal-fade-leave-active .modal-box {
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .modal-box,
.modal-fade-leave-to .modal-box {
  opacity: 0;
  transform: translateY(10px) scale(0.98);
}

.modal-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: nowrap;
}

.modal-header-row .section-title {
  min-width: 0;
  flex: 1;
  overflow-wrap: anywhere;
  word-break: break-word;
}
</style>
