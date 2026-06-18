import { Button, Form, Input, Message } from "@arco-design/web-react";
import type { FormProps } from "@arco-design/web-react";
import { Link, useNavigate } from "react-router-dom";
import { resetPasswordApi } from "../../shared/api/auth";
import {
  ResetPasswordCardSection,
  ResetPasswordFooterDiv,
  ResetPasswordHeroSection,
  ResetPasswordPageDiv,
  ResetPasswordPanelSection,
  ResetPasswordWrapDiv,
} from "./style";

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
        content:
          "\u4e24\u6b21\u8f93\u5165\u7684\u5bc6\u7801\u4e0d\u4e00\u81f4",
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
        content:
          "\u5bc6\u7801\u5df2\u91cd\u7f6e\uff0c\u8bf7\u91cd\u65b0\u767b\u5f55",
        duration: 3000,
      });
      navigate("/login", { replace: true });
    } catch (error) {
      Message.error({
        content:
          error instanceof Error
            ? error.message
            : "\u91cd\u7f6e\u5931\u8d25",
        duration: 3000,
      });
    }
  };

  return (
    <ResetPasswordPageDiv>
      <ResetPasswordWrapDiv>
        <ResetPasswordHeroSection>
          <h1>Reset your password</h1>
          <p>Use your username or email to set a new password.</p>
        </ResetPasswordHeroSection>

        <ResetPasswordCardSection>
          <ResetPasswordPanelSection>
            <Form<ResetPasswordFormType>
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
                label="New password"
                rules={[
                  {
                    required: true,
                    message: "\u8bf7\u8f93\u5165\u65b0\u5bc6\u7801",
                  },
                ]}
              >
                <Input.Password placeholder="New password" size="large" />
              </Form.Item>
              <Form.Item
                field="confirmPassword"
                label="Confirm password"
                rules={[
                  {
                    required: true,
                    message:
                      "\u8bf7\u518d\u6b21\u8f93\u5165\u65b0\u5bc6\u7801",
                  },
                ]}
              >
                <Input.Password placeholder="Confirm password" size="large" />
              </Form.Item>
              <Button type="primary" htmlType="submit" size="large" long>
                Reset password
              </Button>
            </Form>

            <ResetPasswordFooterDiv>
              <Link to="/login">Back to sign in</Link>
              <Link to="/register">Create an account</Link>
            </ResetPasswordFooterDiv>
          </ResetPasswordPanelSection>
        </ResetPasswordCardSection>
      </ResetPasswordWrapDiv>
    </ResetPasswordPageDiv>
  );
};
