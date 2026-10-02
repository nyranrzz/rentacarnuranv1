import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ScrollToTop } from './components/utils/ScrollToTop';
import { LanguageProvider } from './i18n';
import { PageLoader } from './components/utils/PageLoader';
import { MotionConfig } from 'motion/react';
import { routeLoaders } from './routes';
import { business } from './config/business';

// Route-level code splitting: each page ships as its own chunk, so the initial
// bundle stays small and navigating never parses code the user hasn't opened.
// The loaders live in ./routes so the prefetcher can warm the same chunks.
const Home = lazy(routeLoaders['/']);
const Cars = lazy(routeLoaders['/cars']);
const CarDetails = lazy(routeLoaders['/cars/:id']);
const Reservation = lazy(routeLoaders['/reservation/:id']);
const About = lazy(routeLoaders['/about']);
const ServicesPage = lazy(routeLoaders['/services']);
const FAQ = lazy(routeLoaders['/faq']);
const Contact = lazy(routeLoaders['/contact']);
const Terms = lazy(routeLoaders['/terms']);
const Privacy = lazy(routeLoaders['/privacy']);
const Admin = lazy(routeLoaders['/admin']);
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

// While a route chunk is still loading, show the branded loader instead of a
// blank dark screen — no white flash and no "did it freeze?" moment.
function RouteFallback() {
  return <PageLoader />;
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
              {/* The admin chunk is only rendered when the deployment opts in
                  (VITE_ADMIN_ENABLED), so a public build never even loads it. */}
              {business.admin.enabled && (
                <Route
                  path="admin"
                  element={
                    <Suspense fallback={<RouteFallback />}>
                      <Admin />
                    </Suspense>
                  }
                />
              )}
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
