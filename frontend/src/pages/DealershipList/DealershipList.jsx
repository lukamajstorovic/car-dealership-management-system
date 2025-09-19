import React, { useState } from 'react';
import { 
  Typography, 
  Card, 
  Table, 
  Button, 
  Space, 
  Input,
  Row,
  Col,
  message,
  Descriptions 
} from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined,
  BankOutlined,
  EyeOutlined 
} from '@ant-design/icons';
import { useAuth } from '@/hooks/useAuth.js';
import { useGetDealershipsQuery, useDeleteDealershipMutation } from '@/services/dealershipApi.js';
import { AddDealershipModal } from '@/components/Forms/AddDealershipModal.jsx';
import { EditDealershipModal } from '@/components/Forms/EditDealershipModal.jsx';
import { ConfirmDeleteModal } from '@/components/Modals/ConfirmDeleteModal.jsx';
import { Role } from '@/types';

const { Title } = Typography;
const { Search } = Input;

export const DealershipList = () => {
  const { hasRole } = useAuth();
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedDealership, setSelectedDealership] = useState(null);
  
  const { 
    data: dealershipsData, 
    isLoading, 
    refetch 
  } = useGetDealershipsQuery({
    page,
    size: pageSize,
    search: searchText || undefined,
  });
  
  const [deleteDealership, { isLoading: isDeleting }] = useDeleteDealershipMutation();

  const columns = [
    {
      title: 'Naziv',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      width: 160,
    },
    {
      title: 'Adresa',
      dataIndex: 'address',
      key: 'address',
      responsive: ['md'],
      ellipsis: true,
    },
    {
      title: 'Telefon',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      responsive: ['lg'],
      width: 120,
    },
    {
      title: 'Regija',
      key: 'region',
      render: (record) => record.region?.name || 'Nema regije',
      width: 120,
    },
    {
      title: 'Email upravitelja',
      dataIndex: 'managerEmail',
      key: 'managerEmail',
      responsive: ['xl'],
      ellipsis: true,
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
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
            size="small"
          />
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

  const handleView = (dealership) => {
    message.info(`Prikaz poslovnice: ${dealership.name}`);
  };

  const handleEdit = (dealership) => {
    setSelectedDealership(dealership);
    setIsEditModalOpen(true);
  };

  const handleDelete = (dealership) => {
    setSelectedDealership(dealership);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteDealership(selectedDealership.id).unwrap();
      message.success(`Poslovnica "${selectedDealership.name}" uspješno obrisana!`);
      setIsDeleteModalOpen(false);
      setSelectedDealership(null);
    } catch (error) {
      const errorMessage = error?.data?.message || 'Neuspjeh pri brisanju poslovnice';
      message.error(errorMessage);
    }
  };

  const handleAddDealership = () => {
    setIsAddModalOpen(true);
  };

  const handleAddSuccess = () => {
    setIsAddModalOpen(false);
    refetch();
  };

  const handleEditSuccess = () => {
    setIsEditModalOpen(false);
    setSelectedDealership(null);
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
            <BankOutlined /> Upravljanje poslovnicama
          </Title>
        </Col>
        <Col>
          {(hasRole(Role.ADMIN) || hasRole(Role.REGIONAL_MANAGER)) && (
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={handleAddDealership}
            >
              Dodaj poslovnicu
            </Button>
          )}
        </Col>
      </Row>

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={12}>
            <Search
              placeholder="Pretraži poslovnice..."
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={handleSearch}
              prefix={<SearchOutlined />}
            />
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={dealershipsData?.content || []}
          loading={isLoading}
          rowKey="id"
          scroll={{ x: 800 }}
          pagination={{
            current: page + 1,
            pageSize: pageSize,
            total: dealershipsData?.totalElements || 0,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} od ${total} zastupstava`,
            responsive: true,
            showLessItems: true,
          }}
          onChange={handleTableChange}
        />
      </Card>

      <AddDealershipModal
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onSuccess={handleAddSuccess}
      />
      
      <EditDealershipModal
        open={isEditModalOpen}
        onCancel={() => {
          setIsEditModalOpen(false);
          setSelectedDealership(null);
        }}
        onSuccess={handleEditSuccess}
        dealership={selectedDealership}
      />

      <ConfirmDeleteModal
        open={isDeleteModalOpen}
        onCancel={() => {
          setIsDeleteModalOpen(false);
          setSelectedDealership(null);
        }}
        onConfirm={confirmDelete}
        loading={isDeleting}
        title="Obriši poslovnicu"
        entityName={selectedDealership?.name}
        entityType="poslovnicu"
        warningMessage="Brisanje ove poslovnice može utjecati na povezane zaposlenike i podatke."
      />
    </div>
  );
};