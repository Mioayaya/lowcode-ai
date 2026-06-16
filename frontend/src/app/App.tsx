import {
  BrandDiv,
  BrandInfoDiv,
  BrandMarkSpan,
  EyebrowP,
  MioAppDiv,
  NavLink,
  NavList,
  PrimaryButton,
  SidebarDiv,
  SummaryCardArticle,
  SummaryGridSection,
  TopbarHeader,
  WorkspaceDiv,
} from "./style";

type ModuleCardType = {
  title: string;
  description: string;
};

const moduleCards: ModuleCardType[] = [
  {
    title: "表单建模",
    description: "配置页面、分组、字段、校验和字段权限。",
  },
  {
    title: "数据填报",
    description: "基于已发布表单版本完成草稿、提交和查看。",
  },
  {
    title: "动作流",
    description: "通过按钮或事件触发保存、回写、接口调用和审批发起。",
  },
  {
    title: "工作流",
    description: "支持发起、审批、驳回、转交和审批记录追踪。",
  },
];

export function MioApp() {
  return (
    <MioAppDiv>
      <SidebarDiv aria-label="主导航">
        <BrandDiv>
          <BrandMarkSpan>LC</BrandMarkSpan>
          <BrandInfoDiv>
            <strong>LowCode</strong>
            <span>Internal Platform</span>
          </BrandInfoDiv>
        </BrandDiv>

        <NavList>
          <NavLink $active href="/dashboard">
            工作台
          </NavLink>
          <NavLink href="/forms">表单模型</NavLink>
          <NavLink href="/records">数据填报</NavLink>
          <NavLink href="/workflows">审批流程</NavLink>
          <NavLink href="/admin">权限管理</NavLink>
        </NavList>
      </SidebarDiv>

      <WorkspaceDiv id="dashboard">
        <TopbarHeader>
          <div>
            <EyebrowP>Phase 0</EyebrowP>
            <h1>低代码平台前端初始化</h1>
          </div>
          <PrimaryButton type="button">新建表单</PrimaryButton>
        </TopbarHeader>

        <SummaryGridSection aria-label="平台能力">
          {moduleCards.map((item) => (
            <SummaryCardArticle key={item.title}>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </SummaryCardArticle>
          ))}
        </SummaryGridSection>
      </WorkspaceDiv>
    </MioAppDiv>
  );
}
