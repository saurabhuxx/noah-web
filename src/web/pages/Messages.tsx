import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  MessageCircle,
  PawPrint,
  Send,
  UserCheck,
  UserX,
  X,
} from "lucide-react";

import { useAppStore } from "../store/AppStore";
import { findPet, matchedPets, receivedRequestPets, sentRequestPets } from "../store/selectors";
import { useQueryState } from "../hooks/useQueryState";
import { useIsMobile } from "../hooks/useMediaQuery";
import { useToast } from "../hooks/useToast";
import { PageHeader, usePageTitle } from "../components/layout/PageHeader";
import { Avatar, Badge, StatusPill, TabPanel, Tabs } from "../components/ui/Primitives";
import { Button, IconButton } from "../components/ui/Button";
import { Callout, EmptyState, LiveRegion } from "../components/ui/Feedback";
import { cx } from "../components/ui/cx";

type MessagesTab = "received" | "sent" | "chats";
const TABS = ["received", "sent", "chats"] as const;

/* ═══ Chat thread ══════════════════════════════════════════════════════════ */

interface Message {
  id: number;
  mine: boolean;
  text: string;
  time: string;
}

function ChatThread({ petId, onClose }: { petId: number; onClose?: () => void }) {
  const { state } = useAppStore();
  const pet = findPet(petId);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [replying, setReplying] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Seed the thread per pet, and reset when switching conversations.
  useEffect(() => {
    if (!pet) return;
    setMessages([
      {
        id: 1,
        mine: false,
        text: `Hey! Excited to connect — ${pet.name} would love to meet ${state.petProfile.name || "your pet"} 🐾`,
        time: "now",
      },
    ]);
    setDraft("");
    return () => {
      if (replyTimer.current) clearTimeout(replyTimer.current);
    };
  }, [pet?.id, pet?.name, state.petProfile.name]);

  // Keep the newest message in view without yanking the whole page.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, replying]);

  if (!pet) {
    return (
      <EmptyState
        emoji="🐾"
        title="We couldn't find that conversation"
        body="The pet may no longer be listed, or the link may be out of date. Pick a conversation from your matches instead."
        action={
          <Link className="btn btn--primary" to="/messages?tab=chats">
            Back to conversations
          </Link>
        }
      />
    );
  }

  const isMatched = state.matches.has(pet.id);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMessages((prev) => [...prev, { id: Date.now(), mine: true, text, time: "now" }]);
    setDraft("");
    setReplying(true);
    replyTimer.current = setTimeout(() => {
      setReplying(false);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          mine: false,
          text: "That sounds pawsome! 🐶 When are you free?",
          time: "now",
        },
      ]);
    }, 1200);
  };

  /* Chat stays locked until both owners accept — the product's core matching
     rule. Without a match there is no thread to show. */
  if (!isMatched) {
    return (
      <EmptyState
        emoji="🔒"
        title="Chat unlocks after a match"
        body={`You and ${pet.name}'s owner both need to accept before messaging opens. Send a paw from their profile to get started.`}
        action={
          <Link className="btn btn--primary" to={`/pets/${pet.id}`}>
            View {pet.name}'s profile
          </Link>
        }
      />
    );
  }

  return (
    <section className="chat" aria-label={`Conversation with ${pet.name}'s owner`}>
      <header className="chat__head">
        {onClose && (
          <IconButton label="Back to conversations" tone="bare" size="sm" onClick={onClose}>
            <X size={18} />
          </IconButton>
        )}
        <Link to={`/pets/${pet.id}`} className="row grow" style={{ color: "inherit" }}>
          <Avatar src={pet.photos[0]} name={pet.name} online />
          <span className="grow">
            <span className="bold" style={{ display: "block" }}>
              {pet.name}
            </span>
            <span className="muted text-xs">{pet.owner.name} · Active now</span>
          </span>
        </Link>
        <Link className="btn btn--quiet btn--sm" to={`/pets/${pet.id}`}>
          Profile
        </Link>
      </header>

      <div className="chat__log" ref={logRef}>
        <p className="chat__divider">🎉 You matched with {pet.name}!</p>

        {messages.map((message) => (
          <div
            key={message.id}
            className={cx("bubble", message.mine ? "bubble--mine" : "bubble--theirs")}
          >
            <span className="sr-only">{message.mine ? "You said:" : `${pet.owner.name} said:`}</span>
            {message.text}
            <span className="bubble__time">{message.time}</span>
          </div>
        ))}

        {replying && (
          <div className="bubble bubble--theirs" aria-hidden="true">
            <span style={{ opacity: 0.6 }}>typing…</span>
          </div>
        )}

        <LiveRegion message={replying ? `${pet.owner.name} is typing` : ""} />
      </div>

      <form
        className="chat__composer"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label className="sr-only" htmlFor="chat-input">
          Message {pet.name}'s owner
        </label>
        <textarea
          id="chat-input"
          className="textarea grow"
          rows={1}
          placeholder={`Message ${pet.name}…`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends, Shift+Enter makes a new line — the convention every
            // web chat uses.
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <IconButton
          label="Send message"
          type="submit"
          disabled={!draft.trim()}
          style={
            draft.trim()
              ? { background: "var(--accent)", color: "var(--text-on-accent)" }
              : undefined
          }
        >
          <Send size={18} />
        </IconButton>
      </form>
    </section>
  );
}

