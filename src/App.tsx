import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ScrollToTop } from './components/utils/ScrollToTop';
import { LanguageProvider } from './i18n';
import { MotionConfig } from 'motion/react';

// Route-level code splitting: each page ships as its own chunk, so the initial
// bundle stays small and navigating never parses code the user hasn't opened.
const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const Cars = lazy(() => import('./pages/Cars').then((m) => ({ default: m.Cars })));
const CarDetails = lazy(() => import('./pages/CarDetails').then((m) => ({ default: m.CarDetails })));
const Reservation = lazy(() => import('./pages/Reservation').then((m) => ({ default: m.Reservation })));
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const FAQ = lazy(() => import('./pages/FAQ').then((m) => ({ default: m.FAQ })));
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const Terms = lazy(() => import('./pages/Terms').then((m) => ({ default: m.Terms })));
const Privacy = lazy(() => import('./pages/Privacy').then((m) => ({ default: m.Privacy })));
const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

function RouteFallback() {
  // Matches the app's dark background so lazy loads never flash white.
  return (
    <div className="min-h-[70vh] bg-background" role="status" aria-busy="true" />
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <Router>
        <ScrollToTop />
        <MotionConfig reducedMotion="user">
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route
                index
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <Home />
                  </Suspense>
                }
              />
              <Route
                path="cars"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <Cars />
                  </Suspense>
                }
              />
              <Route
                path="cars/:id"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <CarDetails />
                  </Suspense>
                }
              />
              <Route
                path="reservation/:id"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <Reservation />
                  </Suspense>
                }
              />
              <Route
                path="about"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <About />
                  </Suspense>
                }
              />
              <Route
                path="services"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <ServicesPage />
                  </Suspense>
                }
              />
              <Route
                path="faq"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <FAQ />
                  </Suspense>
                }
              />
              <Route
                path="contact"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <Contact />
                  </Suspense>
                }
              />
              <Route
                path="terms"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <Terms />
                  </Suspense>
                }
              />
              <Route
                path="privacy"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <Privacy />
                  </Suspense>
                }
              />
              <Route
                path="admin"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <Admin />
                  </Suspense>
                }
              />
              <Route
                path="*"
                element={
                  <Suspense fallback={<RouteFallback />}>
                    <NotFound />
                  </Suspense>
                }
              />
            </Route>
          </Routes>
        </MotionConfig>
      </Router>
    </LanguageProvider>
  );
}
