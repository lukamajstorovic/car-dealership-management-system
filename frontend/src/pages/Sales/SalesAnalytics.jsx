import { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Table,
  Input,
  Typography,
  Tag,
  Tabs,
  Statistic,
  Space,
  Button,
  Select
} from 'antd';
import {
  UserOutlined,
  ShopOutlined,
  SearchOutlined,
  TrophyOutlined,
  TeamOutlined,
  DollarOutlined
} from '@ant-design/icons';
import { useGetSalesQuery, useGetTotalSalesAnalyticsQuery } from '@/services/salesApi';
import { useGetUsersQuery } from '@/services/userApi';
import { useGetCustomersQuery } from '@/services/customerApi';
import { useGetDealershipsQuery } from '@/services/dealershipApi';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

export const SalesAnalytics = () => {
  // RTK Query hooks
  const { data: sales, isLoading: salesLoading } = useGetSalesQuery();
  const { data: users, isLoading: usersLoading } = useGetUsersQuery();
  const { data: customers, isLoading: customersLoading } = useGetCustomersQuery();
  const { data: dealershipsResponse, isLoading: dealershipsLoading } = useGetDealershipsQuery();
  const { data: totalAnalytics } = useGetTotalSalesAnalyticsQuery();
  
  const [employeePerformance, setEmployeePerformance] = useState([]);
  const [dealershipPerformance, setDealershipPerformance] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('employees');
  
  const loading = salesLoading || usersLoading || customersLoading || dealershipsLoading;
  
  // Extract dealerships array from paginated response
  const dealerships = dealershipsResponse?.content || [];

  useEffect(() => {
    if (!loading && sales && users && dealerships.length > 0) {
      calculateAnalyticsData();
    }
  }, [sales, users, dealerships, loading]);

  const calculateAnalyticsData = () => {
    if (!sales || !users || !dealerships) return;
    
    const today = dayjs();
    const monthStart = today.startOf('month');
    
    // Calculate employee performance
    const employeeMap = {};
    
    sales.forEach(sale => {
      const employeeId = sale.employeeId;
      if (!employeeMap[employeeId]) {
        const employee = users.find(u => u.id === employeeId);
        employeeMap[employeeId] = {
          id: employeeId,
          name: employee ? `${employee.firstName} ${employee.lastName}` : 'Nepoznat',
          dealershipName: sale.dealershipName || 'Nepoznato',
          totalSales: 0,
          totalProfit: 0,
          thisMonthSales: 0,
          thisMonthProfit: 0,
          averageProfit: 0
        };
      }
      
      employeeMap[employeeId].totalSales += 1;
      employeeMap[employeeId].totalProfit += (sale.profit || 0);
      
      // Check if sale is from this month
      if (dayjs(sale.saleDate).isAfter(monthStart)) {
        employeeMap[employeeId].thisMonthSales += 1;
        employeeMap[employeeId].thisMonthProfit += (sale.profit || 0);
      }
    });
    
    // Calculate average profit and sort by total profit
    const employeesArray = Object.values(employeeMap).map(emp => ({
      ...emp,
      averageProfit: emp.totalSales > 0 ? emp.totalProfit / emp.totalSales : 0
    })).sort((a, b) => b.totalProfit - a.totalProfit);
    
    setEmployeePerformance(employeesArray);
    
    // Calculate dealership performance
    const dealershipMap = {};
    
    sales.forEach(sale => {
      const dealershipId = sale.dealershipId;
      if (!dealershipMap[dealershipId]) {
        const dealership = dealerships.find(d => d.id === dealershipId);
        dealershipMap[dealershipId] = {
          id: dealershipId,
          name: dealership?.name || sale.dealershipName || 'Nepoznato',
          totalSales: 0,
          totalProfit: 0,
          thisMonthSales: 0,
          thisMonthProfit: 0,
          averageProfit: 0
        };
      }
      
      dealershipMap[dealershipId].totalSales += 1;
      dealershipMap[dealershipId].totalProfit += (sale.profit || 0);
      
      // Check if sale is from this month
      if (dayjs(sale.saleDate).isAfter(monthStart)) {
        dealershipMap[dealershipId].thisMonthSales += 1;
        dealershipMap[dealershipId].thisMonthProfit += (sale.profit || 0);
      }
    });
    
    // Calculate average profit and sort by total profit
    const dealershipsArray = Object.values(dealershipMap).map(dealer => ({
      ...dealer,
      averageProfit: dealer.totalSales > 0 ? dealer.totalProfit / dealer.totalSales : 0
    })).sort((a, b) => b.totalProfit - a.totalProfit);
    
    setDealershipPerformance(dealershipsArray);
  };

  const employeeColumns = [
    {
      title: 'Rank',
      key: 'rank',
      width: 80,
      render: (_, __, index) => {
        const colors = ['gold', 'silver', 'bronze'];
        const color = colors[index] || 'default';
        return (
          <Tag color={color} style={{ fontSize: '12px' }}>
            #{index + 1}
          </Tag>
        );
      }
    },
    {
      title: 'Employee',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (name, record) => (
        <div>
          <Text strong>{name}</Text><br/>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.dealershipName}
          </Text>
        </div>
      )
    },
    {
      title: 'Total Sales',
      dataIndex: 'totalSales',
      key: 'totalSales',
      sorter: (a, b) => b.totalSales - a.totalSales,
      render: (sales) => (
        <div style={{ textAlign: 'center' }}>
          <Text strong style={{ fontSize: '16px' }}>{sales}</Text><br/>
          <Text type="secondary" style={{ fontSize: '11px' }}>cars</Text>
        </div>
      )
    },
    {
      title: 'This Month',
      dataIndex: 'thisMonthSales',
      key: 'thisMonthSales',
      sorter: (a, b) => b.thisMonthSales - a.thisMonthSales,
      render: (sales, record) => (
        <div style={{ textAlign: 'center' }}>
          <Text style={{ fontSize: '14px', color: sales > 0 ? '#52c41a' : '#8c8c8c' }}>
            {sales}
          </Text><br/>
          <Text type="secondary" style={{ fontSize: '11px' }}>
            €{(record.thisMonthProfit || 0).toLocaleString()}
          </Text>
        </div>
      )
    },
    {
      title: 'Total Profit',
      dataIndex: 'totalProfit',
      key: 'totalProfit',
      sorter: (a, b) => b.totalProfit - a.totalProfit,
      render: (profit) => (
        <Text style={{ color: '#52c41a', fontWeight: 'bold', fontSize: '15px' }}>
          €{(profit || 0).toLocaleString()}
        </Text>
      )
    },
    {
      title: 'Avg Profit/Sale',
      dataIndex: 'averageProfit',
      key: 'averageProfit',
      sorter: (a, b) => b.averageProfit - a.averageProfit,
      render: (avg) => (
        <div style={{ textAlign: 'center' }}>
          <Text>€{Math.round(avg || 0).toLocaleString()}</Text><br/>
          <Text type="secondary" style={{ fontSize: '11px' }}>per sale</Text>
        </div>
      )
    },
    {
      title: 'Performance',
      key: 'performance',
      render: (_, record) => {
        const performance = record.thisMonthSales >= 3 ? 'excellent' : 
                          record.thisMonthSales >= 1 ? 'good' : 'needs-improvement';
        const colors = {
          excellent: 'success',
          good: 'processing',
          'needs-improvement': 'warning'
        };
        const labels = {
          excellent: 'Excellent',
          good: 'Good',
          'needs-improvement': 'Needs Focus'
        };
        return <Tag color={colors[performance]}>{labels[performance]}</Tag>;
      }
    }
  ];

  const dealershipColumns = [
    {
      title: 'Rank',
      key: 'rank',
      width: 80,
      render: (_, __, index) => (
        <Tag color={index === 0 ? 'gold' : index === 1 ? 'silver' : 'default'}>
          #{index + 1}
        </Tag>
      )
    },
    {
      title: 'Dealership',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name)
    },
    {
      title: 'Total Sales',
      dataIndex: 'totalSales',
      key: 'totalSales',
      sorter: (a, b) => b.totalSales - a.totalSales,
      render: (sales) => (
        <div style={{ textAlign: 'center' }}>
          <Text strong style={{ fontSize: '16px' }}>{sales}</Text><br/>
          <Text type="secondary" style={{ fontSize: '11px' }}>cars</Text>
        </div>
      )
    },
    {
      title: 'This Month',
      dataIndex: 'thisMonthSales',
      key: 'thisMonthSales',
      sorter: (a, b) => b.thisMonthSales - a.thisMonthSales,
      render: (sales, record) => (
        <div style={{ textAlign: 'center' }}>
          <Text style={{ fontSize: '14px', color: sales > 0 ? '#52c41a' : '#8c8c8c' }}>
            {sales}
          </Text><br/>
          <Text type="secondary" style={{ fontSize: '11px' }}>
            €{(record.thisMonthProfit || 0).toLocaleString()}
          </Text>
        </div>
      )
    },
    {
      title: 'Total Profit',
      dataIndex: 'totalProfit',
      key: 'totalProfit',
      sorter: (a, b) => b.totalProfit - a.totalProfit,
      render: (profit) => (
        <Text style={{ color: '#52c41a', fontWeight: 'bold', fontSize: '15px' }}>
          €{(profit || 0).toLocaleString()}
        </Text>
      )
    },
    {
      title: 'Avg Profit/Sale',
      dataIndex: 'averageProfit',
      key: 'averageProfit',
      sorter: (a, b) => b.averageProfit - a.averageProfit,
      render: (avg) => `€${Math.round(avg || 0).toLocaleString()}`
    }
  ];

  const customerColumns = [
    {
      title: 'Customer Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      filteredValue: searchQuery ? [searchQuery] : null,
      onFilter: (value, record) => 
        record.name.toLowerCase().includes(value.toLowerCase()) ||
        record.phone.includes(value) ||
        record.email.toLowerCase().includes(value.toLowerCase())
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone'
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true
    }
  ];

  const filteredEmployees = employeePerformance.filter(emp =>
    searchQuery === '' || 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.dealershipName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDealerships = dealershipPerformance.filter(dealer =>
    searchQuery === '' ||
    dealer.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabItems = [
    {
      key: 'employees',
      label: (
        <span>
          <UserOutlined />
          Employee Performance
        </span>
      ),
      children: (
        <div>
          <Row gutter={16} style={{ marginBottom: '16px' }}>
            <Col span={12}>
              <Search
                placeholder="Search employees or dealerships..."
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%' }}
                allowClear
              />
            </Col>
          </Row>
          
          <Table
            dataSource={filteredEmployees}
            columns={employeeColumns}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: window.innerWidth < 768 ? 5 : 10,
              showSizeChanger: true,
              showQuickJumper: window.innerWidth >= 768,
              showTotal: (total, range) => `${range[0]}-${range[1]} od ${total} zaposlenika`
            }}
            scroll={{ x: 800 }}
            size={window.innerWidth < 768 ? "small" : "middle"}
          />
        </div>
      )
    },
    {
      key: 'dealerships',
      label: (
        <span>
          <ShopOutlined />
          Dealership Performance
        </span>
      ),
      children: (
        <div>
          <Row gutter={16} style={{ marginBottom: '16px' }}>
            <Col span={12}>
              <Search
                placeholder="Search dealerships..."
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%' }}
                allowClear
              />
            </Col>
          </Row>
          
          <Table
            dataSource={filteredDealerships}
            columns={dealershipColumns}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: window.innerWidth < 768 ? 5 : 10,
              showSizeChanger: true,
              showQuickJumper: window.innerWidth >= 768,
              showTotal: (total, range) => `${range[0]}-${range[1]} od ${total} zastupstava`
            }}
            size={window.innerWidth < 768 ? "small" : "middle"}
          />
        </div>
      )
    },
    {
      key: 'customers',
      label: (
        <span>
          <TeamOutlined />
          Customer Directory
        </span>
      ),
      children: (
        <div>
          <Row gutter={16} style={{ marginBottom: '16px' }}>
            <Col span={12}>
              <Search
                placeholder="Search customers by name, phone, or email..."
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%' }}
                allowClear
              />
            </Col>
          </Row>
          
          <Table
            dataSource={customers}
            columns={customerColumns}
            rowKey="id"
            loading={loading}
            pagination={{
              pageSize: window.innerWidth < 768 ? 8 : 15,
              showSizeChanger: true,
              showQuickJumper: window.innerWidth >= 768,
              showTotal: (total, range) => `${range[0]}-${range[1]} od ${total} kupaca`
            }}
            size={window.innerWidth < 768 ? "small" : "middle"}
          />
        </div>
      )
    }
  ];

  // Calculate summary stats
  const totalEmployees = employeePerformance.length;
  const activeEmployees = employeePerformance.filter(emp => emp.thisMonthSales > 0).length;
  const totalDealerships = dealershipPerformance.length;
  const topPerformer = employeePerformance[0];

  return (
    <div style={{ padding: window.innerWidth < 768 ? '16px' : '24px' }}>
      <Title level={2} style={{ fontSize: window.innerWidth < 768 ? '20px' : '32px' }}>Sales Analytics</Title>
      <Text type="secondary">Detailed performance analysis and customer directory</Text>

      {/* Summary Stats */}
      <Row gutter={[16, 16]} style={{ margin: window.innerWidth < 768 ? '16px 0' : '24px 0' }}>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Ukupno zaposlenika"
              value={totalEmployees}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Aktivno ovaj mjesec"
              value={activeEmployees}
              prefix={<TrophyOutlined />}
              suffix={`/ ${totalEmployees}`}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Ukupno zastupstava"
              value={totalDealerships}
              prefix={<ShopOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Najbolji prodavač"
              value={topPerformer ? `€${(topPerformer.totalProfit || 0).toLocaleString()}` : '€0'}
              prefix={<DollarOutlined />}
            />
            {topPerformer && (
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {topPerformer.name}
              </Text>
            )}
          </Card>
        </Col>
      </Row>

      {/* Main Content */}
      <Card>
        <Tabs 
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
        />
      </Card>
    </div>
  );
};