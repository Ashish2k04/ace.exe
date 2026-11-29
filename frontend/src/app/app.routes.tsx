import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import SpaceLoader from "../components/ui/SpaceLoader";
import ProtectedRoute from "../features/auth/components/ProtectedRoute";

const Login = lazy(() => import("../features/auth/pages/Login"));
const LandingPage = lazy(() => import("../features/landing/pages/LandingPage"));
const ProjectDetailsPage = lazy(
  () => import("../features/projects/pages/ProjectDetailsPage")
);
const AdminDashboard = lazy(
  () => import("../features/admin/pages/AdminDashboard")
);
const NotFoundPage = lazy(
  () => import("../components/ui/NotFoundPage")
);
const PageLoader = () => <SpaceLoader />;

const withSuspense = (element: React.ReactNode) => (
  <Suspense fallback={<PageLoader />}>
    {element}
  </Suspense>
);

export const AppRoutes = createBrowserRouter([
  {
    path: "/",
    element: withSuspense(<LandingPage />),
  },
  {
    path: "/projects/:slug",
    element: withSuspense(<ProjectDetailsPage />),
  },
  {
    path: "/admin/login",
    element: withSuspense(<Login />),
  },
  {
    path: "/admin/dashboard",
    element: (
      <ProtectedRoute>
        {withSuspense(<AdminDashboard />)}
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin",
    element: <Navigate to="/admin/dashboard" replace />,
  },
  {
    path: "*",
    element: withSuspense(<NotFoundPage />),
  },
]);
