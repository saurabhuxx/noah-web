import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowRight, Heart, PawPrint, Shield } from "lucide-react";

import { useAppStore } from "../store/AppStore";
import { usePageTitle } from "../components/layout/PageHeader";
import { Button } from "../components/ui/Button";
import { TextField } from "../components/ui/Field";
import { Callout } from "../components/ui/Feedback";

/* ── Shared marketing panel ───────────────────────────────────────────────── */

const PITCH = [
  {
    icon: "🐾",
    title: "Discover pets near you",
    body: "Find compatible pets nearby and arrange playdates, walks, or companionship.",
  },
  {
    icon: "❤️",
    title: "Send a match request",
    body: "Like a pet's profile and send a paw. When both owners agree, you match.",
  },
  {
    icon: "🛡️",
    title: "Every pet verified",
    body: "Every pet gets a Global Pet ID — a permanent verified identity worldwide.",
  },
];

function AuthAside() {
  return (
    <aside className="auth__aside">
      <Link className="auth__brand" to="/welcome">
        <span className="app-sidebar__brand-mark" aria-hidden="true">
          <PawPrint size={20} color="#fff" strokeWidth={2.4} />
        </span>
        noah
      </Link>

      <div className="auth__pitch">
        <h2>Discover. Match. Meet.</h2>
        <p>
          The pet ecosystem where every companion has a verified global identity — and
          a community waiting nearby.
        </p>
      </div>

      <ul className="auth__features">
        {PITCH.map((item) => (
          <li className="auth__feature" key={item.title}>
            <span className="auth__feature-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span>
              <strong style={{ display: "block", color: "var(--n-paper)" }}>{item.title}</strong>
              {item.body}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/* ── Welcome ──────────────────────────────────────────────────────────────── */

export function WelcomePage() {
  usePageTitle("Welcome");
  const { signIn } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  /**
   * The mobile Welcome screen was a 3-slide swipe carousel. On the web all
   * three value props fit at once, so the carousel becomes a static list —
   * same content, no hidden state, no swipe dependency.
   */
  return (
    <div className="auth">
      <AuthAside />

      <main className="auth__main" id="main">
        <div className="auth__panel stack stack--lg">
          <div>
            <h1 style={{ fontSize: "var(--fs-display)", marginBottom: "var(--sp-3)" }}>
              Welcome to Noah
            </h1>
            <p className="muted">
              Find compatible pets nearby, book trusted services, shop essentials and
              support adoption — all in one place.
            </p>
          </div>

          <ul className="auth__mobile-pitch">
            {PITCH.map((item) => (
              <li className="card card--pad row row--top" key={item.title}>
                <span style={{ fontSize: "1.75rem", lineHeight: 1 }} aria-hidden="true">
                  {item.icon}
                </span>
                <span className="grow">
                  <strong className="bold" style={{ display: "block" }}>
                    {item.title}
                  </strong>
                  <span className="muted text-sm">{item.body}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="stack stack--sm">
            <Button
              size="lg"
              block
              iconEnd={<ArrowRight size={18} />}
              onClick={() => navigate("/signup", { state: { from } })}
            >
              Get started
            </Button>
            <Button
              variant="ghost"
              size="lg"
              block
              onClick={() => {
                // Demo sign-in: the seeded account already has a pet, so this
                // lands straight on the dashboard exactly as the app did.
                signIn();
                navigate(from ?? "/home", { replace: true });
              }}
            >
              Sign in to the demo account
            </Button>
          </div>

          <Callout tone="trust" icon={<Shield size={16} />}>
            <span className="text-sm">
              This build runs entirely in your browser against the app's seeded demo data.
              Nothing is sent to a server.
            </span>
          </Callout>
        </div>
      </main>
    </div>
  );
}

/* ── Sign up ──────────────────────────────────────────────────────────────── */

interface SignupErrors {
  name?: string;
  email?: string;
  password?: string;
}

export function SignupPage() {
  usePageTitle("Create your account");
  const { signUp, dispatch } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);

  // Validation rules mirror the mobile form's field requirements
  // (full name, email, 8+ character password).
  const errors: SignupErrors = {
    name: name.trim().length === 0 ? "Enter your full name" : undefined,
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? "Enter a valid email address"
      : undefined,
    password: password.length < 8 ? "Use at least 8 characters" : undefined,
  };
  const valid = !errors.name && !errors.email && !errors.password;

  const show = (key: keyof SignupErrors) => (touched[key] || submitted ? errors[key] : undefined);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (!valid) {
      // Move focus to the first invalid control so the error is reachable.
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setPending(true);
    dispatch({ type: "UPDATE_OWNER_PROFILE", patch: { name: name.trim(), email: email.trim() } });
    // signUp() leaves onboardedAt null, so the guard routes to the wizard.
    signUp();
    navigate("/onboarding/pet", { replace: true, state: { from } });
  };

  return (
    <div className="auth">
      <AuthAside />

      <main className="auth__main" id="main">
        <div className="auth__panel stack stack--lg">
          <div>
            <h1 style={{ fontSize: "var(--fs-h1)", marginBottom: "var(--sp-2)" }}>
              Create your account
            </h1>
            <p className="muted text-sm">
              Already have one?{" "}
              <Link to="/welcome">Sign in to the demo account</Link>.
            </p>
          </div>

          <div className="stack stack--sm">
            {[
              { label: "Continue with Google", emoji: "🔵" },
              { label: "Continue with Apple", emoji: "⬛" },
            ].map((provider) => (
              <Button
                key={provider.label}
                variant="secondary"
                size="lg"
                block
                icon={<span aria-hidden="true">{provider.emoji}</span>}
                onClick={() => {
                  signUp();
                  navigate("/onboarding/pet", { replace: true, state: { from } });
                }}
              >
                {provider.label}
              </Button>
            ))}
          </div>

          <div className="row" aria-hidden="true">
            <span className="divider grow" style={{ margin: 0 }} />
            <span className="muted text-sm">or</span>
            <span className="divider grow" style={{ margin: 0 }} />
          </div>

          <form className="stack" onSubmit={onSubmit} noValidate>
            <TextField
              label="Full name"
              name="name"
              autoComplete="name"
              placeholder="Alex Johnson"
              value={name}
              required
              error={show("name")}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            />
            <TextField
              label="Email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="alex@example.com"
              value={email}
              required
              error={show("email")}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            />
            <TextField
              label="Password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              required
              hint="Use 8 or more characters."
              error={show("password")}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
            />

            <Button type="submit" size="lg" block loading={pending}>
              Create account
            </Button>

            <p className="muted text-xs" style={{ textAlign: "center", lineHeight: 1.7 }}>
              By continuing you agree to our <a href="#terms">Terms</a> and{" "}
              <a href="#privacy">Privacy Policy</a>.
            </p>
          </form>

          <Callout tone="accent" icon={<Heart size={16} />}>
            <span className="text-sm">
              Passwords are never transmitted in this demo — the form validates locally and
              stores nothing but your name and email.
            </span>
          </Callout>
        </div>
      </main>
    </div>
  );
}
