import React, { useState, useEffect } from 'react';
import {
  Typography,
  Row,
  Col,
  Card,
  Statistic,
  Table,
  Button,
  Tabs,
  Space,
  Tag,
  Progress,
  List,
  Avatar,
  Divider,
  Alert,
  Badge,
  Tooltip,
  notification,
  message
} from 'antd';
import {
  UserOutlined,
  BankOutlined,
  EnvironmentOutlined,
  CarOutlined,
  TrophyOutlined,
  AlertOutlined,
  SettingOutlined,
  BarChartOutlined,
  TeamOutlined,
  DashboardOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { useAuth } from '@/hooks/useAuth.js';
import { useGetEmployeesQuery } from '@/services/userApi.js';
import { useGetDealershipsListQuery } from '@/services/dealershipApi.js';
import { useGetRegionsListQuery } from '@/services/regionApi.js';
import {
  useGetSystemStatsQuery,
  useGetRecentActivitiesQuery,
  useGetSystemAlertsQuery,
  useGetActiveSessionsQuery,
  useGenerateSecurityReportMutation,
  useTriggerDatabaseBackupMutation,
  useGetLoginHistoryQuery,
} from '@/services/adminApi.js';
import { Role } from '@/types';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

export const AdminPanel = () => {
  const { hasRole } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch data for statistics
  const { data: employeesData, isLoading: employeesLoading } = useGetEmployeesQuery({ page: 0, size: 1000 });
  const { data: dealershipsData, isLoading: dealershipsLoading } = useGetDealershipsListQuery();
  const { data: regionsData, isLoading: regionsLoading } = useGetRegionsListQuery();
  
  // Fetch admin data
  const { data: systemStats, isLoading: statsLoading, error: statsError } = useGetSystemStatsQuery();
  const { data: activitiesData, isLoading: activitiesLoading, error: activitiesError } = useGetRecentActivitiesQuery({ page: 0, size: 10 });
  const { data: systemAlerts, isLoading: alertsLoading, error: alertsError } = useGetSystemAlertsQuery();
  const { data: activeSessions, isLoading: sessionsLoading, error: sessionsError } = useGetActiveSessionsQuery();
  const { data: loginHistoryData, isLoading: loginHistoryLoading } = useGetLoginHistoryQuery({ size: 1000 });
  
  // Mutations
  const [generateSecurityReport, { isLoading: generatingReport }] = useGenerateSecurityReportMutation();
  const [triggerBackup, { isLoading: triggeringBackup }] = useTriggerDatabaseBackupMutation();

  // Use real system stats from API
  const totalEmployees = systemStats?.totalUsers || employeesData?.totalElements || 0;
  const totalDealerships = systemStats?.totalDealerships || dealershipsData?.length || 0;
  const totalCars = systemStats?.totalCars || 0;
  const totalRegions = regionsData?.length || 0;
  const totalRevenue = systemStats?.totalRevenue || 0;
  const dailyActiveUsers = systemStats?.dailyActiveUsers || 0;
  const activeSessionsCount = systemStats?.activeSessions || 0;

  // Role distribution from system stats
  const roleStats = systemStats?.roleDistribution || employeesData?.content?.reduce((acc, emp) => {
    acc[emp.role] = (acc[emp.role] || 0) + 1;
    return acc;
  }, {}) || {};

  // Active vs Inactive users
  const activeUsers = employeesData?.content?.filter(emp => emp.isEnabled)?.length || 0;
  const inactiveUsers = totalEmployees - activeUsers;

  // Helper functions for data mapping
  const getActivityTypeFromAction = (actionType) => {
    switch (actionType) {
      case 'CREATE': return 'create';
      case 'UPDATE': return 'update';
      case 'DELETE': return 'delete';
      case 'LOGIN': return 'login';
      case 'LOGOUT': return 'logout';
      case 'SYSTEM': return 'system';
      case 'SECURITY': return 'security';
      case 'CONFIGURATION': return 'config';
      default: return 'other';
    }
  };

  const getSeverityType = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'success';
    }
  };

  const getLastLoginForUser = (username) => {
    if (!loginHistoryData?.content) return null;
    
    // Find the most recent successful login for this user
    const userLogins = loginHistoryData.content
      .filter(login => login.username === username && login.successful)
      .sort((a, b) => new Date(b.loginTime) - new Date(a.loginTime));
    
    return userLogins.length > 0 ? userLogins[0].loginTime : null;
  };

  const formatRelativeTime = (dateString) => {
    if (!dateString) return 'Nikada';
    
    const loginDate = new Date(dateString);
    const now = new Date();
    const diffMs = now - loginDate;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) {
      return `prije ${diffMins} minut${diffMins !== 1 ? 'a' : 'u'}`;
    } else if (diffHours < 24) {
      return `prije ${diffHours} sat${diffHours !== 1 ? 'i' : ''}`;
    } else if (diffDays < 30) {
      return `prije ${diffDays} dan${diffDays !== 1 ? 'a' : ''}`;
    } else {
      return loginDate.toLocaleDateString();
    }
  };

  // Use real activities data from API
  const recentActivities = activitiesData?.content?.map(activity => ({
    id: activity.id,
    user: activity.username,
    action: activity.action,
    target: activity.entityType,
    time: new Date(activity.timestamp).toLocaleString(),
    type: getActivityTypeFromAction(activity.actionType),
    details: activity.details
  })) || [];

  const alertsData = systemAlerts?.map((alert, index) => ({
    id: alert.id || index,
    type: getSeverityType(alert.severity),
    message: alert.message,
    time: new Date(alert.timestamp).toLocaleString(),
    category: alert.category,
    severity: alert.severity
  })) || [];

  // Restrict access to admins only
  if (!hasRole(Role.ADMIN)) {
    return (
      <div style={{ padding: '24px' }}>
        <Alert
          message="Pristup odbijen"
          description="Nemate dozvolu za pristup administratorskom panelu."
          type="error"
          showIcon
        />
      </div>
    );
  }

  const getActivityIcon = (type) => {
    switch (type) {
      case 'create': return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'update': return <ExclamationCircleOutlined style={{ color: '#1890ff' }} />;
      case 'delete': return <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />;
      case 'login': return <UserOutlined style={{ color: '#52c41a' }} />;
      case 'logout': return <UserOutlined style={{ color: '#faad14' }} />;
      case 'system': return <SettingOutlined style={{ color: '#722ed1' }} />;
      case 'security': return <AlertOutlined style={{ color: '#ff4d4f' }} />;
      case 'config': return <SettingOutlined style={{ color: '#1890ff' }} />;
      default: return <ClockCircleOutlined />;
    }
  };

  const OverviewTab = () => (
    <div>
      {/* Statistics Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Ukupno korisnika"
              value={totalEmployees}
              prefix={<UserOutlined />}
              loading={statsLoading || employeesLoading}
            />
            <Progress
              percent={Math.round((dailyActiveUsers / totalEmployees) * 100) || 0}
              size="small"
              status="active"
              format={() => `${dailyActiveUsers} danas`}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Zastupstva"
              value={totalDealerships}
              prefix={<BankOutlined />}
              loading={statsLoading || dealershipsLoading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Ukupno vozila"
              value={totalCars}
              prefix={<CarOutlined />}
              loading={statsLoading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Ukupni prihod"
              value={totalRevenue}
              prefix="$"
              suffix=""
              loading={statsLoading}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
      </Row>
      
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Aktivne sesije"
              value={activeSessionsCount}
              prefix={<DashboardOutlined />}
              loading={statsLoading}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Rad sustava"
              value={Math.round(systemStats?.systemUptime || 0)}
              suffix="hrs"
              prefix={<TrophyOutlined />}
              loading={statsLoading}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        {/* Role Distribution */}
        <Col xs={24} lg={12}>
          <Card title="Raspored uloga" extra={<TeamOutlined />}>
            <Space direction="vertical" style={{ width: '100%' }}>
              {Object.entries(roleStats).map(([role, count]) => (
                <div key={role} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>{role.replace('_', ' ')}</Text>
                  <Space>
                    <Progress
                      percent={Math.round((count / totalEmployees) * 100)}
                      size="small"
                      style={{ width: 100 }}
                    />
                    <Badge count={count} style={{ backgroundColor: '#52c41a' }} />
                  </Space>
                </div>
              ))}
            </Space>
          </Card>
        </Col>

        {/* System Alerts */}
        <Col xs={24} lg={12}>
          <Card title="Sistemska upozorenja" extra={<AlertOutlined />} loading={alertsLoading}>
            <List
              dataSource={alertsData}
              renderItem={(alert) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar icon={<AlertOutlined />} style={{
                      backgroundColor: alert.type === 'warning' ? '#faad14' :
                        alert.type === 'error' ? '#ff4d4f' : 
                        alert.type === 'info' ? '#1890ff' : '#52c41a'
                    }} />}
                    title={
                      <Space>
                        <Text>{alert.message}</Text>
                        <Tag color={
                          alert.severity === 'CRITICAL' ? 'red' :
                          alert.severity === 'WARNING' ? 'orange' : 'blue'
                        }>
                          {alert.category}
                        </Tag>
                      </Space>
                    }
                    description={alert.time}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );

  const ActivityTab = () => (
    <Card title="Nedavne aktivnosti" extra={<BarChartOutlined />} loading={activitiesLoading}>
      <List
        dataSource={recentActivities}
        renderItem={(activity) => (
          <List.Item>
            <List.Item.Meta
              avatar={<Avatar icon={getActivityIcon(activity.type)} />}
              title={
                <Space>
                  <Text strong>{activity.user}</Text>
                  <Text>{activity.action}</Text>
                  <Tag color="blue">{activity.target}</Tag>
                </Space>
              }
              description={
                <Space direction="vertical" size="small">
                  <Text type="secondary">{activity.time}</Text>
                  {activity.details && <Text type="secondary" italic>{activity.details}</Text>}
                </Space>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );

  const UsersTab = () => {
    const columns = [
      {
        title: 'Ime',
        key: 'name',
        render: (record) => `${record.firstName} ${record.lastName}`,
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
          <Tag color={role === 'ADMIN' ? 'red' : role === 'REGIONAL_MANAGER' ? 'purple' : 'blue'}>
            {role.replace('_', ' ')}
          </Tag>
        ),
      },
      {
        title: 'Status',
        dataIndex: 'isEnabled',
        key: 'status',
        render: (isEnabled) => (
          <Badge
            status={isEnabled ? 'success' : 'error'}
            text={isEnabled ? 'Aktivan' : 'Neaktivan'}
          />
        ),
      },
      {
        title: 'Zadnja prijava',
        key: 'lastLogin',
        render: (record) => {
          const lastLoginTime = getLastLoginForUser(record.username);
          return (
            <Text type="secondary" style={{ 
              color: !lastLoginTime ? '#ff4d4f' : undefined 
            }}>
              {formatRelativeTime(lastLoginTime)}
            </Text>
          );
        },
      },
    ];

    return (
      <Card title="Upravljanje korisnicima" extra={
        <Space>
          <Button type="primary" icon={<UserOutlined />}>Dodaj korisnika</Button>
          <Button icon={<SettingOutlined />}>Skupne akcije</Button>
        </Space>
      }>
        <Table
          columns={columns}
          dataSource={employeesData?.content || []}
          loading={employeesLoading || loginHistoryLoading}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
          }}
        />
      </Card>
    );
  };

  const SettingsTab = () => {
    const handleGenerateSecurityReport = async () => {
      try {
        const result = await generateSecurityReport().unwrap();
        notification.success({
          message: 'Sigurnosni izvještaj generiran',
          description: 'Sigurnosni izvještaj je uspješno generiran.',
          placement: 'topRight',
        });
        console.log('Security report generated:', result);
      } catch (error) {
        notification.error({
          message: 'Neuspjeh generiranja izvještaja',
          description: error?.data?.message || 'Neuspjeh generiranja sigurnosnog izvještaja. Molimo pokušajte ponovno.',
          placement: 'topRight',
        });
        console.error('Failed to generate security report:', error);
      }
    };

    const handleTriggerBackup = async () => {
      try {
        const result = await triggerBackup().unwrap();
        notification.success({
          message: 'Sigurnosna kopija baze podataka pokrenuta',
          description: 'Proces sigurnosne kopije baze podataka uspješno je pokrenut.',
          placement: 'topRight',
        });
        console.log('Backup triggered:', result);
      } catch (error) {
        notification.error({
          message: 'Neuspjeh sigurnosne kopije',
          description: error?.data?.message || 'Neuspjeh pokretanja sigurnosne kopije baze podataka. Molimo pokušajte ponovno.',
          placement: 'topRight',
        });
        console.error('Failed to trigger backup:', error);
      }
    };

    return (
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card title="Konfiguracija sustava" extra={<SettingOutlined />}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>Active Sessions</Text>
                <Tag color="green">{activeSessionsCount}</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>Daily Active Users</Text>
                <Tag color="blue">{dailyActiveUsers}</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>System Uptime</Text>
                <Tag color="green">{Math.round(systemStats?.systemUptime || 0)} hrs</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>Ukupni prihod</Text>
                <Tag color="gold">€{(totalRevenue || 0)?.toLocaleString()}</Tag>
              </div>
              <Divider />
              <Button 
                type="primary" 
                block
                loading={triggeringBackup}
                onClick={handleTriggerBackup}
              >
                Pokreni sigurnosnu kopiju baze
              </Button>
            </Space>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Sigurnost i nadzor" extra={<AlertOutlined />}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>System Alerts</Text>
                <Tag color="orange">{alertsData?.length || 0}</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>Active Sessions</Text>
                <Tag color="green">{activeSessionsCount}</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>Total Users</Text>
                <Tag color="blue">{totalEmployees}</Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>Recent Activities</Text>
                <Tag color="purple">{recentActivities?.length || 0}</Tag>
              </div>
              <Divider />
              <Button 
                type="primary" 
                danger 
                block
                loading={generatingReport}
                onClick={handleGenerateSecurityReport}
              >
                Generiraj sigurnosni izvještaj
              </Button>
            </Space>
          </Card>
        </Col>
        <Col xs={24}>
          <Card title="Aktivne sesije" extra={<TeamOutlined />} loading={sessionsLoading}>
            <Table
              dataSource={activeSessions}
              columns={[
                {
                  title: 'Korisnik',
                  dataIndex: 'username',
                  key: 'username',
                },
                {
                  title: 'IP adresa',
                  dataIndex: 'ipAddress',
                  key: 'ipAddress',
                },
                {
                  title: 'Vrijeme prijave',
                  dataIndex: 'loginTime',
                  key: 'loginTime',
                  render: (time) => new Date(time).toLocaleString(),
                },
                {
                  title: 'Zadnja aktivnost',
                  dataIndex: 'lastActivity',
                  key: 'lastActivity',
                  render: (time) => new Date(time).toLocaleString(),
                },
                {
                  title: 'Status',
                  dataIndex: 'active',
                  key: 'active',
                  render: (active) => (
                    <Badge 
                      status={active ? 'success' : 'error'} 
                      text={active ? 'Aktivan' : 'Neaktivan'} 
                    />
                  ),
                },
              ]}
              rowKey="sessionId"
              pagination={{ pageSize: 10 }}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    );
  };

  // Show critical errors
  const hasErrors = statsError || activitiesError || alertsError || sessionsError;

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>
          <DashboardOutlined /> Administratorski panel
        </Title>
        <Text type="secondary">
          Nadzorna ploča za administraciju i upravljanje sustavom
        </Text>
      </div>

      {hasErrors && (
        <Alert
          message="Problemi učitavanja podataka"
          description="Neki podaci se nisu mogli učitati. Molimo osvježite stranicu ili kontaktirajte administratora ako se problem nastavi."
          type="warning"
          showIcon
          closable
          style={{ marginBottom: 24 }}
        />
      )}

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab={
          <span>
            <DashboardOutlined />
            Pregled
          </span>
        } key="overview">
          <OverviewTab />
        </TabPane>
        
        <TabPane tab={
          <span>
            <BarChartOutlined />
            Aktivnost
          </span>
        } key="activity">
          <ActivityTab />
        </TabPane>
        
        <TabPane tab={
          <span>
            <UserOutlined />
            Korisnici
          </span>
        } key="users">
          <UsersTab />
        </TabPane>
        
        <TabPane tab={
          <span>
            <SettingOutlined />
            Postavke
          </span>
        } key="settings">
          <SettingsTab />
        </TabPane>
      </Tabs>
    </div>
  );
};