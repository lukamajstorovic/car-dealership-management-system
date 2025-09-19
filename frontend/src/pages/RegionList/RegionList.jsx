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
  message 
} from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined,
  EnvironmentOutlined,
  EyeOutlined 
} from '@ant-design/icons';
import { useAuth } from '@/hooks/useAuth.js';
import { useGetRegionsQuery, useDeleteRegionMutation } from '@/services/regionApi.js';
import { AddRegionModal } from '@/components/Forms/AddRegionModal.jsx';
import { EditRegionModal } from '@/components/Forms/EditRegionModal.jsx';
import { ConfirmDeleteModal } from '@/components/Modals/ConfirmDeleteModal.jsx';
import { Role } from '@/types';

const { Title } = Typography;
const { Search } = Input;

export const RegionList = () => {
  const { hasRole } = useAuth();
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState(null);
  
  const { 
    data: regionsData, 
    isLoading, 
    refetch 
  } = useGetRegionsQuery({
    page,
    size: pageSize,
    search: searchText || undefined,
  });
  
  const [deleteRegion, { isLoading: isDeleting }] = useDeleteRegionMutation();

  const columns = [
    {
      title: 'Naziv',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      width: 150,
    },
    {
      title: 'Opis',
      dataIndex: 'description',
      key: 'description',
      responsive: ['md'],
      ellipsis: true,
    },
    {
      title: 'Zastupstva',
      key: 'dealershipCount',
      render: (record) => record.dealerships?.length || 0,
      width: 100,
      responsive: ['sm'],
    },
    {
      title: 'Stvoreno',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => date ? new Date(date).toLocaleDateString() : 'N/D',
      responsive: ['lg'],
      width: 120,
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
          {hasRole(Role.ADMIN) && (
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              size="small"
            />
          )}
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

  const handleView = (region) => {
    message.info(`Prikaz regije: ${region.name}`);
  };

  const handleEdit = (region) => {
    setSelectedRegion(region);
    setIsEditModalOpen(true);
  };

  const handleDelete = (region) => {
    setSelectedRegion(region);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteRegion(selectedRegion.id).unwrap();
      message.success(`Regija "${selectedRegion.name}" uspješno obrisana!`);
      setIsDeleteModalOpen(false);
      setSelectedRegion(null);
    } catch (error) {
      const errorMessage = error?.data?.message || 'Neuspjeh pri brisanju regije';
      message.error(errorMessage);
    }
  };

  const handleAddRegion = () => {
    setIsAddModalOpen(true);
  };

  const handleAddSuccess = () => {
    setIsAddModalOpen(false);
    refetch();
  };

  const handleEditSuccess = () => {
    setIsEditModalOpen(false);
    setSelectedRegion(null);
    refetch();
  };

  const handleSearch = (value) => {
    setSearchText(value);
    setPage(0); // Reset to first page when searching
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
            <EnvironmentOutlined /> Upravljanje regijama
          </Title>
        </Col>
        <Col>
          {hasRole(Role.ADMIN) && (
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={handleAddRegion}
            >
              Dodaj regiju
            </Button>
          )}
        </Col>
      </Row>

      <Card>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={12}>
            <Search
              placeholder="Pretraži regije..."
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
          dataSource={regionsData?.content || []}
          loading={isLoading}
          rowKey="id"
          scroll={{ x: 600 }}
          pagination={{
            current: page + 1,
            pageSize: pageSize,
            total: regionsData?.totalElements || 0,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} od ${total} regija`,
            responsive: true,
            showLessItems: true,
          }}
          onChange={handleTableChange}
        />
      </Card>

      <AddRegionModal
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onSuccess={handleAddSuccess}
      />
      
      <EditRegionModal
        open={isEditModalOpen}
        onCancel={() => {
          setIsEditModalOpen(false);
          setSelectedRegion(null);
        }}
        onSuccess={handleEditSuccess}
        region={selectedRegion}
      />

      <ConfirmDeleteModal
        open={isDeleteModalOpen}
        onCancel={() => {
          setIsDeleteModalOpen(false);
          setSelectedRegion(null);
        }}
        onConfirm={confirmDelete}
        loading={isDeleting}
        title="Obriši regiju"
        entityName={selectedRegion?.name}
        entityType="regija"
        warningMessage="Brisanje ove regije može utjecati na povezana zastupstva."
        impactDetails={
          selectedRegion?.dealerships?.length > 0 
            ? [`${selectedRegion.dealerships.length} zastupstava u ovoj regiji`]
            : []
        }
      />
    </div>
  );
};