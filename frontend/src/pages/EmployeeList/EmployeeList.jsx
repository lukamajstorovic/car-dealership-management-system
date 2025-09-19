import React, { useState } from 'react';
import { 
  Typography, 
  Card, 
  Table, 
  Button, 
  Space, 
  Tag, 
  Input,
  Select,
  Row,
  Col,
  message 
} from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined,
  UserOutlined 
} from '@ant-design/icons';
import { useAuth } from '@/hooks/useAuth.js';
import { useGetEmployeesQuery, useDeleteUserMutation } from '@/services/userApi.js';
import { useGetDealershipsListQuery } from '@/services/dealershipApi.js';
import { AddEmployeeModal } from '@/components/Forms/AddEmployeeModal.jsx';
import { EditEmployeeModal } from '@/components/Forms/EditEmployeeModal.jsx';
import { ConfirmDeleteModal } from '@/components/Modals/ConfirmDeleteModal.jsx';
import { Role } from '@/types';

const { Title } = Typography;
const { Search } = Input;
const { Option } = Select;

export const EmployeeList = () => {
  const { hasRole } = useAuth();
  const [searchText, setSearchText] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedDealership, setSelectedDealership] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  
  const { 
    data: employeesData, 
    isLoading, 
    refetch 
  } = useGetEmployeesQuery({
    page,
    size: pageSize,
  });
  
  const { data: dealerships = [] } = useGetDealershipsListQuery();
  const [deleteEmployee, { isLoading: isDeleting }] = useDeleteUserMutation();

  const getRoleColor = (role) => {
    const colors = {
      ADMIN: 'red',
      REGIONAL_MANAGER: 'purple',
      DEALERSHIP_MANAGER: 'blue',
      SALESPERSON: 'green',
      CUSTOMER: 'default',
    };
    return colors[role] || 'default';
  };

  const columns = [
    {
      title: 'ID zaposlenika',
      dataIndex: 'employeeId',
      key: 'employeeId',
      width: 120,
      responsive: ['lg'],
    },
    {
      title: 'Ime',
      key: 'name',
      render: (record) => `${record.firstName} ${record.lastName}`,
      sorter: true,
      width: 160,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      responsive: ['md'],
      ellipsis: true,
    },
    {
      title: 'Uloga',
      dataIndex: 'role',
      key: 'role',
      width: 150,
      render: (role) => (
        <Tag color={getRoleColor(role)}>
          {role.replace('_', ' ')}
        </Tag>
      ),
      filters: [
        { text: 'Administrator', value: 'ADMIN' },
        { text: 'Regionalni upravitelj', value: 'REGIONAL_MANAGER' },
        { text: 'Upravitelj zastupstva', value: 'DEALERSHIP_MANAGER' },
        { text: 'Prodavač', value: 'SALESPERSON' },
      ],
    },
    {
      title: 'Zastupstvo',
      key: 'dealership',
      render: (record) => record.dealership?.name || 'Nije dodijeljeno',
      responsive: ['lg'],
      ellipsis: true,
    },
    {
      title: 'Upravitelj',
      key: 'manager',
      render: (record) => record.manager ? `${record.manager.firstName} ${record.manager.lastName}` : 'Nema upravitelja',
      responsive: ['xl'],
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'isEnabled',
      key: 'status',
      width: 80,
      render: (isEnabled) => (
        <Tag color={isEnabled ? 'green' : 'red'}>
          {isEnabled ? 'Aktivan' : 'Neaktivan'}
        </Tag>
      ),
    },
    {
      title: 'Akcije',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: (record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            disabled={!hasRole(Role.ADMIN) && !hasRole(Role.REGIONAL_MANAGER)}
            size="small"
          />
          {hasRole(Role.ADMIN) && (
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
              size="small"
            />
          )}
        </Space>
      ),
    },
  ];

  const handleEdit = (employee) => {
    setSelectedEmployee(employee);
    setIsEditModalOpen(true);
  };

  const handleDelete = (employee) => {
    setSelectedEmployee(employee);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteEmployee(selectedEmployee.id).unwrap();
      message.success(`Zaposlenik "${selectedEmployee.firstName} ${selectedEmployee.lastName}" uspješno obrisan!`);
      setIsDeleteModalOpen(false);
      setSelectedEmployee(null);
    } catch (error) {
      const errorMessage = error?.data?.message || 'Neuspjeh pri brisanju zaposlenika';
      message.error(errorMessage);
    }
  };

  const handleAddEmployee = () => {
    setIsAddModalOpen(true);
  };

  const handleAddSuccess = () => {
    setIsAddModalOpen(false);
    refetch();
  };

  const handleEditSuccess = () => {
    setIsEditModalOpen(false);
    setSelectedEmployee(null);
    refetch();
  };

  const handleSearch = (value) => {
    setSearchText(value);
    setPage(0);
  };

  const handleTableChange = (pagination) => {
    setPage(pagination.current - 1);
    setPageSize(pagination.pageSize);
  };

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={2}>
            <UserOutlined /> Upravljanje zaposlenicima
          </Title>
        </Col>
        <Col>
          {(hasRole(Role.ADMIN) || hasRole(Role.REGIONAL_MANAGER)) && (
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={handleAddEmployee}
            >
              Dodaj zaposlenika
            </Button>
          )}
        </Col>
      </Row>

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={8}>
            <Search
              placeholder="Pretraži zaposlenike..."
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={handleSearch}
              prefix={<SearchOutlined />}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Filtriraj po ulozi"
              allowClear
              style={{ width: '100%' }}
              value={selectedRole}
              onChange={setSelectedRole}
            >
              <Option value="ADMIN">Administrator</Option>
              <Option value="REGIONAL_MANAGER">Regionalni upravitelj</Option>
              <Option value="DEALERSHIP_MANAGER">Upravitelj zastupstva</Option>
              <Option value="SALESPERSON">Prodavač</Option>
            </Select>
          </Col>
          <Col span={6}>
            <Select
              placeholder="Filtriraj po zastupstvu"
              allowClear
              style={{ width: '100%' }}
              value={selectedDealership}
              onChange={setSelectedDealership}
            >
              {dealerships.map(dealership => (
                <Option key={dealership.id} value={dealership.id}>
                  {dealership.name}
                </Option>
              ))}
            </Select>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={employeesData?.content || []}
          loading={isLoading}
          rowKey="id"
          scroll={{ x: 1200 }}
          pagination={{
            current: page + 1,
            pageSize: pageSize,
            total: employeesData?.totalElements || 0,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} od ${total} zaposlenika`,
            responsive: true,
            showLessItems: true,
          }}
          onChange={handleTableChange}
        />
      </Card>

      <AddEmployeeModal
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onSuccess={handleAddSuccess}
      />
      
      <EditEmployeeModal
        open={isEditModalOpen}
        onCancel={() => {
          setIsEditModalOpen(false);
          setSelectedEmployee(null);
        }}
        onSuccess={handleEditSuccess}
        employee={selectedEmployee}
      />

      <ConfirmDeleteModal
        open={isDeleteModalOpen}
        onCancel={() => {
          setIsDeleteModalOpen(false);
          setSelectedEmployee(null);
        }}
        onConfirm={confirmDelete}
        loading={isDeleting}
        title="Obriši zaposlenika"
        entityName={selectedEmployee ? `${selectedEmployee.firstName} ${selectedEmployee.lastName}` : ''}
        entityType="zaposlenik"
        warningMessage="Ovo će trajno ukloniti pristup i podatke zaposlenika."
      />
    </div>
  );
};