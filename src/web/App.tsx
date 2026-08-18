import React, { Suspense, lazy, type ComponentType } from "react";
import { Navigate, Route, Routes } from "react-router";

import { AppShell } from "./components/layout/AppShell";
import { RedirectIfAuthed, RequireAuth, RequirePet } from "./components/layout/RouteGuards";
import { AppErrorBoundary } from "./components/layout/ErrorBoundary";
import { SkeletonList } from "./components/ui/Feedback";
import { AppStoreProvider } from "./store/AppStore";
import { ThemeProvider } from "./hooks/useTheme";
import { ToastProvider } from "./hooks/useToast";

/* Entry screens are needed on first paint, so they stay in the main chunk. */
import { SignupPage, WelcomePage } from "./pages/Welcome";
import { HomePage } from "./pages/Home";

/**
 * React.lazy expects a module with a `default` export. Our page modules use
 * named exports (several pages per file), so this adapter picks one out while
 * keeping the whole file in a single shared chunk.
 */
function lazyNamed<M extends Record<string, unknown>, K extends keyof M>(
  loader: () => Promise<M>,
  name: K,
) {
  return lazy(async () => ({ default: (await loader())[name] as ComponentType }));
}

const onboarding = () => import("./pages/Onboarding");
const discover = () => import("./pages/Discover");
const petDetail = () => import("./pages/PetDetail");
const messages = () => import("./pages/Messages");
const services = () => import("./pages/Services");
const shop = () => import("./pages/Shop");
const adoption = () => import("./pages/Adoption");
const createPost = () => import("./pages/CreatePost");
const myPet = () => import("./pages/MyPet");
const ownerProfile = () => import("./pages/OwnerProfile");
const activity = () => import("./pages/Activity");
const misc = () => import("./pages/Misc");

const AddPetPage = lazyNamed(onboarding, "AddPetPage");
const GpidPage = lazyNamed(onboarding, "GpidPage");
const ProfileCompletePage = lazyNamed(onboarding, "ProfileCompletePage");

const DiscoverPage = lazyNamed(discover, "DiscoverPage");
const PetDetailPage = lazyNamed(petDetail, "PetDetailPage");
const MatchCelebrationPage = lazyNamed(petDetail, "MatchCelebrationPage");

const MessagesPage = lazyNamed(messages, "MessagesPage");

const ServicesPage = lazyNamed(services, "ServicesPage");
const ServiceDetailPage = lazyNamed(services, "ServiceDetailPage");
const ServiceBookingPage = lazyNamed(services, "ServiceBookingPage");
const BookingConfirmPage = lazyNamed(services, "BookingConfirmPage");

const ShopPage = lazyNamed(shop, "ShopPage");
const ProductDetailPage = lazyNamed(shop, "ProductDetailPage");
const CartPage = lazyNamed(shop, "CartPage");
const CheckoutPage = lazyNamed(shop, "CheckoutPage");
const OrderConfirmPage = lazyNamed(shop, "OrderConfirmPage");

const SendAdoptionRequestPage = lazyNamed(adoption, "SendAdoptionRequestPage");
const CreateAdoptionListingPage = lazyNamed(adoption, "CreateAdoptionListingPage");
const CreatePostPage = lazyNamed(createPost, "CreatePostPage");

const MyPetPage = lazyNamed(myPet, "MyPetPage");
const EditPetPage = lazyNamed(myPet, "EditPetPage");

const OwnerProfilePage = lazyNamed(ownerProfile, "OwnerProfilePage");
const NotificationSettingsPage = lazyNamed(ownerProfile, "NotificationSettingsPage");
const PrivacySettingsPage = lazyNamed(ownerProfile, "PrivacySettingsPage");
const HelpSupportPage = lazyNamed(ownerProfile, "HelpSupportPage");

