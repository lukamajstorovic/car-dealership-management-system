import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Space, Typography, message, Modal, Form, Select, InputNumber, Input, DatePicker, Tag, Tooltip, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, AimOutlined, UserOutlined, CalendarOutlined } from '@ant-design/icons';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types';
import { mockQuotaApi } from '@/services/mockQuotaApi';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';

dayjs.extend(isBetween);
import '@/styles/responsive.css';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

export const QuotaManagement = () => {
  const { user, hasRole } = useAuth();
  const [quotas, setQuotas] = useState([]);
  const [dealerships, setDealerships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingQuota, setEditingQuota] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const quotasData = await mockQuotaApi.getAllQuotas();
      setQuotas(quotasData);

      // Mock dealerships data
      setDealerships([
        { id: 1, name: 'AutoCroatia Zagreb', address: 'Ilica 142, Zagreb', manager: 'Ana Petrović', employeeCount: 3 },
        { id: 2, name: 'Adria Motors Split', address: 'Poljička cesta 35, Split', manager: 'Mario Blažević', employeeCount: 3 },
        { id: 3, name: 'Premium Auto Rijeka', address: 'Krešimirova 52a, Rijeka', manager: 'Petra Kovač', employeeCount: 2 },
        { id: 4, name: 'Slavonia Cars Osijek', address: 'Europska avenija 24, Osijek', manager: 'Josip Novak', employeeCount: 2 }
      ]);

    } catch (error) {
      console.error('Error fetching data:', error);
      message.error('Greška pri dohvaćanju podataka');
    } finally {
      setLoading(false);
    }
  };

  const showCreateModal = () => {
    setEditingQuota(null);
    form.resetFields();
    setModalVisible(true);
  };

  const showEditModal = (quota) => {
    setEditingQuota(quota);
    form.setFieldsValue({
      dealershipId: quota.dealership.id,
      period: quota.period,
      targetYear: quota.targetYear,
      targetMonth: quota.targetMonth,
      targetQuarter: quota.targetQuarter,
      profitTarget: quota.profitTarget,
      description: quota.description,
      periodDates: [dayjs(quota.periodStart), dayjs(quota.periodEnd)]
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      // Prepare quota data
      const quotaData = {
        dealershipId: values.dealershipId,
        period: values.period,
        targetYear: values.targetYear,
        targetMonth: values.targetMonth,
        targetQuarter: values.targetQuarter,
        profitTarget: values.profitTarget,
        description: values.description,
        periodStart: values.periodDates[0].format('YYYY-MM-DD'),
        periodEnd: values.periodDates[1].format('YYYY-MM-DD'),
        isActive: true
      };

      // Add dealership object for the response
      const dealership = dealerships.find(d => d.id === values.dealershipId);

      quotaData.dealership = dealership;
      quotaData.createdBy = { firstName: user.firstName, lastName: user.lastName };
      quotaData.employeeCount = dealership.employeeCount;
      
      if (editingQuota) {
        await mockQuotaApi.updateQuota(editingQuota.id, quotaData);
        message.success('Kvota je uspješno ažurirana');
      } else {
        await mockQuotaApi.createQuota(quotaData);
        message.success('Kvota je uspješno stvorena');
      }
      
      setModalVisible(false);
      fetchData();
    } catch (error) {
      console.error('Error saving quota:', error);
      message.error('Greška pri spremanju kvote');
    }
  };

  const handleDelete = (quotaId) => {
    Modal.confirm({
      title: 'Potvrda brisanja',
      content: 'Jeste li sigurni da želite obrisati ovu kvotu?',
      okText: 'Da',
      cancelText: 'Ne',
      onOk: async () => {
        try {
          await mockQuotaApi.deleteQuota(quotaId);
          message.success('Kvota je uspješno obrisana');
          fetchData();
        } catch (error) {
          console.error('Error deleting quota:', error);
          message.error('Greška pri brisanju kvote');
        }
      }
    });
  };

  const getPeriodDisplayName = (quota) => {
    if (quota.period === 'MONTHLY') {
      return `${String(quota.targetMonth).padStart(2, '0')}/${quota.targetYear}`;
    } else if (quota.period === 'QUARTERLY') {
      return `Q${quota.targetQuarter} ${quota.targetYear}`;
    }
    return quota.period;
  };

  const getStatusTag = (quota) => {
    const isCurrentPeriod = dayjs().isBetween(quota.periodStart, quota.periodEnd, 'day', '[]');
    const isFuture = dayjs().isBefore(quota.periodStart);
    const isPast = dayjs().isAfter(quota.periodEnd);

    if (!quota.isActive) {
      return <Tag color="default">Neaktivno</Tag>;
    } else if (isCurrentPeriod) {
      return <Tag color="processing">Aktivno</Tag>;
    } else if (isFuture) {
      return <Tag color="cyan">Buduće</Tag>;
    } else if (isPast) {
      return <Tag color="success">Završeno</Tag>;
    }
    return <Tag color="default">Nepoznato</Tag>;
  };

  const canManageQuotas = () => {
    return hasRole(Role.ADMIN) || hasRole(Role.REGIONAL_MANAGER) || hasRole(Role.DEALERSHIP_MANAGER);
  };

  const columns = [
    {
      title: 'Poslovnica',
      key: 'dealership',
      render: (_, record) => (
        <Space>
          <UserOutlined />
          <div>
            <Text strong>{record.dealership.name}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.dealership.manager} • {record.employeeCount} zaposlenika
            </Text>
          </div>
        </Space>
      )
    },
    {
      title: 'Period',
      key: 'period',
      render: (_, record) => (
        <Space direction="vertical" size="small">
          <Tag color="blue">{getPeriodDisplayName(record)}</Tag>
          <Text type="secondary" style={{ fontSize: 11 }}>
            <CalendarOutlined /> {dayjs(record.periodStart).format('DD.MM')} - {dayjs(record.periodEnd).format('DD.MM.YYYY')}
          </Text>
        </Space>
      )
    },
    {
      title: 'Ciljevi',
      key: 'targets',
      render: (_, record) => (
        <Text style={{ fontSize: 14, color: '#52c41a', fontWeight: 'bold' }}>
          💰 €{record.profitTarget?.toLocaleString()} po zaposleniku
        </Text>
      )
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => getStatusTag(record)
    },
    {
      title: 'Kreirao',
      dataIndex: 'createdBy',
      key: 'createdBy',
      render: (createdBy) => (
        <Text type="secondary" style={{ fontSize: 12 }}>
          {createdBy?.firstName} {createdBy?.lastName}
        </Text>
      )
    },
    {
      title: 'Akcije',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Tooltip title="Prikaži performanse">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => {/* Navigate to performance view */}}
            />
          </Tooltip>
          {canManageQuotas() && (
            <>
              <Tooltip title="Uredi kvotu">
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => showEditModal(record)}
                />
              </Tooltip>
              <Tooltip title="Obriši kvotu">
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(record.id)}
                />
              </Tooltip>
            </>
          )}
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: window.innerWidth < 768 ? '16px' : '24px' }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <Title level={2} style={{ margin: 0, fontSize: window.innerWidth < 768 ? '20px' : '32px' }}>
              Upravljanje kvotama
            </Title>
            <Text type="secondary">Postavljanje profit ciljeva po poslovnicama</Text>
          </div>
          {canManageQuotas() && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={showCreateModal}
              size={window.innerWidth < 768 ? 'small' : 'middle'}
            >
              {window.innerWidth < 576 ? 'Nova kvota' : 'Stvori novu kvotu'}
            </Button>
          )}
        </div>
      </div>

      <Card>
        <Table
          dataSource={quotas}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: window.innerWidth < 768 ? 5 : 10,
            showSizeChanger: true,
            showQuickJumper: window.innerWidth >= 768,
            showTotal: (total, range) => `${range[0]}-${range[1]} od ${total} kvota`
          }}
          scroll={{ x: 800 }}
          size={window.innerWidth < 768 ? "small" : "middle"}
        />
      </Card>

      <Modal
        title={editingQuota ? 'Uredi kvotu' : 'Stvori novu kvotu'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText={editingQuota ? 'Ažuriraj' : 'Stvori'}
        cancelText="Odustani"
        width={window.innerWidth < 768 ? '90%' : 600}
      >
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
        >
          <Row gutter={16}>
            <Col xs={24}>
              <Form.Item
                name="dealershipId"
                label="Poslovnica"
                rules={[{ required: true, message: 'Molimo odaberite poslovnicu' }]}
              >
                <Select placeholder="Odaberite poslovnicu">
                  {dealerships.map(dealership => (
                    <Option key={dealership.id} value={dealership.id}>
                      {dealership.name} - {dealership.manager} ({dealership.employeeCount} zaposlenika)
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="period"
                label="Tip perioda"
                rules={[{ required: true, message: 'Molimo odaberite tip perioda' }]}
              >
                <Select placeholder="Odaberite period">
                  <Option value="MONTHLY">Mjesečno</Option>
                  <Option value="QUARTERLY">Kvartalno</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="targetYear"
                label="Godina"
                rules={[{ required: true, message: 'Molimo unesite godinu' }]}
              >
                <InputNumber
                  min={2024}
                  max={2030}
                  style={{ width: '100%' }}
                  placeholder="2025"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="targetMonth"
                label="Mjesec (za mjesečne kvote)"
              >
                <Select placeholder="Odaberite mjesec">
                  {Array.from({ length: 12 }, (_, i) => (
                    <Option key={i + 1} value={i + 1}>
                      {new Date(2025, i).toLocaleDateString('hr-HR', { month: 'long' })}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="targetQuarter"
                label="Kvartal (za kvartalne kvote)"
              >
                <Select placeholder="Odaberite kvartal">
                  <Option value={1}>Q1 (Jan-Mar)</Option>
                  <Option value={2}>Q2 (Apr-Jun)</Option>
                  <Option value={3}>Q3 (Jul-Sep)</Option>
                  <Option value={4}>Q4 (Oct-Dec)</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Title level={5}>Cilj profita po zaposleniku</Title>
          <Row gutter={16}>
            <Col xs={24}>
              <Form.Item
                name="profitTarget"
                label="Profit cilj (€) - isti za sve zaposlenike"
                rules={[{ required: true, message: 'Molimo unesite profit cilj' }]}
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  placeholder="2000"
                  formatter={value => `€ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={value => value.replace(/€\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="Opis kvote"
          >
            <TextArea
              rows={3}
              placeholder="Dodatne napomene ili opis kvote..."
            />
          </Form.Item>

          <Form.Item
            name="periodDates"
            label="Period kvote"
            rules={[{ required: true, message: 'Molimo odaberite period' }]}
          >
            <RangePicker
              style={{ width: '100%' }}
              format="DD.MM.YYYY"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};