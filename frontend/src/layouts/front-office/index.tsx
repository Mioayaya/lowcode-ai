import { Link, NavLink, Outlet } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  selectAuthState,
  selectHasAdminAccess,
} from "../../store/slices/authSlice";
import { selectThemeMode, toggleThemeMode } from "../../store/slices/themeSlice";
import {
  FrontOfficeActionBarSection,
  FrontOfficeBrandSection,
  FrontOfficeBrandTextDiv,
  FrontOfficeContentMain,
  FrontOfficeLayoutDiv,
  FrontOfficeLogoLink,
  FrontOfficeNavAside,
  FrontOfficeNavList,
  FrontOfficeQuadrantLabelSpan,
  FrontOfficeTopHeader,
  FrontOfficeToolbarSection,
  FrontOfficeUserButton,
  FrontOfficeViewportSection,
} from "./style";

const navItems = [
  { to: "/home", label: "Home" },
  { to: "/forms", label: "Forms" },
  { to: "/records", label: "Records" },
  { to: "/workflows", label: "Workflows" },
];

function getThemeModeLabel(mode: "light" | "dark" | "system") {
  if (mode === "system") {
    return "System";
  }

  return mode === "dark" ? "Dark" : "Light";
}

export function FrontOfficeLayout() {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuthState);
  const hasAdminAccess = useAppSelector(selectHasAdminAccess);
  const themeMode = useAppSelector(selectThemeMode);

  return (
    <FrontOfficeLayoutDiv>
      <FrontOfficeBrandSection aria-label="Brand area">
        <FrontOfficeLogoLink to="/home">LC</FrontOfficeLogoLink>
        <FrontOfficeBrandTextDiv>
          <strong>LowCode</strong>
          <span>Internal Platform</span>
        </FrontOfficeBrandTextDiv>
      </FrontOfficeBrandSection>

      <FrontOfficeTopHeader aria-label="Global actions">
        <FrontOfficeToolbarSection>
          {hasAdminAccess ? <Link to="/admin">Admin</Link> : null}
          <button type="button" onClick={() => dispatch(toggleThemeMode())}>
            {getThemeModeLabel(themeMode)}
          </button>
          <FrontOfficeUserButton type="button">
            {auth.user?.displayName?.slice(0, 1) ?? "U"}
          </FrontOfficeUserButton>
        </FrontOfficeToolbarSection>
      </FrontOfficeTopHeader>

      <FrontOfficeNavAside aria-label="Main navigation">
        <FrontOfficeQuadrantLabelSpan>Navigation</FrontOfficeQuadrantLabelSpan>
        <FrontOfficeNavList>
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </FrontOfficeNavList>
      </FrontOfficeNavAside>

      <FrontOfficeViewportSection>
        <FrontOfficeActionBarSection>
          <span>Workspace</span>
        </FrontOfficeActionBarSection>
        <FrontOfficeContentMain>
          <Outlet />
        </FrontOfficeContentMain>
      </FrontOfficeViewportSection>
    </FrontOfficeLayoutDiv>
  );
}
