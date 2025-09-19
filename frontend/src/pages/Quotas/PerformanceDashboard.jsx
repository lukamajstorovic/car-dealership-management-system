import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Progress, Typography, Space, Tag, Table, Statistic, Select, Button, Tooltip } from 'antd';
import { TrophyOutlined, AimOutlined, CarOutlined, DollarOutlined, TeamOutlined, CalendarOutlined, RocketOutlined, WarningOutlined } from '@ant-design/icons';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types';
import { mockQuotaApi } from '@/services/mockQuotaApi';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';

dayjs.extend(isBetween);
import '@/styles/responsive.css';

const { Title, Text } = Typography;
const { Option } = Select;

export const PerformanceDashboard = () => {
  const { user, hasRole } = useAuth();
  const [performances, setPerformances] = useState([]);
  const [dealerships, setDealerships] = useState([]);
  const [selectedDealership, setSelectedDealership] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const performanceData = await mockQuotaApi.getAllPerformances();
      setPerformances(performanceData);

      // Set dealerships with first one selected by default
      const dealershipList = [
        { id: 1, name: 'AutoCroatia Zagreb' },
        { id: 2, name: 'Adria Motors Split' },
        { id: 3, name: 'Premium Auto Rijeka' },
        { id: 4, name: 'Slavonia Cars Osijek' }
      ];
      setDealerships(dealershipList);
      setSelectedDealership(1);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'NOT_STARTED': 'default',
      'SIGNIFICANTLY_BEHIND': 'red',
      'BEHIND': 'orange',
      'ON_TRACK': 'blue',
      'EXCEEDED': 'green'
    };
    return colors[status] || 'default';
  };

  const getStatusText = (status) => {
    const texts = {
      'NOT_STARTED': 'Nije početo',
      'SIGNIFICANTLY_BEHIND': 'Značajno zaostaje',
      'BEHIND': 'Zaostaje',
      'ON_TRACK': 'Na pravom putu',
      'EXCEEDED': 'Premašeno'
    };
    return texts[status] || status;
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return '#52c41a';
    if (percentage >= 80) return '#1890ff';
    if (percentage >= 50) return '#faad14';
    return '#ff4d4f';
  };

  const getSelectedDealershipData = () => {
    if (!selectedDealership) return null;
    return performances.find(p => p.quota.dealership.id === selectedDealership);
  };

  const selectedData = getSelectedDealershipData();

  const employeeColumns = [
    {
      title: 'Zaposlenik',
      key: 'employee',
      render: (_, record) => (
        <Space>
          <TeamOutlined />
          <div>
            <Text strong>{record.name}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.position}
            </Text>
          </div>
        </Space>
      )
    },
    {
      title: 'Profit cilj',
      key: 'target',
      render: (_, record) => (
        <Text strong style={{ color: '#1890ff' }}>
          €{record.profitTarget?.toLocaleString()}
        </Text>
      )
    },
    {
      title: 'Ostvareno',
      key: 'achieved',
      render: (_, record) => (
        <Text strong style={{ color: '#52c41a' }}>
          €{record.profitAchieved?.toLocaleString()}
        </Text>
      )
    },
    {
      title: 'Napredak',
      key: 'progress',
      render: (_, record) => (
        <Space direction="vertical" size="small" style={{ width: '120px' }}>
          <Progress
            percent={record.achievementPercentage || 0}
            size="small"
            strokeColor={getProgressColor(record.achievementPercentage)}
            format={() => `${Math.round(record.achievementPercentage || 0)}%`}
          />
          <Tag color={getStatusColor(record.status)} style={{ textAlign: 'center' }}>
            {getStatusText(record.status)}
          </Tag>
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
              Performanse zaposlenika
            </Title>
            <Text type="secondary">Napredak prema profit kvotama po poslovnicama</Text>
          </div>
          <Select
            value={selectedDealership}
            onChange={setSelectedDealership}
            style={{ width: 250 }}
            placeholder="Odaberite poslovnicu"
          >
            {dealerships.map(dealership => (
              <Option key={dealership.id} value={dealership.id}>
                {dealership.name}
              </Option>
            ))}
          </Select>
        </div>
      </div>

      {selectedData && (
        <>
          {/* Dealership Info */}
          <Card style={{ marginBottom: 24 }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={8}>
                <Statistic
                  title="Poslovnica"
                  value={selectedData.quota.dealership.name}
                  valueStyle={{ fontSize: '18px' }}
                />
                <Text type="secondary">{selectedData.quota.dealership.manager}</Text>
              </Col>
              <Col xs={24} sm={8}>
                <Statistic
                  title="Profit cilj po zaposleniku"
                  value={selectedData.quota.profitTarget}
                  prefix="€"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col xs={24} sm={8}>
                <Statistic
                  title="Broj zaposlenika"
                  value={selectedData.employees.length}
                  prefix={<TeamOutlined />}
                />
              </Col>
            </Row>
          </Card>

          {/* Employee Performance Table */}
          <Card title={`Performanse zaposlenika - ${selectedData.quota.dealership.name}`}>
            <Table
              dataSource={selectedData.employees}
              columns={employeeColumns}
              rowKey="id"
              loading={loading}
              pagination={false}
              size={window.innerWidth < 768 ? "small" : "middle"}
            />
          </Card>
        </>
      )}

      {!selectedData && !loading && (
        <Card>
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Text type="secondary">Odaberite poslovnicu za prikaz performansi zaposlenika</Text>
          </div>
        </Card>
      )}
    </div>
  );
};