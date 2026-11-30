// App component
import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import ScrollToTop from '@/components/ScrollToTop';

// Home ships in the initial bundle (it is the landing route); every other
// page is code-split with React.lazy to keep the initial JS lean.
import Home from '@/pages/Home';

const Region = lazy(() => import('@/pages/Region'));
const CalculatorPage = lazy(() => import('@/pages/CalculatorPage'));
const Blog = lazy(() => import('@/pages/Blog'));
const BlogPost = lazy(() => import('@/pages/BlogPost'));
const About = lazy(() => import('@/pages/About'));
const Contact = lazy(() => import('@/pages/Contact'));
const Privacy = lazy(() => import('@/pages/Privacy'));
const Terms = lazy(() => import('@/pages/Terms'));
const Disclaimer = lazy(() => import('@/pages/Disclaimer'));

import './App.css';

/**
 * The route tree without a router, so the prerenderer can wrap it in a
 * StaticRouter and the browser app can wrap it in a BrowserRouter.
 */
export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col overflow-x-hidden m-0 p-0">
        <Navigation />
        <div className="flex-1 w-full">
          <Suspense
            fallback={
              <div className="metric-container py-16 text-center text-slate-500" aria-busy="true">
                Loading…
              </div>
            }
          >
            <Routes>
              {/* Home */}
              <Route path="/" element={<Home />} />

              {/* Region Pages */}
              <Route path="/us" element={<Region />} />
              <Route path="/uk" element={<Region />} />
              <Route path="/ca" element={<Region />} />
              <Route path="/au" element={<Region />} />

              {/* Calculator Pages */}
              <Route path="/:region/:slug" element={<CalculatorPage />} />

              {/* Blog */}
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />

              {/* Legal Pages */}
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/disclaimer" element={<Disclaimer />} />

              {/* 404 - Redirect to Home */}
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </div>
        <Footer />
      </div>
    </>
  );
}

function App() {
  return (
    <Router basename="/metric-finance">
      <AppRoutes />
    </Router>
  );
}

export default App;
