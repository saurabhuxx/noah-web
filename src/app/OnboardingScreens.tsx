import React, { useState, useEffect } from "react";
import { PawPrint, Check, ArrowRight, Lock, Camera, Shield, Star, BadgeCheck, ChevronLeft, ChevronRight, MapPin, Sparkles, Plus, X } from "lucide-react";
import { INK, PAPER, SURFACE, ORANGE, TEAL, MUTED, INPUT_BG, ROSE, sp, GLOBAL_STYLE } from "./tokens";
import type { AppState, Action, PetProfile, Screen } from "./types";
import { StatusBar, GPIDBadge, PrimaryBtn, GhostBtn, BackBtn, Field } from "./SharedComponents";

// Photo options for pet avatar selection during onboarding
export const ONBOARDING_PHOTOS = [
  "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1606425271394-c3ca9aa1fc06?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1518717758536-85ae29035b6d?w=400&h=400&fit=crop",
];

export function SplashScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 2400); return () => clearTimeout(t); }, [onDone]);
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backgroundColor: INK, position: "relative" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: sp(2), animation: "fadeUp 0.9s ease forwards" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 80, height: 80, borderRadius: 26, backgroundColor: ORANGE, animation: "popIn 0.7s ease 0.2s both" }}>
          <PawPrint size={38} color="#fff" strokeWidth={2} />
        </div>
        <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 52, fontWeight: 700, color: PAPER, letterSpacing: "0.02em" }}>noah</span>
        <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: "rgba(236,239,226,0.5)", letterSpacing: "0.05em" }}>Discover. Match. Meet.</span>
      </div>
      <div style={{ position: "absolute", bottom: 56, width: 160, height: 3, backgroundColor: "rgba(236,239,226,0.12)", borderRadius: 999, overflow: "hidden" }}>
        <div style={{ height: "100%", backgroundColor: ORANGE, borderRadius: 999, animation: "fillBar 2.2s ease forwards" }} />
      </div>
    </div>
  );
}

export function WelcomeScreen({ navigate }: { navigate: (s: Screen) => void }) {
  const [slide, setSlide] = useState(0);
  const slides = [
    { emoji: "🐾", title: "Discover Pets Near You", body: "Find compatible pets nearby and arrange playdates, walks, or companionship.", color: ORANGE },
    { emoji: "❤️", title: "Send a Match Request", body: "Like a pet's profile and send a paw. When both owners agree, you match.", color: ROSE },
    { emoji: "🛡️", title: "Every Pet Verified", body: "Every pet gets a Global Pet ID — a permanent verified identity worldwide.", color: TEAL },
  ];
  const cur = slides[slide];
  const last = slide === slides.length - 1;
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER }}>
      <StatusBar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: `${sp(3)}px ${sp(3)}px ${sp(4)}px` }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: sp(4), textAlign: "center" }}>
          <div style={{ width: 120, height: 120, borderRadius: 36, backgroundColor: cur.color + "1A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60 }}>{cur.emoji}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: sp(1.5) }}>
            <h1 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 28, fontWeight: 700, color: INK, margin: 0 }}>{cur.title}</h1>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, color: MUTED, margin: 0, lineHeight: 1.65, maxWidth: 280 }}>{cur.body}</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {slides.map((_, i) => <button key={i} onClick={() => setSlide(i)} style={{ width: i === slide ? 24 : 8, height: 8, borderRadius: 999, backgroundColor: i === slide ? ORANGE : "rgba(31,58,46,0.18)", border: "none", cursor: "pointer", padding: 0, transition: "all 0.3s" }} />)}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: sp(1.5), width: "100%" }}>
          {!last
            ? <><PrimaryBtn label="Next" onClick={() => setSlide(s => s + 1)} icon={<ArrowRight size={18} />} /><button onClick={() => navigate("signup")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 600, color: MUTED, padding: `${sp(1)}px 0` }}>Skip</button></>
            : <><PrimaryBtn label="Get Started" onClick={() => navigate("signup")} icon={<ArrowRight size={18} />} /><GhostBtn label="Sign in" onClick={() => navigate("home")} /></>}
        </div>
      </div>
    </div>
  );
}

