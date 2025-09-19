import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Table,
  Row,
  Col,
  Input,
  DatePicker,
  Select,
  Button,
  Space,
  Typography,
  Tag,
  Statistic,
  Divider
} from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  ExportOutlined,
  PlusOutlined,
  CalendarOutlined,
  DollarOutlined,
  CarOutlined
} from '@ant-design/icons';
import { useGetSalesQuery } from '@/services/salesApi';
import { useGetUsersQuery } from '@/services/userApi';
import { useGetCustomersQuery } from '@/services/customerApi';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

export const SalesHistory = () => {
  const navigate = useNavigate();
  
  // RTK Query hooks
  const { data: sales, isLoading: salesLoading } = useGetSalesQuery();
  const { data: users, isLoading: usersLoading } = useGetUsersQuery();
  const { data: customers, isLoading: customersLoading } = useGetCustomersQuery();
  
  const [filteredSales, setFilteredSales] = useState([]);
  
  const loading = salesLoading || usersLoading || customersLoading;
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [dateRange, setDateRange] = useState(null);
  const [profitRange, setProfitRange] = useState('all');

  useEffect(() => {
    if (sales) {
      setFilteredSales(sales);
    }
  }, [sales]);

  useEffect(() => {
    applyFilters();
  }, [sales, searchQuery, selectedEmployee, selectedCustomer, dateRange, profitRange]);

  // Remove loadData function as we're using RTK Query

  const applyFilters = () => {
    if (!sales) return;
    let filtered = [...sales];

    // Search filter (customer name, car, or employee)
    if (searchQuery) {
      filtered = filtered.filter(sale =>
        sale.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        `${sale.car?.year} ${sale.car?.brand} ${sale.car?.model}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sale.employeeName?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Employee filter
    if (selectedEmployee) {
      filtered = filtered.filter(sale => sale.employeeId === selectedEmployee);
    }

    // Customer filter
    if (selectedCustomer) {
      filtered = filtered.filter(sale => sale.customerId === selectedCustomer);
    }

    // Date range filter
    if (dateRange && dateRange.length === 2) {
      filtered = filtered.filter(sale => {
        const saleDate = dayjs(sale.saleDate);
        return saleDate.isAfter(dateRange[0].startOf('day')) && 
               saleDate.isBefore(dateRange[1].endOf('day'));
      });
    }

    // Profit range filter
    if (profitRange !== 'all') {
      filtered = filtered.filter(sale => {
        switch (profitRange) {
          case 'high': return sale.profit >= 10000;
          case 'medium': return sale.profit >= 5000 && sale.profit < 10000;
          case 'low': return sale.profit >= 0 && sale.profit < 5000;
          case 'negative': return sale.profit < 0;
          default: return true;
        }
      });
    }

    setFilteredSales(filtered);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedEmployee(null);
    setSelectedCustomer(null);
    setDateRange(null);
    setProfitRange('all');
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'saleDate',
      key: 'saleDate',
      sorter: (a, b) => new Date(b.saleDate) - new Date(a.saleDate),
      render: (date) => dayjs(date).format('MM/DD/YYYY'),
      width: 100
    },
    {
      title: 'Car',
      key: 'car',
      render: (_, record) => (
        <div>
          <Text strong>
            {record.car?.year} {record.car?.brand} {record.car?.model}
          </Text><br/>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.car?.color} • {record.car?.mileage?.toLocaleString() || 'N/A'} mi
          </Text>
        </div>
      ),
      width: 180
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_, record) => (
        <div>
          <Text>{record.customer?.name || 'Nepoznat'}</Text><br/>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.customer?.phone || ''}
          </Text>
        </div>
      ),
      width: 150
    },
    {
      title: 'Salesperson',
      key: 'employee',
      render: (_, record) => (
        <div>
          <Text>{record.employeeName || 'Nepoznat'}</Text><br/>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.dealershipName}
          </Text>
        </div>
      ),
      width: 150
    },
    {
      title: 'Sale Price',
      dataIndex: 'salePrice',
      key: 'salePrice',
      sorter: (a, b) => a.salePrice - b.salePrice,
      render: (price) => (
        <Text strong>€{(price || 0).toLocaleString()}</Text>
      ),
      width: 120
    },
    {
      title: 'Cost',
      key: 'cost',
      render: (_, record) => (
        <Text type="secondary">€{record.car?.costPrice?.toLocaleString() || 'N/A'}</Text>
      ),
      width: 100
    },
    {
      title: 'Profit',
      dataIndex: 'profit',
      key: 'profit',
      sorter: (a, b) => a.profit - b.profit,
      render: (profit) => {
        const margin = profit > 0 ? ((profit / (profit + profit)) * 100).toFixed(1) : 0;
        return (
          <div>
            <Text 
              style={{ 
                color: profit >= 0 ? '#52c41a' : '#ff4d4f', 
                fontWeight: 'bold',
                fontSize: '14px'
              }}
            >
              €{(profit || 0).toLocaleString()}
            </Text><br/>
            <Text type="secondary" style={{ fontSize: '11px' }}>
              {((profit / (profit + Math.abs(profit))) * 100).toFixed(1)}% margin
            </Text>
          </div>
        );
      },
      width: 120
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => {
        const profitLevel = record.profit >= 10000 ? 'excellent' : 
                           record.profit >= 5000 ? 'good' : 
                           record.profit >= 0 ? 'fair' : 'loss';
        
        const colors = {
          excellent: 'success',
          good: 'processing',
          fair: 'warning',
          loss: 'error'
        };
        
        const labels = {
          excellent: 'High Profit',
          good: 'Good Profit',
          fair: 'Fair Profit',
          loss: 'Loss'
        };
        
        return <Tag color={colors[profitLevel]}>{labels[profitLevel]}</Tag>;
      },
      width: 100
    }
  ];

  // Calculate summary stats for filtered data
  const totalSales = filteredSales.length;
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.salePrice, 0);
  const totalProfit = filteredSales.reduce((sum, sale) => sum + sale.profit, 0);
  const averageProfit = totalSales > 0 ? totalProfit / totalSales : 0;

  return (
    <div style={{ padding: window.innerWidth < 768 ? '16px' : '24px' }}>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: '24px' }}>
        <Col>
          <Title level={2} style={{ margin: 0 }}>Sales History</Title>
          <Text type="secondary">Complete record of all sales transactions</Text>
        </Col>
        <Col>
          <Space>
            <Button icon={<ExportOutlined />}>Export Data</Button>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => navigate('/sales/create')}
            >
              Create Sale
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Summary Stats */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title="Ukupno prodano"
              value={totalSales}
              prefix={<CarOutlined />}
              suffix="transactions"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title="Ukupni prihod"
              value={totalRevenue}
              prefix={<DollarOutlined />}
              formatter={value => `€${(value || 0).toLocaleString()}`}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title="Ukupni profit"
              value={totalProfit}
              prefix={<DollarOutlined />}
              formatter={value => `€${(value || 0).toLocaleString()}`}
              valueStyle={{ color: totalProfit >= 0 ? '#3f8600' : '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic
              title="Prosj. profit"
              value={averageProfit}
              prefix={<DollarOutlined />}
              formatter={value => `€${Math.round(value || 0).toLocaleString()}`}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card 
        title={
          <Space>
            <FilterOutlined />
            Filters
          </Space>
        }
        size="small"
        style={{ marginBottom: '16px' }}
      >
        <Row gutter={16}>
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="Search by customer, car, or employee..."
              prefix={<SearchOutlined />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={4}>
            <Select
              placeholder="Employee"
              value={selectedEmployee}
              onChange={setSelectedEmployee}
              allowClear
              style={{ width: '100%' }}
            >
              {(users || []).map(user => (
                <Option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={4}>
            <Select
              placeholder="Customer"
              value={selectedCustomer}
              onChange={setSelectedCustomer}
              allowClear
              style={{ width: '100%' }}
              showSearch
              filterOption={(input, option) =>
                option.children.toLowerCase().includes(input.toLowerCase())
              }
            >
              {(customers || []).map(customer => (
                <Option key={customer.id} value={customer.id}>
                  {customer.name}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={5}>
            <RangePicker
              value={dateRange}
              onChange={setDateRange}
              style={{ width: '100%' }}
              placeholder={['Start Date', 'End Date']}
            />
          </Col>
          <Col xs={24} sm={3}>
            <Select
              placeholder="Profit Range"
              value={profitRange}
              onChange={setProfitRange}
              style={{ width: '100%' }}
            >
              <Option value="all">All Profits</Option>
              <Option value="high">High ($10k+)</Option>
              <Option value="medium">Medium ($5k-10k)</Option>
              <Option value="low">Low ($0-5k)</Option>
              <Option value="negative">Loss (Negative)</Option>
            </Select>
          </Col>
          <Col xs={24} sm={2}>
            <Button onClick={clearFilters} style={{ width: '100%' }}>
              Clear
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Sales Table */}
      <Card>
        <Table
          dataSource={filteredSales}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} od ${total} prodaja (${totalSales} filtrirano)`
          }}
          scroll={{ x: 1200 }}
          size="small"
        />
      </Card>
    </div>
  );
};