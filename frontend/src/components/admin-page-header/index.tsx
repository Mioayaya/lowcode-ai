import type { ReactNode } from "react";
import { MioAdminPageHeaderDiv } from "./style";

interface IMioAdminPageHeaderProps {
  eyebrow: string;
  title: string;
  actions?: ReactNode;
}

export const MioAdminPageHeader = ({
  eyebrow,
  title,
  actions,
}: IMioAdminPageHeaderProps) => (
  <MioAdminPageHeaderDiv>
    <div className="admin-page-header__content">
      <p className="admin-page-header__eyebrow">{eyebrow}</p>
      <h1 className="admin-page-header__title">{title}</h1>
    </div>
    {actions ? (
      <div className="admin-page-header__actions">{actions}</div>
    ) : null}
  </MioAdminPageHeaderDiv>
);