export function SignupScreen({ navigate }: { navigate: (s: Screen) => void }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER }}>
      <StatusBar />
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", padding: `${sp(2)}px ${sp(3)}px ${sp(4)}px`, gap: 0 }}>
        <div style={{ marginBottom: sp(3) }}>
          <h1 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 28, fontWeight: 700, color: INK, margin: `0 0 ${sp(0.75)}px` }}>Welcome to Noah</h1>
          <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, margin: 0 }}>Create your account to start discovering.</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: sp(1.5), marginBottom: sp(3) }}>
          {[{ label: "Continue with Google", emoji: "🔵" }, { label: "Continue with Apple", emoji: "⬛" }].map(({ label, emoji }) => (
            <button key={label} onClick={() => navigate("add-pet")} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, height: 52, borderRadius: 16, backgroundColor: SURFACE, border: "1.5px solid rgba(31,58,46,0.12)", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: INK, cursor: "pointer" }}>
              <span style={{ fontSize: 18 }}>{emoji}</span>{label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: sp(3) }}>
          <div style={{ flex: 1, height: 1, backgroundColor: "rgba(31,58,46,0.12)" }} />
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 600, color: MUTED }}>or</span>
          <div style={{ flex: 1, height: 1, backgroundColor: "rgba(31,58,46,0.12)" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: sp(2), marginBottom: sp(4) }}>
          <Field label="Full Name" placeholder="Alex Johnson" />
          <Field label="Email" placeholder="alex@example.com" type="email" />
          <Field label="Password" placeholder="8+ characters" type="password" />
        </div>
        <PrimaryBtn label="Create Account" onClick={() => navigate("add-pet")} />
        <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, textAlign: "center", marginTop: sp(1.5), lineHeight: 1.6, margin: `${sp(1.5)}px 0 0` }}>
          By continuing you agree to our <span style={{ color: ORANGE, fontWeight: 600 }}>Terms</span> and <span style={{ color: ORANGE, fontWeight: 600 }}>Privacy Policy</span>
        </p>
      </div>
    </div>
  );
}

