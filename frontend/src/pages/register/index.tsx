import { Button, Form, Input, Message } from "@arco-design/web-react";
import type { FormProps } from "@arco-design/web-react";
import { Link, useNavigate } from "react-router-dom";
import { MioAuthLayout } from "../../components/auth-layout";
import { registerApi } from "../../shared/api/auth";

type RegisterFormType = {
  username: string;
  displayName: string;
  email: string;
  password: string;
};

export const RegisterPage = () => {
  const navigate = useNavigate();

  const handleSubmit: FormProps<RegisterFormType>["onSubmit"] = async (values) => {
    try {
      await registerApi(values);
      Message.success("注册成功");
      navigate("/login", { replace: true });
    } catch (error) {
      Message.error(error instanceof Error ? error.message : "注册失败");
    }
  };

  return (
    <MioAuthLayout
      title="注册账号"
      description="填写用户名、邮箱和密码创建账号。"
      panelWidth={440}
      footer={<Link to="/login">返回登录</Link>}
    >
      <Form<RegisterFormType>
        layout="vertical"
        onSubmit={handleSubmit}
        autoComplete="off"
      >
        <Form.Item
          field="username"
          label="用户名"
          rules={[{ required: true, message: "请输入用户名" }]}
        >
          <Input placeholder="用户名" size="large" />
        </Form.Item>
        <Form.Item
          field="displayName"
          label="显示名称"
          rules={[{ required: true, message: "请输入显示名称" }]}
        >
          <Input placeholder="显示名称" size="large" />
        </Form.Item>
        <Form.Item
          field="email"
          label="邮箱"
          rules={[
            { required: true, message: "请输入邮箱" },
            { type: "email", message: "请输入有效邮箱" },
          ]}
        >
          <Input placeholder="邮箱" size="large" />
        </Form.Item>
        <Form.Item
          field="password"
          label="密码"
          rules={[{ required: true, message: "请输入密码" }]}
        >
          <Input.Password placeholder="密码" size="large" />
        </Form.Item>
        <Button type="primary" htmlType="submit" size="large" long>
          注册
        </Button>
      </Form>
    </MioAuthLayout>
  );
};
