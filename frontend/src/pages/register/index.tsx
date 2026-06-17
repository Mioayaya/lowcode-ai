import { Button, Form, Input, Message } from "@arco-design/web-react";
import type { FormProps } from "@arco-design/web-react";
import { Link, useNavigate } from "react-router-dom";
import { requestJson } from "../../api/http";
import {
  RegisterCardSection,
  RegisterFooterDiv,
  RegisterHeroSection,
  RegisterPageDiv,
  RegisterPanelSection,
  RegisterWrapDiv,
} from "./style";

type RegisterFormType = {
  username: string;
  displayName: string;
  email: string;
  password: string;
};

export function RegisterPage() {
  const navigate = useNavigate();

  const handleSubmit: FormProps<RegisterFormType>["onSubmit"] = async (values) => {
    try {
      await requestJson("/api/auth/register", {
        method: "POST",
        body: values,
      });
      Message.success("注册成功");
      navigate("/login", { replace: true });
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "注册失败");
    }
  };

  return (
    <RegisterPageDiv>
      <RegisterWrapDiv>
        <RegisterHeroSection>
          <h1>Create your account</h1>
          <p>Join LowCode with username, email and password.</p>
        </RegisterHeroSection>

        <RegisterCardSection>
          <RegisterPanelSection>
            <Form<RegisterFormType>
              layout="vertical"
              onSubmit={handleSubmit}
              autoComplete="off"
            >
              <Form.Item
                field="username"
                label="Username"
                rules={[{ required: true, message: "请输入用户名" }]}
              >
                <Input placeholder="Username" size="large" />
              </Form.Item>
              <Form.Item
                field="displayName"
                label="Display name"
                rules={[{ required: true, message: "请输入显示名称" }]}
              >
                <Input placeholder="Display name" size="large" />
              </Form.Item>
              <Form.Item
                field="email"
                label="Email address"
                rules={[
                  { required: true, message: "请输入邮箱" },
                  { type: "email", message: "请输入有效邮箱" },
                ]}
              >
                <Input placeholder="Email address" size="large" />
              </Form.Item>
              <Form.Item
                field="password"
                label="Password"
                rules={[{ required: true, message: "请输入密码" }]}
              >
                <Input.Password placeholder="Password" size="large" />
              </Form.Item>
              <Button type="primary" htmlType="submit" size="large" long>
                Create account
              </Button>
            </Form>

            <RegisterFooterDiv>
              <Link to="/login">Back to sign in</Link>
            </RegisterFooterDiv>
          </RegisterPanelSection>
        </RegisterCardSection>
      </RegisterWrapDiv>
    </RegisterPageDiv>
  );
}
