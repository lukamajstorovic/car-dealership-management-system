import React, { useState } from 'react';
import { Layout, Menu, Typography, Space, Button, Dropdown, Avatar } from 'antd';
import { CarOutlined, HomeOutlined, PlusOutlined, MenuOutlined, UserOutlined, LogoutOutlined, TeamOutlined, BankOutlined, EnvironmentOutlined, ControlOutlined, SecurityScanOutlined, DollarOutlined, BarChartOutlined, HistoryOutlined, CalendarOutlined, AimOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { ROUTES, APP_TITLE } from '@/utils/constants';
import { ThemeToggle } from '@/components';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types';

const { Header, Content, Sider } = Layout;
const { Title } = Typography;

export const MainLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme: currentTheme } = useTheme();
  const { user, logout, hasRole } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  // Dynamic menu items based on user role
  const getMenuItems = () => {
    const baseItems = [
      {
        key: ROUTES.HOME,
        icon: <HomeOutlined />,
        label: 'Nadzorna ploča',
      },
      {
        key: ROUTES.CARS,
        icon: <CarOutlined />,
        label: 'Vozila',
      },
    ];

    // Add car management for admin and salesperson
    if (hasRole(Role.ADMIN) || hasRole(Role.SALESPERSON)) {
      baseItems.push({
        key: ROUTES.ADD_CAR,
        icon: <PlusOutlined />,
        label: 'Dodaj vozilo',
      });
    }

    // Leave requests - accessible to all authenticated users
    baseItems.push({
      key: 'leave',
      icon: <CalendarOutlined />,
      label: 'Godišnji odmor',
      children: [
        {
          key: ROUTES.LEAVE_REQUESTS,
          icon: <CalendarOutlined />,
          label: 'Pregled zahtjeva',
        },
        {
          key: ROUTES.CREATE_LEAVE_REQUEST,
          icon: <PlusOutlined />,
          label: 'Novi zahtjev',
        }
      ]
    });

    // Sales module - accessible to sales roles
    if (hasRole(Role.ADMIN) || hasRole(Role.SALESPERSON) || hasRole(Role.DEALERSHIP_MANAGER) || hasRole(Role.REGIONAL_MANAGER)) {
      baseItems.push({
        key: 'sales',
        icon: <DollarOutlined />,
        label: 'Prodaja',
        children: [
          {
            key: ROUTES.SALES,
            icon: <HomeOutlined />,
            label: 'Nadzorna ploča',
          },
          ...(hasRole(Role.ADMIN) || hasRole(Role.SALESPERSON) ? [{
            key: ROUTES.CREATE_SALE,
            icon: <PlusOutlined />,
            label: 'Stvori prodaju',
          }] : []),
          {
            key: ROUTES.SALES_HISTORY,
            icon: <HistoryOutlined />,
            label: 'Povijest prodaje',
          },
          ...(hasRole(Role.ADMIN) || hasRole(Role.DEALERSHIP_MANAGER) || hasRole(Role.REGIONAL_MANAGER) ? [{
            key: ROUTES.SALES_ANALYTICS,
            icon: <BarChartOutlined />,
            label: 'Analitika',
          }] : [])
        ]
      });
    }

    // Employee Management - visible to managers and admins
    if (hasRole(Role.ADMIN) || hasRole(Role.REGIONAL_MANAGER) || hasRole(Role.DEALERSHIP_MANAGER)) {
      baseItems.push({
        key: ROUTES.EMPLOYEES,
        icon: <TeamOutlined />,
        label: 'Zaposlenici',
      });
    }

    // Quota Management - visible to managers and admins
    if (hasRole(Role.ADMIN) || hasRole(Role.REGIONAL_MANAGER) || hasRole(Role.DEALERSHIP_MANAGER)) {
      baseItems.push({
        key: 'quotas',
        icon: <AimOutlined />,
        label: 'Kvote',
        children: [
          {
            key: ROUTES.QUOTA_MANAGEMENT,
            label: 'Upravljanje',
          },
          {
            key: ROUTES.QUOTA_PERFORMANCE,
            label: 'Performanse',
          }
        ]
      });
    }

    // Dealership Management - visible to regional managers and admins
    if (hasRole(Role.ADMIN) || hasRole(Role.REGIONAL_MANAGER)) {
      baseItems.push({
        key: ROUTES.DEALERSHIPS,
        icon: <BankOutlined />,
        label: 'Zastupstva',
      });
    }

    // Region Management - admin only
    if (hasRole(Role.ADMIN)) {
      baseItems.push({
        key: ROUTES.REGIONS,
        icon: <EnvironmentOutlined />,
        label: 'Regije',
      });
    }

    // User management for admin only (legacy)
    if (hasRole(Role.ADMIN)) {
      baseItems.push({
        key: ROUTES.USERS,
        icon: <UserOutlined />,
        label: 'Administracija korisnika',
      });
    }

    // Admin Panel - admin only
    if (hasRole(Role.ADMIN)) {
      baseItems.push({
        key: '/admin',
        icon: <ControlOutlined />,
        label: 'Administratorski panel',
      });
      
      baseItems.push({
        key: ROUTES.LOGIN_SESSIONS,
        icon: <SecurityScanOutlined />,
        label: 'Prijavljene sesije',
      });
    }

    return baseItems;
  };

  const menuItems = getMenuItems();

  const handleMenuClick = (item) => {
    navigate(item.key);
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profil',
      onClick: () => console.log('Profil kliknut'), // TODO: Implementiraj stranicu profila
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Odjava',
      onClick: logout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh', width: '100%' }}>
      <Sider 
        width={250} 
        theme={currentTheme}
        breakpoint="lg"
        collapsedWidth="80"
        collapsed={collapsed}
        onCollapse={(collapsed) => setCollapsed(collapsed)}
        style={{
          background: currentTheme === 'dark' ? '#001529' : '#fff',
        }}
      >
        <div style={{ 
          padding: collapsed ? '16px 8px' : '16px', 
          textAlign: 'center',
          borderBottom: `1px solid ${currentTheme === 'dark' ? '#303030' : '#f0f0f0'}`
        }}>
          {!collapsed && (
            <Title level={4} style={{ margin: 0, color: currentTheme === 'dark' ? '#fff' : 'inherit' }}>
              {APP_TITLE}
            </Title>
          )}
          {collapsed && (
            <CarOutlined style={{ 
              fontSize: '20px', 
              color: currentTheme === 'dark' ? '#fff' : 'inherit' 
            }} />
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{
            background: 'transparent',
            border: 'none'
          }}
        />
      </Sider>
      <Layout>
        <Header style={{ 
          padding: '0 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: currentTheme === 'dark' ? '#001529' : '#fff',
          borderBottom: `1px solid ${currentTheme === 'dark' ? '#303030' : '#f0f0f0'}`
        }}>
          <Space align="center">
            <Button
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ 
                color: currentTheme === 'dark' ? '#fff' : 'inherit',
                marginRight: '16px'
              }}
            />
            <Title level={3} style={{ margin: 0, color: currentTheme === 'dark' ? '#fff' : 'inherit' }}>
              Upravljanje autosalona
            </Title>
          </Space>
          <Space>
            <ThemeToggle />
            {user && (
              <Dropdown
                menu={{ items: userMenuItems }}
                placement="bottomRight"
                trigger={['click']}
              >
                <Space style={{ cursor: 'pointer' }}>
                  <Avatar size="small" icon={<UserOutlined />} />
                  <span style={{ color: currentTheme === 'dark' ? '#fff' : 'inherit' }}>
                    {user.fullName}
                  </span>
                </Space>
              </Dropdown>
            )}
          </Space>
        </Header>
        <Content style={{ 
          margin: '24px', 
          padding: '24px',
          minHeight: 'calc(100vh - 112px)',
          background: currentTheme === 'dark' ? '#141414' : '#fff',
          borderRadius: '8px'
        }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};