import { Button, Form, Input, Message } from "@arco-design/web-react";
import type { FormProps } from "@arco-design/web-react";
import { Navigate, Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  loginThunk,
  selectIsAuthenticated,
  syncAuthThunk,
} from "../../store/slices/authSlice";
import {
  LoginCardSection,
  LoginFooterDiv,
  LoginHeroSection,
  LoginPageDiv,
  LoginPanelSection,
  LoginWrapDiv,
} from "./style";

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
          ? "\u8d26\u53f7\u6216\u5bc6\u7801\u9519\u8bef"
          : getRejectedMessage(error) ?? "\u767b\u5f55\u5931\u8d25";

      Message.error({
        content: message,
        duration: 3000,
      });
    }
  };

  return (
    <LoginPageDiv>
      <LoginWrapDiv>
        <LoginHeroSection>
          <h1>Sign in to LowCode</h1>
          <p>Sign in with your username or email address.</p>
        </LoginHeroSection>

        <LoginCardSection>
          <LoginPanelSection>
            <Form<LoginFormType>
              layout="vertical"
              onSubmit={handleSubmit}
              autoComplete="off"
            >
              <Form.Item
                field="account"
                label="Username or email address"
                rules={[
                  {
                    required: true,
                    message:
                      "\u8bf7\u8f93\u5165\u7528\u6237\u540d\u6216\u90ae\u7bb1",
                  },
                ]}
              >
                <Input placeholder="Username or email address" size="large" />
              </Form.Item>
              <Form.Item
                field="password"
                label="Password"
                rules={[
                  {
                    required: true,
                    message: "\u8bf7\u8f93\u5165\u5bc6\u7801",
                  },
                ]}
              >
                <Input.Password placeholder="Password" size="large" />
              </Form.Item>
              <Button type="primary" htmlType="submit" size="large" long>
                Sign in
              </Button>
            </Form>

            <LoginFooterDiv>
              <Link to="/register">Create an account</Link>
              <Link to="/reset-password">Forgot password</Link>
            </LoginFooterDiv>
          </LoginPanelSection>
        </LoginCardSection>
      </LoginWrapDiv>
    </LoginPageDiv>
  );
};
