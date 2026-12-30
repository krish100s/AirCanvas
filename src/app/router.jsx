import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout.jsx';
import HomePage from '@/pages/HomePage.jsx';

const StudioPage = lazy(() => import('@/pages/StudioPage.jsx'));

function StudioLoader() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-obsidian text-soft-white">
      <div className="flex flex-col items-center gap-3 font-mono text-xs uppercase tracking-[0.16em] text-metallic-silver">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-border-strong border-t-neon-lime" />
        Loading AirCanvas Studio…
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
    ],
  },
  {
    path: '/studio',
    element: (
      <Suspense fallback={<StudioLoader />}>
        <StudioPage />
      </Suspense>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
