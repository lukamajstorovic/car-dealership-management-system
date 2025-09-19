import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Button,
  Select,
  Space,
  Typography,
  Tag,
  Divider
} from 'antd';
import {
  DollarOutlined,
  CarOutlined,
  TrophyOutlined,
  PlusOutlined,
  EyeOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { useGetTotalSalesAnalyticsQuery, useGetSalesQuery } from '@/services/salesApi';
import { useGetUsersQuery } from '@/services/userApi';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

export const SalesDashboard = () => {
  const navigate = useNavigate();
  
  // RTK Query hooks
  const { data: totalAnalytics, isLoading: analyticsLoading } = useGetTotalSalesAnalyticsQuery();
  const { data: allSales, isLoading: salesLoading } = useGetSalesQuery();
  const { data: users, isLoading: usersLoading } = useGetUsersQuery();
  
  const [todayMetrics, setTodayMetrics] = useState({});
  const [monthMetrics, setMonthMetrics] = useState({});
  const [recentSales, setRecentSales] = useState([]);
  const [topEmployees, setTopEmployees] = useState([]);
  
  const loading = analyticsLoading || salesLoading || usersLoading;

  useEffect(() => {
    if (!loading && allSales && totalAnalytics && users) {
      calculateDashboardData();
    }
  }, [allSales, totalAnalytics, users, loading]);

  const calculateDashboardData = () => {
    if (!allSales || !users) return;
    
    const today = dayjs().format('YYYY-MM-DD');
    const monthStart = dayjs().startOf('month').format('YYYY-MM-DD');
    const monthEnd = dayjs().endOf('month').format('YYYY-MM-DD');
    
    // Calculate today's metrics
    const todaySales = allSales.filter(sale => sale.saleDate === today);
    const todayTotalSales = todaySales.length;
    const todayTotalProfit = todaySales.reduce((sum, sale) => sum + (sale.profit || 0), 0);
    
    setTodayMetrics({
      totalSales: todayTotalSales,
      totalProfit: todayTotalProfit
    });
    
    // Calculate month metrics
    const monthSales = allSales.filter(sale => 
      sale.saleDate >= monthStart && sale.saleDate <= monthEnd
    );
    const monthTotalSales = monthSales.length;
    const monthTotalProfit = monthSales.reduce((sum, sale) => sum + (sale.profit || 0), 0);
    
    setMonthMetrics({
      totalSales: monthTotalSales,
      totalProfit: monthTotalProfit
    });
    
    // Set recent sales (last 10)
    const sortedSales = [...allSales]
      .sort((a, b) => new Date(b.saleDate) - new Date(a.saleDate))
      .slice(0, 10);
    setRecentSales(sortedSales);
    
    // Calculate employee performance
    const employeeMap = {};
    
    allSales.forEach(sale => {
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
          averageProfit: 0
        };
      }
      
      employeeMap[employeeId].totalSales += 1;
      employeeMap[employeeId].totalProfit += (sale.profit || 0);
      
      // Check if sale is from this month
      if (sale.saleDate >= monthStart && sale.saleDate <= monthEnd) {
        employeeMap[employeeId].thisMonthSales += 1;
      }
    });
    
    // Calculate average profit and sort by total profit
    const employeesArray = Object.values(employeeMap).map(emp => ({
      ...emp,
      averageProfit: emp.totalSales > 0 ? emp.totalProfit / emp.totalSales : 0
    })).sort((a, b) => b.totalProfit - a.totalProfit);
    
    setTopEmployees(employeesArray.slice(0, 5));
  };

  const recentSalesColumns = [
    {
      title: 'Datum',
      dataIndex: 'saleDate',
      key: 'saleDate',
      render: (date) => dayjs(date).format('MM/DD/YYYY')
    },
    {
      title: 'Vozilo',
      key: 'car',
      render: (_, record) => (
        <div>
          <Text strong>
            {record.car ? 
              `${record.car.year || ''} ${record.car.brand || ''} ${record.car.model || ''}`.trim() : 
              'Nepoznato vozilo'
            }
          </Text><br/>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.car?.color || ''}
          </Text>
        </div>
      )
    },
    {
      title: 'Kupac',
      key: 'customer',
      render: (_, record) => record.customer?.name || 'Nepoznat'
    },
    {
      title: 'Prodavač',
      key: 'employee',
      render: (_, record) => record.employeeName || 'Nepoznat'
    },
    {
      title: 'Prodajna cijena',
      dataIndex: 'salePrice',
      key: 'salePrice',
      render: (price) => `€${(price || 0).toLocaleString()}`
    },
    {
      title: 'Profit',
      dataIndex: 'profit',
      key: 'profit',
      render: (profit) => (
        <Text style={{ color: profit >= 0 ? '#52c41a' : '#ff4d4f', fontWeight: 'bold' }}>
          €{(profit || 0).toLocaleString()}
        </Text>
      )
    }
  ];

  const employeeColumns = [
    {
      title: 'Rang',
      key: 'rank',
      render: (_, __, index) => (
        <Tag color={index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : 'default'}>
          #{index + 1}
        </Tag>
      )
    },
    {
      title: 'Zaposlenik',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <div>
          <Text strong>{name}</Text><br/>
          <Text type="secondary" style={{ fontSize: '12px' }}>{record.dealershipName}</Text>
        </div>
      )
    },
    {
      title: 'Ukupno prodano',
      dataIndex: 'totalSales',
      key: 'totalSales'
    },
    {
      title: 'Ovaj mjesec',
      dataIndex: 'thisMonthSales',
      key: 'thisMonthSales'
    },
    {
      title: 'Ukupni profit',
      dataIndex: 'totalProfit',
      key: 'totalProfit',
      render: (profit) => (
        <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>
          €{(profit || 0).toLocaleString()}
        </Text>
      )
    },
    {
      title: 'Prosj. profit',
      dataIndex: 'averageProfit',
      key: 'averageProfit',
      render: (avg) => `€${Math.round(avg || 0).toLocaleString()}`
    }
  ];

  return (
    <div style={{ padding: window.innerWidth < 768 ? '16px' : '24px' }}>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: '20px' }}>
        <Col xs={24} sm={12} md={16}>
          <Title level={2} style={{ margin: 0, fontSize: window.innerWidth < 768 ? '20px' : '32px' }}>Nadzorna ploča prodaje</Title>
          <Text type="secondary">Pregled performansi prodaje i nedavnih aktivnosti</Text>
        </Col>
        <Col xs={24} sm={12} md={8} style={{ textAlign: window.innerWidth < 768 ? 'left' : 'right', marginTop: window.innerWidth < 768 ? '16px' : '0' }}>
          <Space wrap size={[8, 8]}>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => navigate('/sales/create')}
              size={window.innerWidth < 768 ? 'small' : 'middle'}
            >
              {window.innerWidth < 576 ? 'Stvori' : 'Stvori prodaju'}
            </Button>
            <Button 
              icon={<EyeOutlined />}
              onClick={() => navigate('/sales/history')}
              size={window.innerWidth < 768 ? 'small' : 'middle'}
            >
              {window.innerWidth < 576 ? 'Sve' : 'Prikaži sve prodaje'}
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Metrics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Današnje prodaje"
              value={todayMetrics.totalSales || 0}
              prefix={<CarOutlined />}
              suffix="vozila"
            />
            <Text type="secondary" style={{ fontSize: '12px' }}>
              Profit: €{(todayMetrics.totalProfit || 0).toLocaleString()}
            </Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Ovaj mjesec"
              value={monthMetrics.totalSales || 0}
              prefix={<CarOutlined />}
              suffix="vozila"
            />
            <Text type="secondary" style={{ fontSize: '12px' }}>
              Profit: €{(monthMetrics.totalProfit || 0).toLocaleString()}
            </Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Ukupno prodano"
              value={totalAnalytics?.totalSales || 0}
              prefix={<CarOutlined />}
              suffix="vozila"
            />
            <Text type="secondary" style={{ fontSize: '12px' }}>
              Ukupan broj prodanih vozila
            </Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Ukupni profit"
              value={totalAnalytics?.totalProfit || 0}
              prefix={<DollarOutlined />}
              formatter={(value) => `€${(value || 0).toLocaleString()}`}
            />
            <Text type="secondary" style={{ fontSize: '12px' }}>
              Prosj.: €{Math.round(totalAnalytics?.averageProfit || 0).toLocaleString()}/prodaja
            </Text>
          </Card>
        </Col>
      </Row>

      {/* Content Grid */}
      <Row gutter={[16, 24]}>
        {/* Recent Sales */}
        <Col xs={24} xl={14}>
          <Card 
            title={
              <Space>
                <CalendarOutlined />
                Nedavne prodaje
              </Space>
            }
            extra={
              <Button 
                type="link" 
                onClick={() => navigate('/sales/history')}
              >
                Prikaži sve
              </Button>
            }
          >
            <Table
              dataSource={recentSales}
              columns={recentSalesColumns}
              rowKey="id"
              pagination={false}
              loading={loading}
              size="small"
              scroll={{ x: 600, y: window.innerWidth < 768 ? 300 : undefined }}
            />
          </Card>
        </Col>

        {/* Top Performers */}
        <Col xs={24} xl={10}>
          <Card 
            title={
              <Space>
                <TrophyOutlined />
                Najbolji prodavači
              </Space>
            }
            extra={
              <Button 
                type="link"
                onClick={() => navigate('/sales/analytics')}
              >
                Prikaži analitiku
              </Button>
            }
          >
            <Table
              dataSource={topEmployees}
              columns={employeeColumns}
              rowKey="id"
              pagination={false}
              loading={loading}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      {/* Quick Stats */}
      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        <Col span={24}>
          <Card title="Brzi uvidi">
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '16px' }}>
                  <Text type="secondary">Prosječna cijena prodaje</Text><br/>
                  <Text strong style={{ fontSize: '20px' }}>
                    €{recentSales.length > 0 ? 
                      Math.round(recentSales.reduce((sum, sale) => sum + (sale.salePrice || 0), 0) / recentSales.length || 0).toLocaleString() : 
                      '0'
                    }
                  </Text>
                </div>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '16px' }}>
                  <Text type="secondary">Najbolja profitna marža</Text><br/>
                  <Text strong style={{ fontSize: '20px', color: '#52c41a' }}>
                    {recentSales.length > 0 ? 
                      Math.max(...recentSales.map(sale => (((sale.profit || 0) / (sale.salePrice || 1)) * 100) || 0)).toFixed(1) : 
                      '0'
                    }%
                  </Text>
                </div>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '16px' }}>
                  <Text type="secondary">Aktivni prodavači</Text><br/>
                  <Text strong style={{ fontSize: '20px' }}>
                    {topEmployees.filter(emp => emp.thisMonthSales > 0).length}
                  </Text>
                </div>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};