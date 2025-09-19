import React from 'react';
import { Form, Input, Button, Card, Typography, Divider } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useAuth } from '@/hooks/useAuth';

const { Title, Text } = Typography;

export const LoginForm = ({ onSwitchToRegister }) => {
  const { login, isLoading } = useAuth();
  const [form] = Form.useForm();

  const handleSubmit = async (values) => {
    try {
      await login(values);
    } catch {
      // Error is handled in the useAuth hook
    }
  };

  return (
    <Card style={{ maxWidth: 400, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <Title level={2}>Dobrodošli natrag</Title>
        <Text type="secondary">Prijavite se u svoj račun</Text>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
      >
        <Form.Item
          name="username"
          rules={[{ required: true, message: 'Molimo unesite korisničko ime' }]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="Korisničko ime"
            size="large"
          />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[{ required: true, message: 'Molimo unesite lozinku' }]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Lozinka"
            size="large"
          />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={isLoading}
            block
          >
            Prijava
          </Button>
        </Form.Item>
      </Form>

      <Divider />

      <div style={{ textAlign: 'center' }}>
        <Text type="secondary">Nemate račun? </Text>
        <Button type="link" onClick={onSwitchToRegister}>
          Registracija
        </Button>
      </div>

      <Divider />

      <div style={{ textAlign: 'center' }}>
        <Text type="secondary" style={{ fontSize: '12px' }}>
          Zadani admin: admin / admin123
        </Text>
      </div>
    </Card>
  );
};