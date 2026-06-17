import { Link, NavLink, Outlet } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  selectAuthState,
  selectHasAdminAccess,
} from "../../store/slices/authSlice";
import { selectThemeMode, toggleThemeMode } from "../../store/slices/themeSlice";
import {
  AppShellActionBarSection,
  AppShellBrandSection,
  AppShellBrandTextDiv,
  AppShellContentMain,
  AppShellLayoutDiv,
  AppShellLogoLink,
  AppShellNavAside,
  AppShellNavList,
  AppShellQuadrantLabelSpan,
  AppShellTopHeader,
  AppShellToolbarSection,
  AppShellUserButton,
  AppShellViewportSection,
} from "./style";

const frontNavItems = [
  { to: "/home", label: "Home" },
  { to: "/forms", label: "Forms" },
  { to: "/records", label: "Records" },
  { to: "/workflows", label: "Workflows" },
];

const adminNavItems = [
  { to: "/admin/apps", label: "\u6240\u6709\u5e94\u7528" },
  { to: "/admin/permissions", label: "\u6743\u9650\u7ba1\u7406" },
  { to: "/admin/roles", label: "\u89d2\u8272\u7ba1\u7406" },
  { to: "/admin/users", label: "\u7528\u6237\u7ba1\u7406" },
  { to: "/admin/settings", label: "\u7cfb\u7edf\u8bbe\u7f6e" },
];

function getThemeModeLabel(mode: "light" | "dark" | "system") {
  if (mode === "system") {
    return "System";
  }

  return mode === "dark" ? "Dark" : "Light";
}

type ShellNavItemType = {
  to: string;
  label: string;
};

type AppShellLayoutPropsType = {
  mode: "front" | "admin";
  navItems: ShellNavItemType[];
  workspaceLabel: string;
};

function AppShellLayout({
  mode,
  navItems,
  workspaceLabel,
}: AppShellLayoutPropsType) {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuthState);
  const hasAdminAccess = useAppSelector(selectHasAdminAccess);
  const themeMode = useAppSelector(selectThemeMode);

  return (
    <AppShellLayoutDiv>
      <AppShellBrandSection aria-label="Brand area">
        <AppShellLogoLink to="/home">LC</AppShellLogoLink>
        <AppShellBrandTextDiv>
          <strong>LowCode</strong>
          <span>Internal Platform</span>
        </AppShellBrandTextDiv>
      </AppShellBrandSection>

      <AppShellTopHeader aria-label="Global actions">
        <AppShellToolbarSection>
          {mode === "admin" ? (
            <Link to="/home">{"\u56de\u524d\u53f0"}</Link>
          ) : hasAdminAccess ? (
            <Link to="/admin">Admin</Link>
          ) : null}
          <button type="button" onClick={() => dispatch(toggleThemeMode())}>
            {getThemeModeLabel(themeMode)}
          </button>
          <AppShellUserButton type="button">
            {auth.user?.displayName?.slice(0, 1) ?? "U"}
          </AppShellUserButton>
        </AppShellToolbarSection>
      </AppShellTopHeader>

      <AppShellNavAside aria-label="Main navigation">
        <AppShellQuadrantLabelSpan>Navigation</AppShellQuadrantLabelSpan>
        <AppShellNavList>
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </AppShellNavList>
      </AppShellNavAside>

      <AppShellViewportSection>
        <AppShellActionBarSection>
          <span>{workspaceLabel}</span>
        </AppShellActionBarSection>
        <AppShellContentMain>
          <Outlet />
        </AppShellContentMain>
      </AppShellViewportSection>
    </AppShellLayoutDiv>
  );
}

export function FrontOfficeLayout() {
  return (
    <AppShellLayout
      mode="front"
      navItems={frontNavItems}
      workspaceLabel="Workspace"
    />
  );
}

export function AdminShellLayout() {
  return (
    <AppShellLayout
      mode="admin"
      navItems={adminNavItems}
      workspaceLabel="Admin Console"
    />
  );
}
