import React, { useReducer, useRef } from "react";
import { PawPrint } from "lucide-react";

import { GLOBAL_STYLE, PAPER } from "./tokens";
import type { AppState, Screen } from "./types";
import { reducer, INITIAL_STATE } from "./reducer";

import { SplashScreen, WelcomeScreen, SignupScreen, AddPetScreen, GPIDScreen, ProfileCompleteScreen } from "./OnboardingScreens";
import { HomeScreen } from "./HomeScreen";
import { DiscoverHubScreen, PetDetailScreen, MatchCelebrationScreen, CreateAdoptionListingScreen, SendAdoptionRequestScreen } from "./DiscoverScreens";
import { MessagesScreen, CreatePostScreen, ChatScreen, NotificationsScreen } from "./SocialScreens";
import { MyPetScreen, EditPetScreen, OwnerProfileScreen } from "./ProfileScreens";
import { ServicesScreen, ServiceDetailScreen, ServiceBookingScreen, BookingConfirmScreen } from "./ServiceScreens";
import { ShopScreen, ProductDetailScreen, CartScreen, CheckoutScreen, OrderConfirmScreen } from "./ShopScreens";

export default function App() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const historyRef = useRef<Screen[]>([]);

  const navigate = (screen: Screen, extra?: Partial<AppState>) => {
    if (screen !== state.screen) historyRef.current.push(state.screen);
    dispatch({ type: "NAV", screen, extra });
  };

  const navigateRoot = (screen: Screen) => {
    historyRef.current = [];
    dispatch({ type: "NAV", screen });
  };

  const goBack = () => {
    const prev = historyRef.current.pop() ?? "home";
    dispatch({ type: "NAV", screen: prev });
  };

  const renderScreen = () => {
    switch (state.screen) {
      case "splash":            return <SplashScreen onDone={() => navigate("welcome")} />;
      case "welcome":           return <WelcomeScreen navigate={navigate} />;
      case "signup":            return <SignupScreen navigate={navigate} />;
      case "add-pet":           return <AddPetScreen navigate={navigate} dispatch={dispatch} fromOwner={state.addPetFromOwner ?? false} />;
      case "gpid-generated":    return <GPIDScreen navigate={navigate} profile={state.petProfile} />;
      case "profile-complete":  return <ProfileCompleteScreen profile={state.petProfile} navigate={navigate} />;
      case "home":              return <HomeScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />;
      case "discover":          return <DiscoverHubScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />;
      case "explore":           return <DiscoverHubScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} defaultTab="matches" />;
      case "social":            return <DiscoverHubScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} defaultTab="feed" />;
      case "create-post":       return <CreatePostScreen state={state} dispatch={dispatch} onBack={goBack} />;
      case "messages":          return <MessagesScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />;
      case "owner-profile":     return <OwnerProfileScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />;
      case "my-pet":            return <MyPetScreen state={state} navigate={navigate} navigateRoot={navigateRoot} dispatch={dispatch} />;
      case "pet-detail":        return state.viewingPetId != null
                                  ? <PetDetailScreen petId={state.viewingPetId} state={state} dispatch={dispatch} onBack={goBack} navigate={navigate} />
                                  : <HomeScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />;
      case "match-celebration": return state.celebrationPetId != null
                                  ? <MatchCelebrationScreen petId={state.celebrationPetId} navigate={navigate} navigateRoot={navigateRoot} dispatch={dispatch} />
                                  : <HomeScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />;
      case "chat":              return state.chattingWithId != null
                                  ? <ChatScreen petId={state.chattingWithId} onBack={goBack} />
                                  : <MessagesScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />;
      case "notifications":     return <NotificationsScreen state={state} navigate={navigate} navigateRoot={navigateRoot} />;
      case "edit-pet":          return <EditPetScreen profile={state.petProfile} dispatch={dispatch} onBack={goBack} />;
      case "services":          return <ServicesScreen state={state} navigate={navigate} navigateRoot={navigateRoot} />;
      case "service-detail":    return state.viewingServiceId != null
                                  ? <ServiceDetailScreen providerId={state.viewingServiceId} state={state} navigate={navigate} onBack={goBack} />
                                  : <ServicesScreen state={state} navigate={navigate} navigateRoot={navigateRoot} />;
      case "service-booking":   return state.viewingServiceId != null
                                  ? <ServiceBookingScreen providerId={state.viewingServiceId} serviceId={state.bookingServiceId} state={state} dispatch={dispatch} onBack={goBack} />
                                  : <ServicesScreen state={state} navigate={navigate} navigateRoot={navigateRoot} />;
      case "booking-confirm":   return <BookingConfirmScreen state={state} navigateRoot={navigateRoot} />;
      case "shop":              return <ShopScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />;
      case "product-detail":    return state.viewingProductId != null
                                  ? <ProductDetailScreen productId={state.viewingProductId} state={state} dispatch={dispatch} onBack={goBack} navigate={navigate} />
                                  : <ShopScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />;
      case "cart":              return <CartScreen state={state} dispatch={dispatch} onBack={goBack} navigate={navigate} />;
      case "checkout":          return <CheckoutScreen state={state} dispatch={dispatch} onBack={goBack} navigate={navigate} />;
      case "order-confirm":     return <OrderConfirmScreen state={state} navigateRoot={navigateRoot} />;
      case "create-adoption-listing": return <CreateAdoptionListingScreen state={state} dispatch={dispatch} onBack={goBack} navigate={navigate} />;
      case "send-adoption-request":   return <SendAdoptionRequestScreen state={state} dispatch={dispatch} onBack={goBack} navigate={navigate} />;
      default:                  return <HomeScreen state={state} dispatch={dispatch} navigate={navigate} navigateRoot={navigateRoot} />;
    }
  };

  return (
    <div style={{ width: "100%", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#1C2A22" }}>
      <style>{GLOBAL_STYLE}</style>
      <div style={{ width: 390, height: 844, borderRadius: 50, overflow: "hidden", position: "relative", boxShadow: "0 48px 96px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)", display: "flex", flexDirection: "column", backgroundColor: PAPER }}>
        <div style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", width: 118, height: 34, backgroundColor: "#000", borderRadius: 999, zIndex: 50, pointerEvents: "none" }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", paddingTop: 6 }}>
          {renderScreen()}
        </div>
      </div>
      <div style={{ position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, borderRadius: 999, padding: "6px 16px", backgroundColor: "rgba(245,247,238,0.1)", backdropFilter: "blur(12px)", border: "1px solid rgba(245,247,238,0.14)" }}>
          <PawPrint size={12} color="rgba(236,239,226,0.6)" />
          <span style={{ fontFamily: "'Nunito',sans-serif", fontSize: 11, fontWeight: 600, color: "rgba(236,239,226,0.65)" }}>Noah · {state.screen}</span>
        </div>
      </div>
    </div>
  );
}
