import { Navigate, Outlet, createBrowserRouter } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import {
  selectHasAdminAccess,
  selectIsAuthReady,
  selectIsAuthenticated,
} from "../store/slices/authSlice";
import { FrontOfficeLayout } from "../layouts/front-office";
import { HomePage } from "../pages/home";
import { LoginPage } from "../pages/login";
import { RegisterPage } from "../pages/register";
import { ResetPasswordPage } from "../pages/reset-password";
import { AdminPage } from "../pages/admin";
import { PlaceholderPage } from "../pages/placeholder";
import { AuthCenterPage } from "../pages/auth-center";

function AuthGuard() {
  const isReady = useAppSelector(selectIsAuthReady);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (!isReady) {
    return null;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

function AdminGuard() {
  const hasAdminAccess = useAppSelector(selectHasAdminAccess);

  return hasAdminAccess ? <Outlet /> : <Navigate to="/home" replace />;
}

export const router = createBrowserRouter([
  {
    element: <AuthGuard />,
    children: [
      {
        element: <FrontOfficeLayout />,
        children: [
          {
            path: "/",
            element: <Navigate to="/home" replace />,
          },
          {
            path: "/home",
            element: <HomePage />,
          },
          {
            path: "/forms",
            element: <PlaceholderPage title="Forms" />,
          },
          {
            path: "/records",
            element: <PlaceholderPage title="Records" />,
          },
          {
            path: "/workflows",
            element: <PlaceholderPage title="Workflows" />,
          },
          {
            element: <AdminGuard />,
            children: [
              {
                path: "/admin",
                element: <AdminPage />,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/reset-password",
    element: <ResetPasswordPage />,
  },
  {
    path: "/auth",
    element: <AuthCenterPage />,
  },
]);
