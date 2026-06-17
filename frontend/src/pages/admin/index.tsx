import { Link } from "react-router-dom";
import { AdminPageDiv, AdminPanelSection } from "./style";

export function AdminPage() {
  return (
    <AdminPageDiv>
      <AdminPanelSection>
        <p>Admin Console</p>
        <h1>后台页面</h1>
        <Link to="/home">返回 Home</Link>
      </AdminPanelSection>
    </AdminPageDiv>
  );
}
