import React, { useState } from 'react';
import { Modal, Form, Input, Button, Select, DatePicker, InputNumber, message, Row, Col, Divider } from 'antd';
import { useCreateEmployeeMutation } from '@/services/userApi.js';
import { useGetDealershipsListQuery } from '@/services/dealershipApi.js';
import { useGetEmployeesQuery } from '@/services/userApi.js';
import { Role } from '@/types';
import dayjs from 'dayjs';

const { Option } = Select;

export const AddEmployeeModal = ({ open, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [createEmployee, { isLoading }] = useCreateEmployeeMutation();
  const { data: dealerships = [] } = useGetDealershipsListQuery();
  const [selectedDealership, setSelectedDealership] = useState(null);
  
  // Get potential managers (employees in the same dealership with manager roles)
  const { data: allEmployees = [] } = useGetEmployeesQuery({ size: 1000 });

  const handleSubmit = async (values) => {
    try {
      const employeeData = {
        username: values.username,
        email: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
        role: values.role,
        dealership: values.dealershipId ? { id: values.dealershipId } : null,
        manager: values.managerId ? { id: values.managerId } : null,
        hireDate: values.hireDate ? values.hireDate.toISOString() : null,
        salary: values.salary,
        employeeId: values.employeeId,
        isEnabled: true,
      };
      
      await createEmployee(employeeData).unwrap();
      message.success('Zaposlenik uspješno stvoren!');
      form.resetFields();
      setSelectedDealership(null);
      onSuccess?.();
    } catch (error) {
      const errorMessage = error?.data?.message || 'Neuspjeh pri stvaranju zaposlenika';
      message.error(errorMessage);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setSelectedDealership(null);
    onCancel?.();
  };

  const handleDealershipChange = (dealershipId) => {
    setSelectedDealership(dealershipId);
    // Clear manager selection when dealership changes
    form.setFieldsValue({ managerId: undefined });
  };

  // Filter managers based on selected dealership and role
  const availableManagers = allEmployees?.content?.filter(emp => 
    emp.dealership?.id === selectedDealership &&
    (emp.role === Role.DEALERSHIP_MANAGER || emp.role === Role.REGIONAL_MANAGER)
  ) || [];

  const employeeRoles = [
    { value: Role.SALESPERSON, label: 'Salesperson' },
    { value: Role.DEALERSHIP_MANAGER, label: 'Dealership Manager' },
    { value: Role.REGIONAL_MANAGER, label: 'Regional Manager' },
  ];

  return (
    <Modal
      title="Dodaj novog zaposlenika"
      open={open}
      onCancel={handleCancel}
      footer={null}
      destroyOnClose
      width={800}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
      >
        <Divider orientation="left">Osobni podaci</Divider>
        
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Ime"
              name="firstName"
              rules={[
                { required: true, message: 'Molimo unesite ime!' },
                { min: 2, message: 'Ime mora imati najmanje 2 znaka!' },
                { max: 50, message: 'Ime ne smije prelaziti 50 znakova!' },
              ]}
            >
              <Input placeholder="Unesite ime" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Last Name"
              name="lastName"
              rules={[
                { required: true, message: 'Please enter last name!' },
                { min: 2, message: 'Last name must be at least 2 characters!' },
                { max: 50, message: 'Last name must not exceed 50 characters!' },
              ]}
            >
              <Input placeholder="Enter last name" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Username"
              name="username"
              rules={[
                { required: true, message: 'Please enter username!' },
                { min: 3, message: 'Username must be at least 3 characters!' },
                { max: 50, message: 'Username must not exceed 50 characters!' },
              ]}
            >
              <Input placeholder="Enter username" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Please enter email!' },
                { type: 'email', message: 'Please enter a valid email address!' },
              ]}
            >
              <Input placeholder="Enter email address" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Password"
          name="password"
          rules={[
            { required: true, message: 'Please enter password!' },
            { min: 8, message: 'Password must be at least 8 characters!' },
          ]}
        >
          <Input.Password placeholder="Enter password" />
        </Form.Item>

        <Divider orientation="left">Employment Information</Divider>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Employee ID"
              name="employeeId"
              rules={[
                { max: 20, message: 'Employee ID must not exceed 20 characters!' },
              ]}
            >
              <Input placeholder="Enter employee ID (optional)" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Role"
              name="role"
              rules={[
                { required: true, message: 'Please select a role!' },
              ]}
            >
              <Select placeholder="Select role">
                {employeeRoles.map(role => (
                  <Option key={role.value} value={role.value}>
                    {role.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Dealership"
              name="dealershipId"
            >
              <Select 
                placeholder="Select dealership (optional)"
                allowClear
                showSearch
                onChange={handleDealershipChange}
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
              >
                {dealerships.map(dealership => (
                  <Option key={dealership.id} value={dealership.id}>
                    {dealership.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Manager"
              name="managerId"
            >
              <Select 
                placeholder="Select manager (optional)"
                allowClear
                disabled={!selectedDealership || availableManagers.length === 0}
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
              >
                {availableManagers.map(manager => (
                  <Option key={manager.id} value={manager.id}>
                    {`${manager.firstName} ${manager.lastName} (${manager.role.replace('_', ' ')})`}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Hire Date"
              name="hireDate"
            >
              <DatePicker 
                style={{ width: '100%' }}
                placeholder="Select hire date"
                disabledDate={(current) => current && current > dayjs().endOf('day')}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Salary"
              name="salary"
              rules={[
                { type: 'number', min: 0, message: 'Salary must be a positive number!' },
              ]}
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="Enter salary"
                formatter={value => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={value => value.replace(/\$\s?|(,*)/g, '')}
                precision={2}
                min={0}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item style={{ marginTop: 24, marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={handleCancel} disabled={isLoading}>
              Cancel
            </Button>
            <Button 
              type="primary" 
              htmlType="submit"
              loading={isLoading}
            >
              Create Employee
            </Button>
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
};