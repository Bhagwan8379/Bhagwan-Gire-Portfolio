// eslint-disable-next-line no-unused-vars
import React, { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from "react-error-boundary";
import ThemedToaster from './utils/ThemedToaster';
import FallBackError from './utils/FallBackError';
import Loader from './pages/Loader';

const Home = lazy(() => import('./pages/Home'));
const Layout = lazy(() => import('./pages/admin/Layout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const Projects = lazy(() => import('./pages/admin/Projects'));
const Skills = lazy(() => import('./pages/admin/Skills'));
const Experience = lazy(() => import('./pages/admin/Experience'));
const Education = lazy(() => import('./pages/admin/Education'));
const Certifications = lazy(() => import('./pages/admin/Certifications'));
const Resume = lazy(() => import('./pages/admin/Resume'));
const Blog = lazy(() => import('./pages/admin/Blog'));
const Testimonials = lazy(() => import('./pages/admin/Testimonials'));
const Contact = lazy(() => import('./pages/admin/Contact'));
const Emails = lazy(() => import('./pages/admin/Emails'));
const WhatsApp = lazy(() => import('./pages/admin/WhatsApp'));
const Analytics = lazy(() => import('./pages/admin/Analytics'));
const Settings = lazy(() => import('./pages/admin/Settings'));
const Security = lazy(() => import('./pages/admin/Security'));
const NotFound = lazy(() => import('./utils/NotFound'));
const ParticleCusrour = lazy(() => import('./utils/ParticleCusrour'));
const Protected = lazy(() => import('./utils/Protected'));

const getHomeFallbackBg = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('Layout') || 'null');
    if (saved === 'Layout8') return '#efeee9';
    if (saved === 'Layout7') return '#f6f2e9';
    return '#05060a';
  } catch {
    return '#05060a';
  }
};

const App = () => {
  const [isDark] = useState(true);

  return (
    <BrowserRouter>
      <ParticleCusrour />
      <ThemedToaster />
      <Routes>
        <Route
          path='/'
          element={
            <Suspense fallback={<div className="fixed inset-0" style={{ backgroundColor: getHomeFallbackBg() }} aria-hidden="true" />}>
              <ErrorBoundary FallbackComponent={FallBackError}>
                <Home />
              </ErrorBoundary>
            </Suspense>
          }
        />
        <Route
          path='/admin'
          element={
            <Suspense fallback={<Loader />}>
              <ErrorBoundary FallbackComponent={FallBackError}>
                <Protected compo={<Layout />} />
              </ErrorBoundary>
            </Suspense>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path='projects' element={<Projects />} />
          <Route path='skills' element={<Skills />} />
          <Route path='experience' element={<Experience />} />
          <Route path='education' element={<Education />} />
          <Route path='certifications' element={<Certifications />} />
          <Route path='resume' element={<Resume />} />
          <Route path='blog' element={<Blog />} />
          <Route path='testimonials' element={<Testimonials />} />
          <Route path='emails' element={<Emails />} />
          <Route path='whatsapp' element={<WhatsApp />} />
          <Route path='contact' element={<Contact isDark={isDark} />} />
          <Route path='analytics' element={<Analytics />} />
          <Route path='settings' element={<Settings />} />
          <Route path='security' element={<Security />} />
        </Route>
        <Route
          path='*'
          element={
            <Suspense fallback={<Loader />}>
              <NotFound />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
