import { Button } from "@arco-design/web-react";
import { IconArrowLeft, IconSettings } from "@arco-design/web-react/icon";
import type { IAppItemType } from "../../../shared/api/appForm";
import { AppAdminTopbarHeader } from "../style";
import { adminModules } from "./constants";
import type { AdminModuleKeyType } from "./types";

type AdminTopbarProps = {
  app: IAppItemType | null;
  activeModule: AdminModuleKeyType;
  onBack: () => void;
  onModuleChange: (module: AdminModuleKeyType) => void;
};

export const AdminTopbar = ({
  app,
  activeModule,
  onBack,
  onModuleChange,
}: AdminTopbarProps) => (
  <AppAdminTopbarHeader>
    <div className="app-admin-topbar__brand">
      <span>
        <IconSettings />
      </span>
      <strong>{app?.name ?? "应用后台"}</strong>
    </div>

    <nav aria-label="应用后台模块">
      {adminModules.map((item) => (
        <button
          key={item.key}
          type="button"
          data-active={activeModule === item.key ? "true" : "false"}
          onClick={() => onModuleChange(item.key)}
        >
          {item.label}
        </button>
      ))}
    </nav>

    <Button type="secondary" icon={<IconArrowLeft />} onClick={onBack}>
      返回应用
    </Button>
  </AppAdminTopbarHeader>
);
