import React from 'react';
import { Form, Input, Button, Card, Typography, Select, Space, Divider } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useRegisterMutation } from '@/services/authApi';
import { useAppDispatch } from '@/hooks/redux';
import { setCredentials } from '@/store/authSlice';
import { message } from 'antd';
import { Role } from '@/types';

const { Title, Text } = Typography;

export const RegisterForm = ({ onSwitchToLogin }) => {
  const [register, { isLoading }] = useRegisterMutation();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();

  const handleSubmit = async (values) => {
    try {
      const result = await register(values).unwrap();
      dispatch(setCredentials(result));
      message.success('Registracija uspješna!');
    } catch (error) {
      const errorMessage = error?.data?.message || 'Registracija neuspješna';
      message.error(errorMessage);
    }
  };

  return (
    <Card style={{ maxWidth: 400, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <Title level={2}>Stvori račun</Title>
        <Text type="secondary">Pridružite se našem sustavu autosalona</Text>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
      >
        <Space.Compact style={{ width: '100%' }}>
          <Form.Item
            name="firstName"
            rules={[{ required: true, message: 'Ime je obavezno' }]}
            style={{ width: '50%', marginBottom: 16 }}
          >
            <Input placeholder="Ime" />
          </Form.Item>
          <Form.Item
            name="lastName"
            rules={[{ required: true, message: 'Prezime je obavezno' }]}
            style={{ width: '50%', marginBottom: 16 }}
          >
            <Input placeholder="Prezime" />
          </Form.Item>
        </Space.Compact>

        <Form.Item
          name="username"
          rules={[
            { required: true, message: 'Korisničko ime je obavezno' },
            { min: 3, message: 'Korisničko ime mora imati najmanje 3 znaka' }
          ]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="Korisničko ime"
          />
        </Form.Item>

        <Form.Item
          name="email"
          rules={[
            { required: true, message: 'Email je obavezan' },
            { type: 'email', message: 'Molimo unesite valjanu email adresu' }
          ]}
        >
          <Input
            prefix={<MailOutlined />}
            placeholder="Email"
          />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[
            { required: true, message: 'Lozinka je obavezna' },
            { min: 8, message: 'Lozinka mora imati najmanje 8 znakova' }
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Lozinka"
          />
        </Form.Item>

        <Form.Item
          name="role"
          rules={[{ required: true, message: 'Molimo odaberite ulogu' }]}
        >
          <Select placeholder="Odaberite svoju ulogu" size="large">
            <Select.Option value={Role.CUSTOMER}>Kupac</Select.Option>
            <Select.Option value={Role.SALESPERSON}>Prodavač</Select.Option>
            <Select.Option value={Role.ADMIN}>Administrator</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={isLoading}
            block
          >
            Stvori račun
          </Button>
        </Form.Item>
      </Form>

      <Divider />

      <div style={{ textAlign: 'center' }}>
        <Text type="secondary">Već imate račun? </Text>
        <Button type="link" onClick={onSwitchToLogin}>
          Prijava
        </Button>
      </div>
    </Card>
  );
};