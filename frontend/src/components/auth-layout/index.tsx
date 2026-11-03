import type { CSSProperties, ReactNode } from "react";
import { MioAuthLayoutDiv } from "./style";

interface IMioAuthLayoutProps {
  title: string;
  description: string;
  footer?: ReactNode;
  panelWidth?: number;
  children: ReactNode;
}

type AuthPanelStyleType = CSSProperties & {
  "--auth-panel-width": string;
};

export const MioAuthLayout = ({
  title,
  description,
  footer,
  panelWidth = 400,
  children,
}: IMioAuthLayoutProps) => {
  const panelStyle: AuthPanelStyleType = {
    "--auth-panel-width": `${panelWidth}px`,
  };

  return (
    <MioAuthLayoutDiv>
      <section className="auth-layout__panel" style={panelStyle}>
        <div className="auth-layout__brand">
          <span className="auth-layout__mark">LC</span>
          <span>LowCode 平台</span>
        </div>
        <h1 className="auth-layout__title">{title}</h1>
        <p className="auth-layout__description">{description}</p>
        {children}
        {footer ? <div className="auth-layout__footer">{footer}</div> : null}
      </section>
    </MioAuthLayoutDiv>
  );
};
