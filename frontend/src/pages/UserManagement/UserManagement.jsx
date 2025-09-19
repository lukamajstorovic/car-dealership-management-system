import React, { useState } from 'react';
import {
  Table,
  Button,
  Space,
  Card,
  Row,
  Col,
  Tag,
  message,
  Popconfirm,
  Modal,
  Form,
  Input,
  Select,
  Switch,
} from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import {
  useGetUsersQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useToggleUserStatusMutation,
} from '@/services/userApi';
import { LoadingSpinner } from '@/components';
import { Role } from '@/types';

const getRoleColor = (role) => {
  switch (role) {
    case Role.ADMIN:
      return 'red';
    case Role.SALESPERSON:
      return 'blue';
    case Role.CUSTOMER:
      return 'green';
    default:
      return 'default';
  }
};

export const UserManagement = () => {
  const [editingUser, setEditingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const { data: users, isLoading } = useGetUsersQuery({});
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [toggleStatus] = useToggleUserStatusMutation();

  const handleEdit = (user) => {
    setEditingUser(user);
    form.setFieldsValue({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isEnabled: user.isEnabled,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id, username) => {
    try {
      await deleteUser(id).unwrap();
      message.success(`Korisnik ${username} uspješno obrisan`);
    } catch {
      message.error('Neuspjeh pri brisanju korisnika');
    }
  };

  const handleToggleStatus = async (id, username) => {
    try {
      await toggleStatus(id).unwrap();
      message.success(`Status korisnika ${username} ažuriran`);
    } catch {
      message.error('Neuspjeh pri ažuriranju statusa korisnika');
    }
  };

  const handleUpdate = async (values) => {
    if (!editingUser) return;

    try {
      await updateUser({
        id: editingUser.id,
        data: values,
      }).unwrap();
      message.success('Korisnik uspješno ažuriran');
      setIsModalOpen(false);
      setEditingUser(null);
      form.resetFields();
    } catch (error) {
      const errorMessage = error?.data?.message || 'Neuspjeh pri ažuriranju korisnika';
      message.error(errorMessage);
    }
  };

  const columns = [
    {
      title: 'Avatar',
      key: 'avatar',
      render: () => <UserOutlined style={{ fontSize: '24px' }} />,
    },
    {
      title: 'Korisničko ime',
      dataIndex: 'username',
      key: 'username',
      sorter: (a, b) => a.username.localeCompare(b.username),
    },
    {
      title: 'Puno ime',
      dataIndex: 'fullName',
      key: 'fullName',
      sorter: (a, b) => a.fullName.localeCompare(b.fullName),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Uloga',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={getRoleColor(role)}>{role}</Tag>
      ),
      filters: [
        { text: 'Administrator', value: Role.ADMIN },
        { text: 'Prodavač', value: Role.SALESPERSON },
        { text: 'Kupac', value: Role.CUSTOMER },
      ],
      onFilter: (value, record) => record.role === value,
    },
    {
      title: 'Status',
      dataIndex: 'isEnabled',
      key: 'status',
      render: (isEnabled, record) => (
        <Space>
          <Tag color={isEnabled ? 'green' : 'red'}>
            {isEnabled ? 'Aktivan' : 'Neaktivan'}
          </Tag>
          <Button
            size="small"
            onClick={() => handleToggleStatus(record.id, record.username)}
          >
            {isEnabled ? 'Onemogući' : 'Omogući'}
          </Button>
        </Space>
      ),
    },
    {
      title: 'Akcije',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEdit(record)}
          >
            Uredi
          </Button>
          <Popconfirm
            title={`Jeste li sigurni da želite obrisati korisnika "${record.username}"?`}
            onConfirm={() => handleDelete(record.id, record.username)}
            okText="Da"
            cancelText="Ne"
          >
            <Button
              danger
              icon={<DeleteOutlined />}
              size="small"
            >
              Obriši
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <h1>Upravljanje korisnicima</h1>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              // TODO: Implement add user functionality
              message.info('Funkcionalnost dodavanja korisnika uskoro dolazi!');
            }}
          >
            Dodaj korisnika
          </Button>
        </Col>
      </Row>

      <Card>
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} od ${total} korisnika`,
          }}
        />
      </Card>

      <Modal
        title="Uredi korisnika"
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingUser(null);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        confirmLoading={isUpdating}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleUpdate}
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Email je obavezan' },
              { type: 'email', message: 'Molimo unesite valjanu email adresu' }
            ]}
          >
            <Input />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="firstName"
                label="Ime"
                rules={[{ required: true, message: 'Ime je obavezno' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="lastName"
                label="Prezime"
                rules={[{ required: true, message: 'Prezime je obavezno' }]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="role"
            label="Uloga"
            rules={[{ required: true, message: 'Uloga je obavezna' }]}
          >
            <Select>
              <Select.Option value={Role.CUSTOMER}>Kupac</Select.Option>
              <Select.Option value={Role.SALESPERSON}>Prodavač</Select.Option>
              <Select.Option value={Role.ADMIN}>Administrator</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="isEnabled"
            label="Status"
            valuePropName="checked"
          >
            <Switch checkedChildren="Aktivan" unCheckedChildren="Neaktivan" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};