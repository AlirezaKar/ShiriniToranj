"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { createComment } from "@/lib/api/comments";
import { fa } from "@/lib/i18n/fa";
import { routes } from "@/lib/constants/routes";
import { formatBlogDateFull } from "@/lib/utils/formatBlogDate";
import type { ThreadComment } from "@/types/api";

export type CommentContext = "product" | "blog" | "course";

type Props = {
  comments: ThreadComment[];
  submitEndpoint: string;
  showRating?: boolean;
  title?: string;
  pendingHint?: string;
  context: CommentContext;
  entityTitle: string;
};

function countComments(items: ThreadComment[]): number {
  return items.reduce((sum, item) => sum + 1 + countComments(item.replies ?? []), 0);
}

function noCommentsMessage(context: CommentContext): string {
  if (context === "product") return fa.comments.noCommentsForProduct;
  if (context === "blog") return fa.comments.noCommentsForBlog;
  return fa.comments.noCommentsForCourse;
}

function beFirstMessage(context: CommentContext, title: string): string {
  if (context === "product") return fa.comments.beFirstProduct(title);
  if (context === "blog") return fa.comments.beFirstBlog(title);
  return fa.comments.beFirstCourse(title);
}

export function CommentSection({
  comments,
  submitEndpoint,
  showRating = false,
  title = fa.comments.title,
  pendingHint = fa.comments.pendingApproval,
  context,
  entityTitle,
}: Props) {
  const { user, token } = useAuth();
  const total = useMemo(() => countComments(comments), [comments]);
  const isLoggedIn = Boolean(user && token);

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-bold">
        {title} ({total})
      </h2>

      <div className="rounded-xl border border-border bg-background p-4 sm:p-6">
        {!isLoggedIn && (
          <p className="mb-5 text-sm text-muted-foreground">
            {fa.comments.loginToComment}{" "}
            <Link href={routes.login} className="text-primary hover:underline">
              {fa.header.loginRegister}
            </Link>
          </p>
        )}

        <CommentFormIntro
          context={context}
          entityTitle={entityTitle}
          hasComments={comments.length > 0}
        />

        {isLoggedIn ? (
          <CommentForm
            submitEndpoint={submitEndpoint}
            showRating={showRating}
            pendingHint={pendingHint}
          />
        ) : null}

        {comments.length > 0 ? (
          <>
            {isLoggedIn && <hr className="my-8 border-border" />}
            <ul className="space-y-6">
              {comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  submitEndpoint={submitEndpoint}
                  showRating={showRating}
                  pendingHint={pendingHint}
                  context={context}
                  entityTitle={entityTitle}
                  depth={0}
                />
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </section>
  );
}

function CommentFormIntro({
  context,
  entityTitle,
  hasComments,
}: {
  context: CommentContext;
  entityTitle: string;
  hasComments: boolean;
}) {
  return (
    <div className="mb-5 space-y-2 text-sm leading-7 text-muted-foreground">
      {!hasComments && <p>{noCommentsMessage(context)}</p>}
      <p>{beFirstMessage(context, entityTitle)}</p>
    </div>
  );
}

function CommentItem({
  comment,
  submitEndpoint,
  showRating,
  pendingHint,
  context,
  entityTitle,
  depth,
}: {
  comment: ThreadComment;
  submitEndpoint: string;
  showRating: boolean;
  pendingHint: string;
  context: CommentContext;
  entityTitle: string;
  depth: number;
}) {
  const [replyOpen, setReplyOpen] = useState(false);

  return (
    <li
      className={`${depth > 0 ? "ms-4 border-s-2 border-s-primary/20 ps-4 sm:ms-8" : ""}`}
    >
      <CommentHeader comment={comment} showRating={showRating} />
      <p className="mt-3 text-sm leading-7 text-foreground/90">{comment.text}</p>

      <button
        type="button"
        onClick={() => setReplyOpen((v) => !v)}
        className="mt-3 text-sm text-primary hover:underline"
      >
        {fa.comments.reply}
      </button>

      {replyOpen && (
        <div className="mt-4 border-t border-border pt-4">
          <CommentForm
            submitEndpoint={submitEndpoint}
            parentId={comment.id}
            placeholder={fa.comments.writeReply}
            pendingHint={pendingHint}
            onSuccess={() => setReplyOpen(false)}
          />
        </div>
      )}

      {comment.replies?.length > 0 && (
        <ul className="mt-4 space-y-4">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              submitEndpoint={submitEndpoint}
              showRating={showRating}
              pendingHint={pendingHint}
              context={context}
              entityTitle={entityTitle}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function CommentHeader({
  comment,
  showRating,
}: {
  comment: ThreadComment;
  showRating: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-medium">{comment.user_name}</span>
      {comment.is_staff && (
        <span className="rounded bg-primary/15 px-2 py-0.5 text-xs text-primary">
          {fa.comments.staffBadge}
        </span>
      )}
      {showRating && comment.rating != null && (
        <span className="flex gap-0.5" aria-label={`${comment.rating} از ۵`}>
          {[1, 2, 3, 4, 5].map((value) => (
            <span
              key={value}
              className={`text-sm ${value <= comment.rating! ? "text-amber-400" : "text-muted-foreground/40"}`}
              aria-hidden
            >
              ★
            </span>
          ))}
        </span>
      )}
      {showRating && comment.is_verified_buyer && (
        <span className="rounded bg-accent/15 px-2 py-0.5 text-xs text-accent">
          {fa.comments.verifiedBuyer}
        </span>
      )}
      <time className="ms-auto text-xs text-muted-foreground" dateTime={comment.created_at}>
        {formatBlogDateFull(comment.created_at)}
      </time>
    </div>
  );
}

function CommentForm({
  submitEndpoint,
  parentId,
  showRating = false,
  placeholder = fa.comments.writeComment,
  pendingHint = fa.comments.pendingApproval,
  onSuccess,
}: {
  submitEndpoint: string;
  parentId?: number;
  showRating?: boolean;
  placeholder?: string;
  pendingHint?: string;
  onSuccess?: () => void;
}) {
  const { user, token } = useAuth();
  const router = useRouter();
  const [text, setText] = useState("");
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  if (!user || !token) {
    if (!parentId) return null;
    return (
      <p className="text-sm text-muted-foreground">
        {fa.comments.loginToComment}{" "}
        <Link href={routes.login} className="text-primary hover:underline">
          {fa.header.loginRegister}
        </Link>
      </p>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || !token) return;

    setBusy(true);
    setMessage("");
    try {
      await createComment(submitEndpoint, token, {
        text: text.trim(),
        parent_id: parentId,
        rating: showRating && !parentId ? rating : undefined,
      });
      setText("");
      setMessage(fa.comments.submitSuccess);
      onSuccess?.();
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : fa.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {showRating && !parentId && (
        <div>
          <p className="mb-2 text-sm text-foreground">
            {fa.comments.yourRating}
          </p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                className={`text-2xl transition ${
                  value <= rating ? "text-amber-400" : "text-muted-foreground/30"
                }`}
                aria-label={`${value} از ۵`}
              >
                {value <= rating ? "★" : "☆"}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm text-foreground">
          {fa.comments.yourComment}{" "}
          <span className="text-sale">{fa.comments.requiredMark}</span>
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          rows={5}
          required
          className="w-full resize-y rounded-lg border border-border bg-background px-4 py-3 text-sm leading-7 focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy || !text.trim()}
          className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-dark disabled:opacity-50"
        >
          {parentId ? fa.comments.reply : fa.comments.send}
        </button>
        {message && (
          <span className={`text-sm ${message === fa.comments.submitSuccess ? "text-accent" : "text-sale"}`}>
            {message}
          </span>
        )}
        {!message && <span className="text-xs text-muted-foreground">{pendingHint}</span>}
      </div>
    </form>
  );
}