const OrdersPage = lazyNamed(activity, "OrdersPage");
const BookingsPage = lazyNamed(activity, "BookingsPage");
const AdoptionRequestsPage = lazyNamed(activity, "AdoptionRequestsPage");
const AdoptionRequestDetailPage = lazyNamed(activity, "AdoptionRequestDetailPage");

const NotificationsPage = lazyNamed(misc, "NotificationsPage");
const SearchPage = lazyNamed(misc, "SearchPage");
const NotFoundPage = lazyNamed(misc, "NotFoundPage");

/** Route-level loading fallback — a skeleton, never a blank screen. */
function RouteFallback() {
  return (
    <div className="container" style={{ paddingBlock: "var(--sp-6)" }}>
      <SkeletonList count={6} />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <AppStoreProvider>
          <ToastProvider>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {/* ── Public / auth ── */}
                <Route element={<RedirectIfAuthed />}>
                  <Route path="/welcome" element={<WelcomePage />} />
                  <Route path="/signup" element={<SignupPage />} />
                </Route>

                {/* ── Everything below requires an account ── */}
                <Route element={<RequireAuth />}>
                  {/* Onboarding sits outside the shell: a focused full-page
                      flow with no navigation chrome, same as the app. */}
                  <Route path="/onboarding/pet" element={<AddPetPage />} />
                  <Route path="/onboarding/gpid" element={<GpidPage />} />
                  <Route path="/onboarding/complete" element={<ProfileCompletePage />} />

                  {/* ── Main application shell ── */}
                  <Route element={<AppShell />}>
                    <Route path="/" element={<Navigate to="/home" replace />} />
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/notifications" element={<NotificationsPage />} />
                    <Route path="/search" element={<SearchPage />} />

                    {/* Discovery & matching */}
                    <Route path="/discover" element={<DiscoverPage />} />
                    <Route path="/pets/:petId" element={<PetDetailPage />} />
                    <Route path="/pets/:petId/match" element={<MatchCelebrationPage />} />

                    {/* Actions that need a registered pet */}
                    <Route element={<RequirePet />}>
                      <Route path="/posts/new" element={<CreatePostPage />} />
                      <Route path="/adopt/:petId/request" element={<SendAdoptionRequestPage />} />
                      <Route path="/adopt/listings/new" element={<CreateAdoptionListingPage />} />
                    </Route>

                    {/* Messaging */}
                    <Route path="/messages" element={<MessagesPage />} />
                    <Route path="/messages/:petId" element={<MessagesPage />} />

                    {/* Services */}
                    <Route path="/services" element={<ServicesPage />} />
                    <Route path="/services/:providerId" element={<ServiceDetailPage />} />
                    <Route path="/services/:providerId/book" element={<ServiceBookingPage />} />
                    <Route path="/bookings/:bookingId" element={<BookingConfirmPage />} />

                    {/* Shop */}
                    <Route path="/shop" element={<ShopPage />} />
                    <Route path="/shop/:productId" element={<ProductDetailPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/orders/:orderId" element={<OrderConfirmPage />} />

                    {/* Pet profile */}
                    <Route path="/pet" element={<MyPetPage />} />
                    <Route path="/pet/edit" element={<EditPetPage />} />

                    {/* Owner profile & settings */}
                    <Route path="/profile" element={<OwnerProfilePage />} />
                    <Route
                      path="/profile/settings/notifications"
                      element={<NotificationSettingsPage />}
                    />
                    <Route path="/profile/settings/privacy" element={<PrivacySettingsPage />} />
                    <Route path="/profile/settings/help" element={<HelpSupportPage />} />

                    {/* Activity */}
                    <Route path="/activity/orders" element={<OrdersPage />} />
                    <Route path="/activity/bookings" element={<BookingsPage />} />
                    <Route path="/activity/adoptions" element={<AdoptionRequestsPage />} />
                    <Route
                      path="/activity/adoptions/:requestId"
                      element={<AdoptionRequestDetailPage />}
                    />

                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Route>
              </Routes>
            </Suspense>
          </ToastProvider>
        </AppStoreProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  );
}
