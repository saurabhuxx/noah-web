import React, { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  Heart,
  MapPin,
  Pause,
  PawPrint,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from "lucide-react";

import type { FeedPost } from "../../../app/types";
import { Avatar, Badge } from "../ui/Primitives";
import { IconButton } from "../ui/Button";
import { useToast } from "../../hooks/useToast";
import { cx } from "../ui/cx";

/* ── Header shared by all post types ──────────────────────────────────────── */

function PostHeader({ post, isOwner }: { post: FeedPost; isOwner: boolean }) {
  return (
    <header className="post__head">
      <Avatar src={post.petPhoto} name={post.petName} size="sm" ring={isOwner} />
      <div className="grow">
        <div className="row" style={{ gap: "var(--sp-2)" }}>
          <span className="bold text-sm">{post.petName}</span>
          {isOwner && <Badge tone="accent">Yours</Badge>}
        </div>
        <div className="row row--wrap muted text-xs" style={{ gap: "var(--sp-1)" }}>
          {post.breed && <span>{post.breed}</span>}
          {post.breed && <span aria-hidden="true">·</span>}
          <time>{post.time}</time>
          {post.location && (
            <>
              <span aria-hidden="true">·</span>
              <span className="row" style={{ gap: 2 }}>
                <MapPin size={10} aria-hidden="true" />
                {post.location}
              </span>
            </>
          )}
        </div>
      </div>
      {post.tags[0] && <Badge tone="trust">#{post.tags[0]}</Badge>}
    </header>
  );
}

/* ── Reaction bar ─────────────────────────────────────────────────────────── */

interface ReactionProps {
  post: FeedPost;
  liked: boolean;
  saved: boolean;
  onLike: () => void;
  onSave: () => void;
}

function ReactionBar({ post, liked, saved, onLike, onSave }: ReactionProps) {
  const toast = useToast();

  const share = async () => {
    const url = `${window.location.origin}/discover?tab=feed#post-${post.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${post.petName} on Noah`, text: post.caption, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied", "Share it anywhere you like.");
    } catch {
      // AbortError fires whenever the user dismisses the native share sheet —
      // that is a normal outcome, not something to surface as a failure.
    }
  };

  return (
    <div className="post__reactions">
      <div className="row" style={{ gap: "var(--sp-5)" }}>
        <button
          type="button"
          className={cx("reaction", liked && "reaction--liked")}
          aria-pressed={liked}
          onClick={onLike}
        >
          <Heart
            size={21}
            fill={liked ? "currentColor" : "none"}
            strokeWidth={liked ? 0 : 1.8}
            aria-hidden="true"
          />
          <span>{post.likes}</span>
          <span className="sr-only">{liked ? "Unlike" : "Like"} this post</span>
        </button>

        <span className="reaction reaction--static">
          <PawPrint size={19} strokeWidth={1.8} aria-hidden="true" />
          <span>{post.fires}</span>
          <span className="sr-only">paw reactions</span>
        </span>

        <div className="grow" />

        <button
          type="button"
          className={cx("reaction", saved && "reaction--saved")}
          aria-pressed={saved}
          onClick={onSave}
        >
          <Bookmark
            size={19}
            fill={saved ? "currentColor" : "none"}
            strokeWidth={saved ? 0 : 1.8}
            aria-hidden="true"
          />
          <span className="sr-only">{saved ? "Remove from saved" : "Save this post"}</span>
        </button>

        <IconButton label="Share this post" tone="bare" size="sm" onClick={share}>
          <Share2 size={18} />
        </IconButton>
      </div>

      <p className="post__caption">
        <strong>{post.petName}</strong> {post.caption}
      </p>
    </div>
  );
}

/* ── Photo ────────────────────────────────────────────────────────────────── */

function PhotoPost(props: ReactionProps & { isOwner: boolean }) {
  const { post, isOwner } = props;
  return (
    <>
      <PostHeader post={post} isOwner={isOwner} />
      <div className="post__media media media--portrait">
        <img src={post.image} alt={post.caption} loading="lazy" />
      </div>
      <ReactionBar {...props} />
    </>
  );
}

/* ── Video ────────────────────────────────────────────────────────────────── */

function VideoPost(props: ReactionProps & { isOwner: boolean }) {
  const { post, isOwner } = props;
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // The seed data ships thumbnails rather than real video files, so playback is
  // simulated exactly as the mobile app did — but the controls are real
  // buttons with correct labels and pressed state.
  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const toggle = () => {
    if (playing) {
      if (timer.current) clearInterval(timer.current);
      setPlaying(false);
      return;
    }
    setPlaying(true);
    timer.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          if (timer.current) clearInterval(timer.current);
          setPlaying(false);
          return 0;
        }
        return p + 0.8;
      });
    }, 120);
  };

  const thumb = post.videoThumb ?? post.image ?? "";

  return (
    <>
      <PostHeader post={post} isOwner={isOwner} />

      <div className="post__media media media--landscape">
        <img src={thumb} alt={post.caption} loading="lazy" />
        <span className="media__scrim" aria-hidden="true" />

        <button
          type="button"
          className="post__play"
          onClick={toggle}
          aria-label={playing ? `Pause ${post.petName}'s video` : `Play ${post.petName}'s video`}
        >
          {playing ? (
            <Pause size={24} fill="currentColor" aria-hidden="true" />
          ) : (
            <Play size={24} fill="currentColor" aria-hidden="true" />
          )}
        </button>

        <span className="post__duration">{post.videoDuration ?? "0:30"}</span>
        <span className="media__topbar">
          <Badge tone="overlay" icon={<Play size={9} fill="currentColor" />}>
            VIDEO
          </Badge>
        </span>
      </div>

      <div className="post__videobar">
        <IconButton
          label={playing ? "Pause" : "Play"}
          tone="bare"
          size="sm"
          onClick={toggle}
          style={{ color: "#fff" }}
        >
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </IconButton>
        <div
          className="post__progress"
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Video progress"
        >
          <div className="post__progress-bar" style={{ width: `${progress}%` }} />
        </div>
        <IconButton
          label={muted ? "Unmute video" : "Mute video"}
          tone="bare"
          size="sm"
          aria-pressed={muted}
          onClick={() => setMuted((m) => !m)}
          style={{ color: "#fff" }}
        >
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </IconButton>
      </div>

      <ReactionBar {...props} />
    </>
  );
}

/* ── Text ─────────────────────────────────────────────────────────────────── */

function TextPost(props: ReactionProps & { isOwner: boolean }) {
  const { post, isOwner } = props;
  return (
    <>
      <PostHeader post={post} isOwner={isOwner} />
      <div
        className="post__text"
        style={post.textBg ? { background: post.textBg } : undefined}
      >
        <span className="post__text-chip">
          <Avatar src={post.petPhoto} name={post.petName} size="xs" />
          {post.petName}
        </span>
        <blockquote className="post__quote">“{post.caption}”</blockquote>
        {post.tags[0] && <span className="post__text-tag">#{post.tags[0]}</span>}
      </div>
      <ReactionBar {...props} />
    </>
  );
}

/* ── Dispatcher ───────────────────────────────────────────────────────────── */

export function PostCard(props: ReactionProps & { isOwner: boolean }) {
  const { post } = props;
  return (
    <article className="post card" id={`post-${post.id}`}>
      {post.type === "video" ? (
        <VideoPost {...props} />
      ) : post.type === "text" ? (
        <TextPost {...props} />
      ) : (
        <PhotoPost {...props} />
      )}
    </article>
  );
}
