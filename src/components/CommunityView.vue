<script setup lang="ts">
import { computed, ref, watch } from "vue";
import AppIcon from "./AppIcon.vue";
import { formatTime, getInitials } from "../utils/community";
import type { CommentNode, PostItem, ReplyTarget } from "../types/community";

const props = defineProps<{
  publicPosts: PostItem[];
  loadingData: boolean;
  isLoggedIn: boolean;
  isAdmin: boolean;
  isDisabledUser: boolean;
  openCommentPostId: string | null;
  commentTree: CommentNode[];
  loadingComments: boolean;
  commentInput: string;
  replyTarget: ReplyTarget | null;
  submittingComment: boolean;
}>();

const emit = defineEmits<{
  (e: "open-post", isPublic: boolean): void;
  (e: "read-post", post: PostItem): void;
  (e: "toggle-like", post: PostItem): void;
  (e: "toggle-comments", postId: string): void;
  (e: "toggle-visibility", post: PostItem): void;
  (e: "delete-post", id: string): void;
  (e: "toggle-comment-like", post: PostItem, commentId: string): void;
  (e: "start-reply", rootId: string, targetName: string): void;
  (e: "cancel-reply"): void;
  (e: "delete-comment", post: PostItem, commentId: string): void;
  (e: "update:commentInput", value: string): void;
  (e: "submit-comment", post: PostItem): void;
}>();

const searchQuery = ref<string>("");
const onlyMine = ref<boolean>(false);

watch(
  () => props.isLoggedIn,
  (loggedIn) => {
    if (!loggedIn) resetFilters();
  }
);

const myPublicPostsCount = computed<number>(
  () => props.publicPosts.filter((p) => p.is_mine).length
);

const filteredPosts = computed<PostItem[]>(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return props.publicPosts.filter((post) => {
    if (onlyMine.value && props.isLoggedIn && !post.is_mine) {
      return false;
    }
    if (!q) return true;
    return (
      post.title.toLowerCase().includes(q) ||
      post.content.toLowerCase().includes(q) ||
      post.author_name.toLowerCase().includes(q) ||
      (post.author_uid ? String(post.author_uid).includes(q) : false)
    );
  });
});

function handleCommentInput(event: Event): void {
  const target = event.target as HTMLInputElement;
  emit("update:commentInput", target.value);
}

function resetFilters(): void {
  searchQuery.value = "";
  onlyMine.value = false;
}
</script>

