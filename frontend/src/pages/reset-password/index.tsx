import { Button, Form, Input, Message } from "@arco-design/web-react";
import type { FormProps } from "@arco-design/web-react";
import { Link, useNavigate } from "react-router-dom";
import { MioAuthLayout } from "../../components/auth-layout";
import { resetPasswordApi } from "../../shared/api/auth";

type ResetPasswordFormType = {
  account: string;
  password: string;
  confirmPassword: string;
};

export const ResetPasswordPage = () => {
  const navigate = useNavigate();

  const handleSubmit: FormProps<ResetPasswordFormType>["onSubmit"] = async (
    values,
  ) => {
    if (values.password !== values.confirmPassword) {
      Message.warning({
        content: "两次输入的密码不一致",
        duration: 3000,
      });
      return;
    }

    try {
      await resetPasswordApi({
        account: values.account,
        password: values.password,
      });
      Message.success({
        content: "密码已重置，请重新登录",
        duration: 3000,
      });
      navigate("/login", { replace: true });
    } catch (error) {
      Message.error({
        content: error instanceof Error ? error.message : "重置失败",
        duration: 3000,
      });
    }
  };

  return (
    <MioAuthLayout
      title="重置密码"
      description="输入用户名或邮箱，设置新密码。"
      footer={
        <>
          <Link to="/login">返回登录</Link>
          <Link to="/register">注册账号</Link>
        </>
      }
    >
      <Form<ResetPasswordFormType>
        layout="vertical"
        onSubmit={handleSubmit}
        autoComplete="off"
      >
        <Form.Item
          field="account"
          label="用户名或邮箱"
          rules={[{ required: true, message: "请输入用户名或邮箱" }]}
        >
          <Input placeholder="用户名或邮箱" size="large" />
        </Form.Item>
        <Form.Item
          field="password"
          label="新密码"
          rules={[{ required: true, message: "请输入新密码" }]}
        >
          <Input.Password placeholder="新密码" size="large" />
        </Form.Item>
        <Form.Item
          field="confirmPassword"
          label="确认密码"
          rules={[{ required: true, message: "请再次输入新密码" }]}
        >
          <Input.Password placeholder="确认密码" size="large" />
        </Form.Item>
        <Button type="primary" htmlType="submit" size="large" long>
          重置密码
        </Button>
      </Form>
    </MioAuthLayout>
  );
};
