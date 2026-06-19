import { Navigate, Outlet, createBrowserRouter } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import {
  selectHasAdminAccess,
  selectIsAuthReady,
  selectIsAuthenticated,
} from "../store/slices/authSlice";
import { AdminShellLayout, FrontOfficeLayout } from "../layouts/front-office";
import { HomePage } from "../pages/home";
import { LoginPage } from "../pages/login";
import { RegisterPage } from "../pages/register";
import { ResetPasswordPage } from "../pages/reset-password";
import { AdminPage } from "../pages/admin";
import { AdminPermissionsPage } from "../pages/admin-permissions";
import { AdminRolesPage } from "../pages/admin-roles";
import { AdminSettingsPage } from "../pages/admin-settings";
import { AdminUsersPage } from "../pages/admin-users";
import { AppAdminPage } from "../pages/app-admin";
import { AppRuntimePage } from "../pages/app-runtime";
import { LayoutDesignerPage } from "../pages/layout-designer";
import { PlaceholderPage } from "../pages/placeholder";
import { AuthCenterPage } from "../pages/auth-center";

const AuthGuard = () => {
  const isReady = useAppSelector(selectIsAuthReady);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (!isReady) {
    return null;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

const AdminGuard = () => {
  const hasAdminAccess = useAppSelector(selectHasAdminAccess);

  return hasAdminAccess ? <Outlet /> : <Navigate to="/home" replace />;
};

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
        ],
      },
      {
        path: "/apps/:appId/admin",
        element: <AppAdminPage />,
      },
      {
        path: "/forms/:formId/layouts/:layoutId/designer",
        element: <LayoutDesignerPage />,
      },
      {
        path: "/apps/:appId",
        element: <AppRuntimePage />,
      },
      {
        path: "/admin",
        element: <AdminGuard />,
        children: [
          {
            element: <AdminShellLayout />,
            children: [
              {
                index: true,
                element: <Navigate to="/admin/apps" replace />,
              },
              {
                path: "apps",
                element: <AdminPage />,
              },
              {
                path: "permissions",
                element: <AdminPermissionsPage />,
              },
              {
                path: "roles",
                element: <AdminRolesPage />,
              },
              {
                path: "users",
                element: <AdminUsersPage />,
              },
              {
                path: "settings",
                element: <AdminSettingsPage />,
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