export function AddPetScreen({ navigate, dispatch, fromOwner = false }: { navigate: (s: Screen) => void; dispatch: React.Dispatch<Action>; fromOwner?: boolean }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [photoIdx, setPhotoIdx] = useState(0);
  const [species, setSpecies] = useState("");
  const [gender, setGender] = useState("");
  const [breed, setBreed] = useState("");
  const [dob, setDob] = useState("");

  const speciesOpts = ["Dog", "Cat", "Bird", "Rabbit", "Other"];
  const speciesEmojis: Record<string, string> = { Dog: "🐕", Cat: "🐈", Bird: "🦜", Rabbit: "🐇", Other: "🐾" };
  const genderOpts = ["Male", "Female"];

  const computeAge = (dobStr: string) => {
    if (!dobStr) return "1 year";
    const diff = Date.now() - new Date(dobStr).getTime();
    const yrs = Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 365)));
    return yrs === 1 ? "1 year" : `${yrs} years`;
  };

  const canProceed = [
    name.trim().length > 0 && location.trim().length > 0,
    species !== "" && gender !== "",
    breed.trim().length > 0,
  ];

  const speciesKey = (s: string): "dog" | "cat" | "rabbit" | "bird" | "other" => {
    if (s === "Dog") return "dog";
    if (s === "Cat") return "cat";
    if (s === "Rabbit") return "rabbit";
    if (s === "Bird") return "bird";
    return "other";
  };

  const handleRegister = () => {
    if (fromOwner) {
      dispatch({
        type: "ADD_OWNER_PET",
        pet: {
          id: Date.now(),
          name: name.trim() || "New Pet",
          photo: ONBOARDING_PHOTOS[photoIdx],
          breed: breed.trim() || "Mixed Breed",
          age: computeAge(dob),
          species: speciesKey(species),
        },
      });
      navigate("owner-profile");
    } else {
      dispatch({
        type: "UPDATE_PROFILE",
        patch: {
          name: name.trim() || "My Pet",
          breed: breed.trim() || "Mixed Breed",
          age: computeAge(dob),
          gender: gender || "Male",
          location: location.trim() || "Mumbai",
          photo: ONBOARDING_PHOTOS[photoIdx],
        },
      });
      navigate("gpid-generated");
    }
  };

  const steps = ["Name & Location", "Species & Gender", "Breed & Birthday"];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER }}>
      <StatusBar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: `${sp(1)}px ${sp(3)}px ${sp(4)}px` }}>
        <div style={{ display: "flex", alignItems: "center", gap: sp(1.5), marginBottom: sp(2) }}>
          {step > 0
            ? <BackBtn onClick={() => setStep(s => s - 1)} />
            : fromOwner
              ? <button onClick={() => navigate("owner-profile")} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 13, backgroundColor: "rgba(31,58,46,0.08)", border: "none", cursor: "pointer", flexShrink: 0 }}>
                  <X size={18} color={INK} strokeWidth={2.5} />
                </button>
              : null
          }
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: ORANGE, letterSpacing: "0.07em", textTransform: "uppercase", margin: `0 0 ${sp(0.5)}px` }}>Step {step + 1} of 3</p>
            <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 24, fontWeight: 700, color: INK, margin: 0 }}>{steps[step]}</h2>
          </div>
          {fromOwner && step > 0 && (
            <button onClick={() => navigate("owner-profile")} style={{ height: 32, borderRadius: 999, padding: "0 14px", backgroundColor: "transparent", border: "1.5px solid rgba(31,58,46,0.14)", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 700, color: MUTED, flexShrink: 0 }}>
              Cancel
            </button>
          )}
        </div>
        <div style={{ display: "flex", gap: 6, marginBottom: sp(2.5) }}>
          {[0, 1, 2].map(i => <div key={i} style={{ flex: 1, height: 4, borderRadius: 999, backgroundColor: i <= step ? ORANGE : "rgba(31,58,46,0.12)", transition: "background 0.3s" }} />)}
        </div>

        <div style={{ flex: 1, overflowY: "auto" }}>
          {step === 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: sp(2.5) }}>
              {/* Photo picker */}
              <div style={{ display: "flex", flexDirection: "column", gap: sp(1.5) }}>
                <label style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase" }}>Profile Photo</label>
                <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
                  {ONBOARDING_PHOTOS.map((url, i) => (
                    <button key={i} onClick={() => setPhotoIdx(i)} style={{ flexShrink: 0, width: 64, height: 64, borderRadius: 18, border: i === photoIdx ? `3px solid ${ORANGE}` : "3px solid transparent", padding: 0, cursor: "pointer", overflow: "hidden", boxShadow: i === photoIdx ? `0 0 0 2px ${ORANGE}44` : "none" }}>
                      <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </button>
                  ))}
                  <button style={{ flexShrink: 0, width: 64, height: 64, borderRadius: 18, border: "2px dashed rgba(31,58,46,0.2)", backgroundColor: INPUT_BG, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", gap: 3 }}>
                    <Camera size={18} color={MUTED} />
                    <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 9, fontWeight: 600, color: MUTED }}>Upload</span>
                  </button>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase" }}>Pet's Name</label>
                <input placeholder="e.g. Biscuit" value={name} onChange={e => setName(e.target.value)} style={{ height: 52, borderRadius: 14, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "0 16px", fontFamily: "'Nunito',sans-serif", fontSize: 15, color: INK, outline: "none" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase" }}>Location</label>
                <div style={{ position: "relative" }}>
                  <input placeholder="e.g. Bandra, Mumbai" value={location} onChange={e => setLocation(e.target.value)} style={{ height: 52, borderRadius: 14, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "0 16px 0 44px", fontFamily: "'Nunito',sans-serif", fontSize: 15, color: INK, outline: "none", width: "100%", boxSizing: "border-box" }} />
                  <MapPin size={16} color={MUTED} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: sp(3) }}>
              <div>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: sp(1.5) }}>Species</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: sp(1.5) }}>
                  {speciesOpts.map(s => (
                    <button key={s} onClick={() => setSpecies(s)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, height: 92, borderRadius: 20, backgroundColor: species === s ? ORANGE : SURFACE, border: species === s ? "none" : "1.5px solid rgba(31,58,46,0.1)", cursor: "pointer", transition: "all 0.2s" }}>
                      <span style={{ fontSize: 30, marginTop: 16 }}>{speciesEmojis[s]}</span>
                      <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: species === s ? "#fff" : INK }}>{s}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: sp(1.5) }}>Gender</p>
                <div style={{ display: "flex", gap: sp(1.5) }}>
                  {genderOpts.map(g => (
                    <button key={g} onClick={() => setGender(g)} style={{ flex: 1, height: 56, borderRadius: 18, backgroundColor: gender === g ? INK : SURFACE, border: gender === g ? "none" : "1.5px solid rgba(31,58,46,0.1)", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: gender === g ? PAPER : INK, transition: "all 0.2s" }}>
                      {g === "Male" ? "♂ Male" : "♀ Female"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: sp(2) }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase" }}>Breed</label>
                <input placeholder="e.g. Golden Retriever" value={breed} onChange={e => setBreed(e.target.value)} style={{ height: 52, borderRadius: 14, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "0 16px", fontFamily: "'Nunito',sans-serif", fontSize: 15, color: INK, outline: "none" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 700, color: MUTED, letterSpacing: "0.06em", textTransform: "uppercase" }}>Date of Birth</label>
                <input type="date" value={dob} onChange={e => setDob(e.target.value)} style={{ height: 52, borderRadius: 14, backgroundColor: INPUT_BG, border: "1.5px solid rgba(31,58,46,0.1)", padding: "0 16px", fontFamily: "'Nunito',sans-serif", fontSize: 15, color: INK, outline: "none" }} />
              </div>
              <div style={{ borderRadius: 18, padding: sp(2), backgroundColor: INPUT_BG, display: "flex", alignItems: "flex-start", gap: sp(1.5), marginTop: sp(1) }}>
                <Sparkles size={18} color={ORANGE} style={{ flexShrink: 0, marginTop: 2 }} />
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED, margin: 0, lineHeight: 1.6 }}>After registration your pet gets a <strong style={{ color: TEAL }}>Global Pet ID</strong> — permanent and recognized worldwide.</p>
              </div>
            </div>
          )}
        </div>

        <div style={{ paddingTop: sp(2.5) }}>
          <PrimaryBtn
            label={step < 2 ? "Continue" : fromOwner ? "Add Pet" : "Register My Pet"}
            onClick={() => step < 2 ? setStep(s => s + 1) : handleRegister()}
            icon={step === 2 ? (fromOwner ? <Plus size={18} /> : <Shield size={18} />) : <ArrowRight size={18} />}
          />
        </div>
      </div>
    </div>
  );
}

