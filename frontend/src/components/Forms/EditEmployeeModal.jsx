import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, Select, DatePicker, InputNumber, message, Row, Col, Divider } from 'antd';
import { useUpdateUserMutation } from '@/services/userApi.js';
import { useGetDealershipsListQuery } from '@/services/dealershipApi.js';
import { useGetEmployeesQuery } from '@/services/userApi.js';
import { Role } from '@/types';
import dayjs from 'dayjs';

const { Option } = Select;

export const EditEmployeeModal = ({ open, onCancel, onSuccess, employee }) => {
  const [form] = Form.useForm();
  const [updateEmployee, { isLoading }] = useUpdateUserMutation();
  const { data: dealerships = [] } = useGetDealershipsListQuery();
  const [selectedDealership, setSelectedDealership] = useState(null);
  
  // Get potential managers
  const { data: allEmployees = [] } = useGetEmployeesQuery({ size: 1000 });

  // Pre-populate form when employee data is available
  useEffect(() => {
    if (employee && open) {
      const dealershipId = employee.dealership?.id;
      setSelectedDealership(dealershipId);
      
      form.setFieldsValue({
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        role: employee.role,
        dealershipId: dealershipId,
        managerId: employee.manager?.id,
        hireDate: employee.hireDate ? dayjs(employee.hireDate) : null,
        salary: employee.salary,
        employeeId: employee.employeeId,
      });
    }
  }, [employee, open, form]);

  const handleSubmit = async (values) => {
    try {
      const employeeData = {
        email: values.email,
        firstName: values.firstName,
        lastName: values.lastName,
        role: values.role,
        isEnabled: employee.isEnabled, // Preserve current status
      };
      
      await updateEmployee({ id: employee.id, data: employeeData }).unwrap();
      message.success('Employee updated successfully!');
      form.resetFields();
      setSelectedDealership(null);
      onSuccess?.();
    } catch (error) {
      const errorMessage = error?.data?.message || 'Failed to update employee';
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
    emp.id !== employee?.id && // Don't include the employee being edited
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
      title={`Edit Employee: ${employee?.firstName || ''} ${employee?.lastName || ''}`}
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
        <Divider orientation="left">Personal Information</Divider>
        
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="First Name"
              name="firstName"
              rules={[
                { required: true, message: 'Please enter first name!' },
                { min: 2, message: 'First name must be at least 2 characters!' },
                { max: 50, message: 'First name must not exceed 50 characters!' },
              ]}
            >
              <Input placeholder="Enter first name" />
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
              <Input placeholder="Enter employee ID (optional)" disabled />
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
                disabled // For now, disable dealership changes in edit mode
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
                disabled // For now, disable manager changes in edit mode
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
                disabled // For now, disable hire date changes in edit mode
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
                disabled // For now, disable salary changes in edit mode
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
              Update Employee
            </Button>
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
};