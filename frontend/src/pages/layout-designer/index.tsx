import { useEffect, useMemo, useState } from "react";
import { Button, Message, Spin, Tag } from "@arco-design/web-react";
import { IconArrowLeft, IconLayout } from "@arco-design/web-react/icon";
import { useNavigate, useParams } from "react-router-dom";
import {
  getFormLayoutsApi,
  type IFormLayoutItemType,
} from "../../shared/api/appForm";
import { useAppSelector } from "../../store/hooks";
import { selectAuthState } from "../../store/slices/authSlice";
import { formatTime } from "../app-admin/c-childs/utils";
import { LayoutDesignerPageDiv } from "./style";

const getLayoutRoleLabels = (layout: IFormLayoutItemType) => {
  const roles = [
    layout.isDefault ? "默认" : null,
    layout.isView ? "查看" : null,
    layout.isCreate ? "新建" : null,
    layout.isEdit ? "编辑" : null,
  ].filter((item): item is string => Boolean(item));

  return roles.length > 0 ? roles : ["普通"];
};

export const LayoutDesignerPage = () => {
  const navigate = useNavigate();
  const params = useParams<{ formId: string; layoutId: string }>();
  const auth = useAppSelector(selectAuthState);
  const [layouts, setLayouts] = useState<IFormLayoutItemType[]>([]);
  const [loading, setLoading] = useState(false);

  const formId = Number(params.formId);
  const layoutId = Number(params.layoutId);
  const layout = useMemo(
    () => layouts.find((item) => item.id === layoutId) ?? null,
    [layoutId, layouts],
  );

  useEffect(() => {
    const loadLayout = async () => {
      if (!auth.accessToken || !Number.isFinite(formId) || formId <= 0) {
        return;
      }
      setLoading(true);
      try {
        setLayouts(await getFormLayoutsApi(auth.accessToken, formId));
      } catch (error) {
        Message.error(error instanceof Error ? error.message : "加载布局失败");
      } finally {
        setLoading(false);
      }
    };

    void loadLayout();
  }, [auth.accessToken, formId]);

  return (
    <LayoutDesignerPageDiv>
      <header>
        <div className="layout-designer__title">
          <strong>{layout?.name ?? "布局设计"}</strong>
          <span>
            Form #{Number.isFinite(formId) ? formId : "-"} / Layout #
            {Number.isFinite(layoutId) ? layoutId : "-"}
          </span>
        </div>
        <Button icon={<IconArrowLeft />} onClick={() => navigate(-1)}>
          返回
        </Button>
      </header>

      <Spin loading={loading} block>
        <main>
          <aside>
            <div className="layout-designer__panel">
              <strong>布局信息</strong>
              {layout ? (
                <>
                  <span>更新时间：{formatTime(layout.updatedAt)}</span>
                  <span>初始化：{layout.isInitialized ? "已初始化" : "未初始化"}</span>
                  <div>
                    {getLayoutRoleLabels(layout).map((role) => (
                      <Tag key={role} color={role === "普通" ? "gray" : "arcoblue"}>
                        {role}
                      </Tag>
                    ))}
                  </div>
                </>
              ) : (
                <span>未找到布局记录</span>
              )}
            </div>
          </aside>

          <section className="layout-designer__canvas">
            <div className="layout-designer__surface">
              <div className="layout-designer__empty">
                <IconLayout />
                <strong>布局设计器占位</strong>
                <span>这里已经接入路由和布局详情，后续补充拖拽设计能力。</span>
              </div>
            </div>
          </section>

          <aside>
            <div className="layout-designer__panel">
              <strong>Schema</strong>
              <code>{layout ? JSON.stringify(layout.schema, null, 2) : "{}"}</code>
            </div>
          </aside>
        </main>
      </Spin>
    </LayoutDesignerPageDiv>
  );
};