export function GPIDScreen({ navigate, profile }: { navigate: (s: Screen) => void; profile: PetProfile }) {
  const [revealed, setRevealed] = useState(false);
  useEffect(() => { const t = setTimeout(() => setRevealed(true), 700); return () => clearTimeout(t); }, []);
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER }}>
      <StatusBar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: `${sp(3)}px ${sp(3)}px ${sp(5)}px`, gap: sp(4) }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: sp(2.5), textAlign: "center" }}>
          <div style={{ width: 96, height: 96, borderRadius: "50%", backgroundColor: revealed ? TEAL : INPUT_BG, display: "flex", alignItems: "center", justifyContent: "center", transform: revealed ? "scale(1)" : "scale(0.8)", transition: "all 0.6s cubic-bezier(0.175,0.885,0.32,1.275)" }}>
            {revealed ? <Check size={44} color="#fff" strokeWidth={3} /> : <Shield size={36} color={MUTED} />}
          </div>
          <div>
            <h1 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 28, fontWeight: 700, color: INK, margin: `0 0 ${sp(1)}px` }}>{profile.name} is registered!</h1>
            <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 15, color: MUTED, margin: 0, lineHeight: 1.65, maxWidth: 280 }}>Your pet now has a permanent Global Pet ID recognized across shelters, vets, and borders worldwide.</p>
          </div>
        </div>
        <div style={{ width: "100%", borderRadius: 28, padding: sp(3), background: "linear-gradient(135deg,#1F3A2E,#2D5240)", boxShadow: "0 8px 32px rgba(31,58,46,0.28)", opacity: revealed ? 1 : 0, transform: revealed ? "translateY(0)" : "translateY(20px)", transition: "all 0.6s ease 0.3s" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: sp(3) }}>
            <div>
              <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 10, fontWeight: 700, color: "rgba(236,239,226,0.5)", letterSpacing: "0.09em", textTransform: "uppercase", margin: `0 0 ${sp(0.5)}px` }}>Global Pet ID</p>
              <h2 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 24, fontWeight: 700, color: PAPER, margin: `0 0 ${sp(0.5)}px` }}>{profile.name}</h2>
              <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: "rgba(236,239,226,0.6)", margin: 0 }}>{profile.breed} · {profile.age}</p>
            </div>
            <img src={profile.photo} alt={profile.name} style={{ width: 60, height: 60, borderRadius: 16, objectFit: "cover", border: "2px solid rgba(236,239,226,0.2)" }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <GPIDBadge gpid={profile.gpid} />
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: "#4ADE80" }} />
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, fontWeight: 600, color: "rgba(236,239,226,0.75)" }}>Active</span>
            </div>
          </div>
        </div>
        <PrimaryBtn label="Complete My Profile" onClick={() => navigate("profile-complete")} icon={<ArrowRight size={18} />} />
        <button onClick={() => navigate("home")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 600, color: MUTED, padding: `${sp(1)}px 0` }}>Skip for now</button>
      </div>
    </div>
  );
}