/* ═══ Messages hub ═════════════════════════════════════════════════════════ */

export function MessagesPage() {
  usePageTitle("Messages");
  const { state, dispatch } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();
  const isMobile = useIsMobile();
  const { petId } = useParams();

  const [tab, setTab] = useQueryState<MessagesTab>("tab", "chats", TABS);

  const matched = matchedPets(state);
  const received = receivedRequestPets(state);
  const sent = sentRequestPets(state);

  const openId = petId ? Number(petId) : null;

  // Keep the shared reducer's messagesTab in sync so any logic reading it
  // (and the mobile screens) still sees the right value.
  useEffect(() => {
    dispatch({ type: "SET_MESSAGES_TAB", tab });
  }, [tab, dispatch]);

  /* On mobile a selected conversation takes the whole screen — the master
     list is a separate step, exactly like the app. On desktop they sit
     side by side. */
  if (isMobile && openId != null) {
    return (
      <div className="container">
        <ChatThread petId={openId} onClose={() => navigate("/messages?tab=chats")} />
      </div>
    );
  }

  const accept = (id: number, name: string) => {
    dispatch({ type: "ACCEPT_REQUEST", id });
    toast.success(`You matched with ${name}!`, "Chat is now unlocked.");
  };

  const decline = (id: number, name: string) => {
    dispatch({ type: "DECLINE_REQUEST", id });
    toast.info(`Declined ${name}'s request`);
  };

  return (
    <div className="container">
      <PageHeader
        title="Messages"
        subtitle="Match requests and unlocked conversations"
      />

      <div className="md-layout">
        <div className="stack">
          <Tabs
            idPrefix="messages"
            label="Message categories"
            value={tab}
            onChange={setTab}
            items={[
              { id: "received", label: "Received", count: received.length },
              { id: "sent", label: "Sent", count: sent.length },
              { id: "chats", label: "Chats", count: matched.length },
            ]}
          />

          {/* ── Received ── */}
          <TabPanel id="received" value={tab} idPrefix="messages">
            {received.length === 0 ? (
              <EmptyState
                emoji="📬"
                title="No requests yet"
                body="When another pet sends you a paw, their request appears here for you to accept or decline. Keep your profile complete to get more."
                action={
                  <Link className="btn btn--primary" to="/discover">
                    Discover pets
                  </Link>
                }
              />
            ) : (
              <div className="stack">
                <Callout tone="accent" icon={<PawPrint size={16} />} role="status">
                  <span className="text-sm bold">
                    {received.length} pet{received.length !== 1 ? "s" : ""} sent a paw — accept to
                    unlock chat.
                  </span>
                </Callout>

                <ul className="stack stack--sm">
                  {received.map((pet) => (
                    <li key={pet.id} className="card card--pad row row--wrap animate-in">
                      <Link to={`/pets/${pet.id}`} aria-label={`View ${pet.name}'s profile`}>
                        <Avatar src={pet.photos[0]} name={pet.name} size="lg" />
                      </Link>
                      <div className="grow" style={{ minWidth: 180 }}>
                        <div className="row" style={{ gap: "var(--sp-2)" }}>
                          <Link to={`/pets/${pet.id}`} className="bold" style={{ color: "inherit" }}>
                            {pet.name}
                          </Link>
                          {pet.owner.verified && (
                            <BadgeCheck size={14} color="var(--trust-text)" aria-label="Verified owner" />
                          )}
                        </div>
                        <p className="muted text-sm">
                          {pet.breed} · {pet.distance}
                        </p>
                      </div>
                      <div className="row" style={{ gap: "var(--sp-2)" }}>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={<UserX size={14} />}
                          onClick={() => decline(pet.id, pet.name)}
                        >
                          Decline
                        </Button>
                        <Button
                          variant="trust"
                          size="sm"
                          icon={<UserCheck size={14} />}
                          onClick={() => accept(pet.id, pet.name)}
                        >
                          Accept
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabPanel>

          {/* ── Sent ── */}
          <TabPanel id="sent" value={tab} idPrefix="messages">
            {sent.length === 0 ? (
              <EmptyState
                emoji="🐾"
                title="No requests sent"
                body="Discover pets nearby and send them a paw to start a match request. You'll see the status of each one here."
                action={
                  <Link className="btn btn--primary" to="/discover">
                    Discover pets <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                }
              />
            ) : (
              <ul className="stack stack--sm">
                {sent.map(({ pet, status }) => (
                  <li
                    key={pet.id}
                    className="card card--pad row row--wrap"
                    style={{ opacity: status === "declined" ? 0.65 : 1 }}
                  >
                    <Link to={`/pets/${pet.id}`} aria-label={`View ${pet.name}'s profile`}>
                      <Avatar src={pet.photos[0]} name={pet.name} size="lg" />
                    </Link>
                    <div className="grow" style={{ minWidth: 180 }}>
                      <div className="row row--between row--wrap" style={{ gap: "var(--sp-2)" }}>
                        <Link to={`/pets/${pet.id}`} className="bold" style={{ color: "inherit" }}>
                          {pet.name}
                        </Link>
                        <StatusPill status={status} />
                      </div>
                      <p className="muted text-sm">
                        {pet.breed} · {pet.distance}
                      </p>
                      {status === "pending" && (
                        <p className="muted text-xs" style={{ fontStyle: "italic", marginTop: 4 }}>
                          Waiting for {pet.name}'s owner…
                        </p>
                      )}
                    </div>
                    {status === "accepted" && (
                      <Link className="btn btn--trust btn--sm" to={`/messages/${pet.id}`}>
                        <MessageCircle size={14} aria-hidden="true" /> Open chat
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </TabPanel>

          {/* ── Chats ── */}
          <TabPanel id="chats" value={tab} idPrefix="messages">
            {matched.length === 0 ? (
              <EmptyState
                emoji="💬"
                title="No chats yet"
                body="Chat unlocks once you and another owner both accept a match. Start discovering to get your first match."
                action={
                  <Link className="btn btn--primary" to="/discover">
                    Discover pets <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                }
              />
            ) : (
              <ul className="stack stack--sm">
                {matched.map((pet) => (
                  <li key={pet.id}>
                    <Link
                      className="card card--interactive card--pad row"
                      to={`/messages/${pet.id}`}
                      aria-current={openId === pet.id ? "true" : undefined}
                      style={
                        openId === pet.id
                          ? { borderColor: "var(--accent)", background: "var(--accent-soft)" }
                          : undefined
                      }
                    >
                      <Avatar src={pet.photos[0]} name={pet.name} online />
                      <span className="grow">
                        <span className="row row--between">
                          <span className="bold">{pet.name}</span>
                          <Badge tone="trust">Matched</Badge>
                        </span>
                        <span className="muted text-sm truncate" style={{ display: "block" }}>
                          Say hi to {pet.name}! 👋
                        </span>
                      </span>
                      <ArrowRight size={16} className="muted" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </TabPanel>
        </div>

        {/* ── Detail pane (desktop) ── */}
        <div>
          {openId != null ? (
            <ChatThread petId={openId} />
          ) : matched.length > 0 ? (
            <EmptyState
              emoji="💬"
              title="Pick a conversation"
              body="Choose a match from the list to open your chat and plan a meetup."
            />
          ) : (
            <EmptyState
              emoji="🐾"
              title="Your matches will appear here"
              body="Once you and another owner both accept, the conversation opens in this panel."
              action={
                <Link className="btn btn--primary" to="/discover">
                  Start discovering
                </Link>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
