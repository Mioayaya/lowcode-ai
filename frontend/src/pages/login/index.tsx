import { Button, Form, Input, Message } from "@arco-design/web-react";
import type { FormProps } from "@arco-design/web-react";
import { Navigate, Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  loginThunk,
  selectIsAuthenticated,
  syncAuthThunk,
} from "../../store/slices/authSlice";
import { MioAuthLayout } from "../../components/auth-layout";

type LoginFormType = {
  account: string;
  password: string;
};

const getRejectedCode = (error: unknown) => {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }

  return undefined;
};

const getRejectedMessage = (error: unknown) => {
  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as { message?: unknown }).message;
    return typeof message === "string" ? message : undefined;
  }

  return undefined;
};

export const LoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  const handleSubmit: FormProps<LoginFormType>["onSubmit"] = async (values) => {
    try {
      await dispatch(loginThunk(values)).unwrap();
      await dispatch(syncAuthThunk()).unwrap();
      navigate("/home", { replace: true });
    } catch (error) {
      const message =
        getRejectedCode(error) === "INVALID_CREDENTIALS"
          ? "账号或密码错误"
          : getRejectedMessage(error) ?? "登录失败";

      Message.error({
        content: message,
        duration: 3000,
      });
    }
  };

  return (
    <MioAuthLayout
      title="登录"
      description="使用用户名或邮箱登录。"
      footer={
        <>
          <Link to="/register">注册账号</Link>
          <Link to="/reset-password">忘记密码</Link>
        </>
      }
    >
      <Form<LoginFormType>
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
          label="密码"
          rules={[{ required: true, message: "请输入密码" }]}
        >
          <Input.Password placeholder="密码" size="large" />
        </Form.Item>
        <Button type="primary" htmlType="submit" size="large" long>
          登录
        </Button>
      </Form>
    </MioAuthLayout>
  );
};