export function ProfileCompleteScreen({ profile, navigate }: { profile: PetProfile; navigate: (s: Screen) => void }) {
  const sections = [
    { key: "bio",         emoji: "✍️", label: "Bio",            desc: "Tell the world who your pet is", filled: profile.bio.length > 0 },
    { key: "personality", emoji: "🌟", label: "Personality",    desc: "Pick personality traits",        filled: profile.personality.length > 0 },
    { key: "interests",   emoji: "🎾", label: "Interests",      desc: "What does your pet love?",       filled: profile.interests.length > 0 },
    { key: "activities",  emoji: "🏃", label: "Activities",     desc: "Favourite things to do",         filled: profile.activities.length > 0 },
    { key: "health",      emoji: "💉", label: "Health Details", desc: "Weight, vaccination, and more",  filled: profile.vaccinated || profile.weight.length > 0 },
    { key: "services",    emoji: "🤝", label: "Services",       desc: "Playdates, grooming, etc.",      filled: profile.services.length > 0 },
    { key: "looking",     emoji: "🔍", label: "Looking For",    desc: "What kind of connection?",       filled: profile.lookingFor.length > 0 },
    { key: "adoption",    emoji: "🏡", label: "Adoption",       desc: "Mark as available for adoption", filled: profile.adoptionAvailable },
  ];

  const filledCount = sections.filter(s => s.filled).length;
  const pct = Math.round((filledCount / sections.length) * 100);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", backgroundColor: PAPER, overflow: "hidden" }}>
      <StatusBar />
      {/* Header */}
      <div style={{ padding: `${sp(1)}px ${sp(3)}px ${sp(2)}px`, flexShrink: 0 }}>
        <h1 style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 26, fontWeight: 700, color: INK, margin: `0 0 ${sp(0.5)}px` }}>Complete {profile.name}'s Profile</h1>
        <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, color: MUTED, margin: `0 0 ${sp(2)}px` }}>A complete profile gets 3× more match requests.</p>

        {/* Completion bar */}
        <div style={{ display: "flex", alignItems: "center", gap: sp(1.5) }}>
          <div style={{ flex: 1, height: 8, borderRadius: 999, backgroundColor: "rgba(31,58,46,0.1)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${pct}%`, borderRadius: 999, background: `linear-gradient(90deg,${TEAL},${ORANGE})`, transition: "width 0.8s ease" }} />
          </div>
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, fontWeight: 800, color: pct === 100 ? TEAL : ORANGE, flexShrink: 0 }}>{pct}%</span>
        </div>
      </div>

      {/* Sections */}
      <div style={{ flex: 1, overflowY: "auto", padding: `0 ${sp(3)}px ${sp(2)}px` }}>
        {/* Pet identity card */}
        <div style={{ borderRadius: 24, backgroundColor: SURFACE, border: "1px solid rgba(31,58,46,0.08)", padding: sp(2.5), marginBottom: sp(2), display: "flex", alignItems: "center", gap: sp(2) }}>
          <img src={profile.photo} alt={profile.name} style={{ width: 60, height: 60, borderRadius: 16, objectFit: "cover" }} />
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontFamily: "'Zilla Slab',Georgia,serif", fontSize: 18, fontWeight: 700, color: INK }}>{profile.name}</span>
              <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED }}>{profile.gender} · {profile.age}</span>
            </div>
            <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 13, color: MUTED }}>{profile.breed}</span>
            <div style={{ marginTop: 6 }}>
              <GPIDBadge gpid={profile.gpid} size="sm" />
            </div>
          </div>
          <button onClick={() => navigate("edit-pet")} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 36, height: 36, borderRadius: 12, backgroundColor: INPUT_BG, border: "none", cursor: "pointer" }}>
            <Camera size={16} color={MUTED} />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: sp(1.5) }}>
          {sections.map(sec => (
            <button
              key={sec.key}
              onClick={() => navigate("edit-pet")}
              style={{ display: "flex", alignItems: "center", gap: sp(2), borderRadius: 20, padding: `${sp(2)}px ${sp(2.5)}px`, backgroundColor: sec.filled ? SURFACE : "#fff", border: `1.5px solid ${sec.filled ? "rgba(31,58,46,0.07)" : "rgba(31,58,46,0.12)"}`, cursor: "pointer", textAlign: "left", width: "100%" }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: sec.filled ? `${TEAL}14` : INPUT_BG, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{sec.emoji}</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 14, fontWeight: 700, color: INK, margin: `0 0 2px` }}>{sec.label}</p>
                <p style={{ fontFamily: "'Nunito',sans-serif", fontSize: 12, color: MUTED, margin: 0 }}>{sec.filled ? "Added ✓" : sec.desc}</p>
              </div>
              {sec.filled
                ? <div style={{ width: 26, height: 26, borderRadius: "50%", backgroundColor: TEAL, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Check size={13} color="#fff" strokeWidth={3} /></div>
                : <div style={{ width: 26, height: 26, borderRadius: "50%", backgroundColor: `${ORANGE}18`, border: `1.5px solid ${ORANGE}44`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Plus size={13} color={ORANGE} strokeWidth={2.5} /></div>
              }
            </button>
          ))}
        </div>
      </div>

      {/* Sticky action bar */}
      <div style={{ flexShrink: 0, padding: `${sp(2)}px ${sp(3)}px ${sp(3)}px`, borderTop: "1px solid rgba(31,58,46,0.08)", backgroundColor: PAPER, display: "flex", gap: sp(1.5) }}>
        <button
          onClick={() => navigate("home")}
          style={{ flex: 1, height: 52, borderRadius: 18, backgroundColor: "transparent", border: "2px solid rgba(31,58,46,0.15)", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, color: MUTED }}
        >
          Skip
        </button>
        <button
          onClick={() => navigate("home")}
          style={{ flex: 2, height: 52, borderRadius: 18, background: `linear-gradient(135deg,${ORANGE},#F5730A)`, border: "none", cursor: "pointer", fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: `0 4px 16px ${ORANGE}44` }}
        >
          Save Details <Check size={16} color="#fff" strokeWidth={3} />
        </button>
      </div>
    </div>
  );
}
