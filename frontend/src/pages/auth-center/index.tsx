import { Link } from "react-router-dom";
import { AuthCenterPageDiv, AuthCenterPanelSection } from "./style";

export const AuthCenterPage = () => {
  return (
    <AuthCenterPageDiv>
      <AuthCenterPanelSection>
        <p>LowCode Platform</p>
        <h1>账号入口</h1>
        <div>
          <Link to="/login">登录</Link>
          <Link to="/register">注册</Link>
        </div>
      </AuthCenterPanelSection>
    </AuthCenterPageDiv>
  );
};