<template>
  <section class="glass-card">
    <div class="section-header">
      <div>
        <h2 class="section-title">社区广场</h2>
        <p class="section-sub">
          所有公开帖子均展示在这里，共 {{ publicPosts.length }} 篇
        </p>
      </div>
      <button
        type="button"
        class="btn-primary icon-inline"
        @click="emit('open-post', true)"
      >
        <AppIcon name="plus" :size="15" />
        <span>发布帖子</span>
      </button>
    </div>

    <div v-if="!loadingData && publicPosts.length > 0" class="toolbar-filter">
      <div class="search-field">
        <AppIcon name="search" :size="15" />
        <input
          v-model="searchQuery"
          type="text"
          class="search-input"
          placeholder="搜索标题、正文、作者或 UID..."
          aria-label="搜索社区帖子"
        />
        <button
          v-if="searchQuery"
          type="button"
          class="btn-mini"
          title="清空搜索"
          aria-label="清空搜索"
          @click="searchQuery = ''"
        >
          <AppIcon name="x" :size="12" />
        </button>
      </div>

      <div class="filter-pills-row">
        <button
          type="button"
          class="filter-pill"
          :class="{ active: !onlyMine }"
          @click="onlyMine = false"
        >
          全部 ({{ publicPosts.length }})
        </button>
        <button
          v-if="isLoggedIn"
          type="button"
          class="filter-pill"
          :class="{ active: onlyMine }"
          @click="onlyMine = true"
        >
          仅看我的 ({{ myPublicPostsCount }})
        </button>
      </div>
    </div>

    <div v-if="loadingData" class="feed-list" aria-label="加载社区帖子中">
      <div v-for="i in 3" :key="i" class="skeleton-card">
        <div class="skeleton-line" style="width: 36%" />
        <div class="skeleton-line" style="width: 68%; height: 18px" />
        <div class="skeleton-line" style="width: 100%" />
        <div class="skeleton-line" style="width: 82%" />
      </div>
    </div>
    <div v-else-if="publicPosts.length === 0" class="empty-state">
      社区暂时空空的，点击上方「发布帖子」发第一篇吧~
    </div>
    <div v-else-if="filteredPosts.length === 0" class="empty-state col-gap" style="align-items: center">
      <span>没有找到符合当前筛选条件的帖子</span>
      <button type="button" class="btn-ghost" @click="resetFilters">
        重置筛选条件
      </button>
    </div>
    <div v-else class="pyq-feed">
      <article v-for="post in filteredPosts" :key="post.id" class="pyq-item">
        <div class="pyq-avatar">{{ getInitials(post.author_name) }}</div>
        <div class="pyq-body">
          <div class="pyq-top">
            <div class="row-gap">
              <span class="pyq-author">{{ post.author_name }}</span>
              <span v-if="post.author_uid" class="uid-tag">#{{ post.author_uid }}</span>
            </div>
            <span class="vis-badge public icon-inline">
              <AppIcon name="globe" :size="12" />
              <span>公开</span>
            </span>
          </div>

          <h3 class="pyq-title" @click="emit('read-post', post)">
            {{ post.title }}
          </h3>
          <p class="pyq-content clamped">{{ post.content }}</p>

          <div class="pyq-footer">
            <span>{{ formatTime(post.created_at) }}</span>
            <div class="pyq-actions">
              <button
                type="button"
                class="btn-mini like-btn icon-inline"
                :class="{ liked: post.liked_by_me }"
                @click="emit('toggle-like', post)"
              >
                <AppIcon
                  name="heart"
                  :size="13"
                  :filled="Boolean(post.liked_by_me)"
                />
                <span>{{ post.like_count || 0 }}</span>
              </button>
              <button
                type="button"
                class="btn-mini icon-inline"
                @click="emit('toggle-comments', post.id)"
              >
                <AppIcon name="message-circle" :size="13" />
                <span>{{ post.comment_count || 0 }}</span>
              </button>
              <button
                type="button"
                class="btn-mini icon-inline"
                @click="emit('read-post', post)"
              >
                <AppIcon name="maximize" :size="12" />
                <span>展开全文</span>
              </button>
              <button
                v-if="post.is_mine"
                type="button"
                class="btn-mini icon-inline"
                @click="emit('toggle-visibility', post)"
              >
                <AppIcon name="lock" :size="12" />
                <span>设为私密</span>
              </button>
              <button
                v-if="post.is_mine || isAdmin"
                type="button"
                class="btn-danger-sm icon-inline"
                @click="emit('delete-post', post.id)"
              >
                <AppIcon name="trash" :size="12" />
                <span>{{ post.is_mine ? "删除" : "管理员删除" }}</span>
              </button>
            </div>
          </div>

          <!-- 帖子内嵌评论区（含两级楼中楼 + 评论点赞） -->
          <div v-if="openCommentPostId === post.id" class="comment-box">
            <div v-if="loadingComments" class="card-meta">加载评论中...</div>
            <div v-else-if="commentTree.length === 0" class="card-meta">
              暂无评论，来抢个沙发吧~
            </div>
            <div v-else class="comment-list">
              <div v-for="c in commentTree" :key="c.id" class="comment-item">
                <!-- 主评论 -->
                <div class="card-meta">
                  <div class="row-gap">
                    <span class="comment-avatar">{{ getInitials(c.author_name) }}</span>
                    <strong>{{ c.author_name }}</strong>
                    <span v-if="c.author_uid" class="uid-tag">#{{ c.author_uid }}</span>
                    <span>{{ formatTime(c.created_at) }}</span>
                  </div>
                  <div class="row-gap">
                    <button
                      type="button"
                      class="btn-mini like-btn icon-inline"
                      :class="{ liked: c.liked_by_me }"
                      @click="emit('toggle-comment-like', post, c.id)"
                    >
                      <AppIcon
                        name="heart"
                        :size="12"
                        :filled="Boolean(c.liked_by_me)"
                      />
                      <span>{{ c.like_count || 0 }}</span>
                    </button>
                    <button
                      type="button"
                      class="btn-mini icon-inline"
                      @click="emit('start-reply', c.id, c.author_name)"
                    >
                      <AppIcon name="reply" :size="12" />
                      <span>回复</span>
                    </button>
                    <button
                      v-if="c.is_mine || isAdmin"
                      type="button"
                      class="btn-danger-sm icon-inline"
                      @click="emit('delete-comment', post, c.id)"
                    >
                      <AppIcon name="trash" :size="12" />
                      <span>删除</span>
                    </button>
                  </div>
                </div>
                <p class="comment-text">{{ c.content }}</p>

                <!-- 楼中楼子回复列表 -->
                <div v-if="c.replies.length > 0" class="reply-list">
                  <div v-for="r in c.replies" :key="r.id" class="reply-item">
                    <div class="card-meta">
                      <div class="row-gap">
                        <strong>{{ r.author_name }}</strong>
                        <span v-if="r.author_uid" class="uid-tag">#{{ r.author_uid }}</span>
                        <span v-if="r.reply_to_name" class="reply-at">
                          回复 @{{ r.reply_to_name }}
                        </span>
                        <span>{{ formatTime(r.created_at) }}</span>
                      </div>
                      <div class="row-gap">
                        <button
                          type="button"
                          class="btn-mini like-btn icon-inline"
                          :class="{ liked: r.liked_by_me }"
                          @click="emit('toggle-comment-like', post, r.id)"
                        >
                          <AppIcon
                            name="heart"
                            :size="12"
                            :filled="Boolean(r.liked_by_me)"
                          />
                          <span>{{ r.like_count || 0 }}</span>
                        </button>
                        <button
                          type="button"
                          class="btn-mini icon-inline"
                          @click="emit('start-reply', c.id, r.author_name)"
                        >
                          <AppIcon name="reply" :size="12" />
                          <span>回复</span>
                        </button>
                        <button
                          v-if="r.is_mine || isAdmin"
                          type="button"
                          class="btn-danger-sm icon-inline"
                          @click="emit('delete-comment', post, r.id)"
                        >
                          <AppIcon name="trash" :size="12" />
                          <span>删除</span>
                        </button>
                      </div>
                    </div>
                    <p class="comment-text">{{ r.content }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- 正在回复提示条 -->
            <div v-if="replyTarget" class="replying-bar">
              <span>
                正在回复 <strong>@{{ replyTarget.replyToName }}</strong>
              </span>
              <button
                type="button"
                class="btn-mini"
                @click="emit('cancel-reply')"
              >
                取消回复
              </button>
            </div>

            <form
              class="comment-form"
              @submit.prevent="emit('submit-comment', post)"
            >
              <input
                :value="commentInput"
                type="text"
                maxlength="500"
                class="field-input"
                :disabled="isDisabledUser"
                :placeholder="
                  !isLoggedIn
                    ? '登录后即可发表评论'
                    : isDisabledUser
                    ? '账号已被禁用，暂无法评论'
                    : replyTarget
                    ? `回复 @${replyTarget.replyToName}...`
                    : '写下你的评论...'
                "
                @input="handleCommentInput"
              />
              <button
                type="submit"
                class="btn-primary"
                style="white-space: nowrap; padding: 8px 14px"
                :disabled="
                  submittingComment || !commentInput.trim() || isDisabledUser
                "
              >
                {{ submittingComment ? "发送中" : replyTarget ? "回复" : "评论" }}
              </button>
            </form>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
