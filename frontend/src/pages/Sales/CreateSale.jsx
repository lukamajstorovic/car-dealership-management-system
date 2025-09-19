import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Form,
  Select,
  Input,
  InputNumber,
  Button,
  Divider,
  Row,
  Col,
  Typography,
  message,
  Space,
  Alert,
  Modal,
  Table
} from 'antd';
import { PlusOutlined, SearchOutlined, DollarOutlined, UserOutlined } from '@ant-design/icons';
import { useGetAvailableCarsQuery } from '@/services/carApi';
import { useGetCustomersQuery, useSearchCustomersQuery, useCreateCustomerMutation } from '@/services/customerApi';
import { useCreateSaleMutation } from '@/services/salesApi';
import { useGetDealershipsQuery } from '@/services/dealershipApi';
import { useAuth } from '@/hooks/useAuth';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

export const CreateSale = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form] = Form.useForm();
  
  // RTK Query hooks - filter cars by user's dealership
  const { data: availableCars, isLoading: carsLoading } = useGetAvailableCarsQuery(
    user?.dealershipId ? { dealershipId: user.dealershipId } : undefined
  );
  const { data: allCustomers, isLoading: customersLoading } = useGetCustomersQuery();
  const { data: dealerships } = useGetDealershipsQuery();
  const [createSale, { isLoading: createSaleLoading }] = useCreateSaleMutation();
  const [createCustomer] = useCreateCustomerMutation();
  
  const [selectedCar, setSelectedCar] = useState(null);
  const [salePrice, setSalePrice] = useState(0);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [customerSearchVisible, setCustomerSearchVisible] = useState(false);
  const [filteredCustomers, setFilteredCustomers] = useState([]);

  useEffect(() => {
    if (allCustomers) {
      setFilteredCustomers(allCustomers);
    }
  }, [allCustomers]);

  // Remove loadData function as we're using RTK Query

  const handleCarSelect = (carId) => {
    const car = availableCars?.find(c => c.id === carId);
    setSelectedCar(car);
    if (car && salePrice > 0) {
      // Auto-calculate profit when car changes
      setSalePrice(salePrice);
    }
  };

  const handleSalePriceChange = (price) => {
    setSalePrice(price || 0);
  };

  const calculateProfit = () => {
    if (!selectedCar || !salePrice) return 0;
    return salePrice - selectedCar.costPrice;
  };

  const searchCustomers = (query) => {
    if (!query || query.length < 2) {
      setFilteredCustomers(allCustomers || []);
      return;
    }
    
    const filtered = (allCustomers || []).filter(customer => 
      customer.name?.toLowerCase().includes(query.toLowerCase()) ||
      customer.phone?.includes(query) ||
      customer.email?.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredCustomers(filtered);
  };

  const handleCustomerSearch = () => {
    setCustomerSearchVisible(true);
    setFilteredCustomers(allCustomers || []);
  };

  const selectCustomer = (customer) => {
    form.setFieldsValue({
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone,
      customerEmail: customer.email
    });
    setCustomerSearchVisible(false);
    setShowNewCustomer(false);
  };

  const handleSubmit = async (values) => {
    if (!selectedCar) {
      message.error('Molimo odaberite vozilo');
      return;
    }

    if (!user || !user.id) {
      message.error('Korisnik nije autentificiran');
      return;
    }

    try {
      let customerId = values.customerId;
      
      // Create new customer if needed
      if (!customerId && showNewCustomer) {
        const newCustomerData = {
          name: values.customerName,
          phone: values.customerPhone,
          email: values.customerEmail,
          address: values.customerAddress
        };
        
        const customerResult = await createCustomer(newCustomerData).unwrap();
        customerId = customerResult.id;
      }
      
      // Get user's dealership (use first dealership if admin, or user's dealership)
      const dealershipId = selectedCar.dealershipId || (dealerships && dealerships[0]?.id);
      
      const saleData = {
        carId: values.carId,
        customerId: customerId,
        employeeId: user.id,
        dealershipId: dealershipId,
        salePrice: values.salePrice,
        saleDate: new Date().toISOString().split('T')[0] // Today's date
      };

      await createSale(saleData).unwrap();
      message.success('Prodaja uspješno stvorena!');
      navigate('/sales');
    } catch (error) {
      console.error('Sale creation error:', error);
      message.error(error?.data?.message || 'Neuspjeh pri stvaranju prodaje');
    }
  };

  const profit = calculateProfit();
  const profitMargin = salePrice > 0 ? ((profit / salePrice) * 100).toFixed(1) : 0;

  const customerColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone'
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email'
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button type="link" onClick={() => selectCustomer(record)}>
          Select
        </Button>
      )
    }
  ];

  return (
    <div style={{ padding: window.innerWidth < 768 ? '16px' : '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <Title level={2} style={{ fontSize: window.innerWidth < 768 ? '20px' : '32px' }}>Stvori novu prodaju</Title>
      
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
      >
        <Row gutter={[16, 16]}>
          {/* Car Selection */}
          <Col span={24}>
            <Card title="Odabir vozila" style={{ marginBottom: '24px' }}>
              <Form.Item
                name="carId"
                label="Odaberite vozilo"
                rules={[{ required: true, message: 'Please select a car' }]}
              >
                <Select
                  placeholder="Odaberite vozilo za prodaju"
                  onChange={handleCarSelect}
                  showSearch
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {(availableCars || []).map(car => (
                    <Option key={car.id} value={car.id}>
                      {car.year} {car.brand} {car.model} - {car.color} | €{car.costPrice?.toLocaleString() || 'N/A'} cost
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              {selectedCar && (
                <Alert
                  message="Detalji vozila"
                  description={
                    <div>
                      <Text strong>Cost Price: €{selectedCar.costPrice?.toLocaleString() || 'N/A'}</Text><br/>
                      <Text>Mileage: {selectedCar.mileage?.toLocaleString() || 'N/A'} miles</Text><br/>
                      <Text type="secondary">Nabavljeno: {selectedCar.dateAcquired}</Text>
                    </div>
                  }
                  type="info"
                  showIcon
                  style={{ marginTop: '12px' }}
                />
              )}
            </Card>
          </Col>

          {/* Sale Price */}
          <Col span={24}>
            <Card title="Prodajna cijena" style={{ marginBottom: '24px' }}>
              <Row gutter={16} align="middle">
                <Col xs={24} md={8}>
                  <Form.Item
                    name="salePrice"
                    label="Prodajna cijena (€)"
                    rules={[
                      { required: true, message: 'Please enter sale price' },
                      { type: 'number', min: 1, message: 'Sale price must be greater than 0' }
                    ]}
                  >
                    <InputNumber
                      style={{ width: '100%' }}
                      formatter={value => `€ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={value => value.replace(/€\s?|(,*)/g, '')}
                      onChange={handleSalePriceChange}
                      placeholder="Unesite prodajnu cijenu"
                    />
                  </Form.Item>
                </Col>
                
                {selectedCar && salePrice > 0 && (
                  <Col xs={24} md={16}>
                    <div style={{ 
                      background: profit >= 0 ? '#f6ffed' : '#fff2f0',
                      border: `1px solid ${profit >= 0 ? '#b7eb8f' : '#ffb3b3'}`,
                      borderRadius: '6px',
                      padding: '16px',
                      marginTop: '32px'
                    }}>
                      <Space size="large">
                        <div>
                          <Text type="secondary">Profit:</Text><br/>
                          <Text strong style={{ fontSize: '18px', color: profit >= 0 ? '#52c41a' : '#ff4d4f' }}>
                            €{(profit || 0).toLocaleString()}
                          </Text>
                        </div>
                        <div>
                          <Text type="secondary">Marža:</Text><br/>
                          <Text strong style={{ fontSize: '18px', color: profit >= 0 ? '#52c41a' : '#ff4d4f' }}>
                            {profitMargin}%
                          </Text>
                        </div>
                        <div>
                          <Text type="secondary">Trošak:</Text><br/>
                          <Text>€{selectedCar.costPrice?.toLocaleString() || 'N/A'}</Text>
                        </div>
                      </Space>
                    </div>
                  </Col>
                )}
              </Row>
            </Card>
          </Col>

          {/* Salesperson Info */}
          <Col xs={24} md={12}>
            <Card title="Prodavač" style={{ marginBottom: '24px' }}>
              <div style={{
                padding: '16px',
                display: 'flex',
                alignItems: 'center'
              }}>
                <UserOutlined style={{ 
                  fontSize: '18px', 
                  color: '#1890ff',
                  marginRight: '12px'
                }} />
                <div>
                  <Text strong style={{ fontSize: '16px' }}>
                    {user?.fullName || 'Current User'}
                  </Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: '13px' }}>
                    {user?.role || 'Prodavač'} • Trenutno prijavljen
                  </Text>
                </div>
              </div>
            </Card>
          </Col>

          {/* Customer */}
          <Col xs={24} md={12}>
            <Card 
              title="Kupac" 
              extra={
                <Space>
                  <Button 
                    icon={<SearchOutlined />} 
                    onClick={handleCustomerSearch}
                  >
                    Pretraži postojeće
                  </Button>
                  <Button 
                    type="dashed" 
                    icon={<PlusOutlined />}
                    onClick={() => setShowNewCustomer(true)}
                  >
                    Dodaj novo
                  </Button>
                </Space>
              }
              style={{ marginBottom: '24px' }}
            >
              <Form.Item name="customerId" style={{ display: 'none' }}>
                <Input />
              </Form.Item>

              {!showNewCustomer ? (
                <div>
                  <Form.Item name="customerName" label="Ime kupca">
                    <Input placeholder="Prvo pretraži ili odaberi kupca" disabled />
                  </Form.Item>
                  <Form.Item name="customerPhone" label="Phone">
                    <Input disabled />
                  </Form.Item>
                  <Form.Item name="customerEmail" label="Email">
                    <Input disabled />
                  </Form.Item>
                </div>
              ) : (
                <div>
                  <Form.Item
                    name="customerName"
                    label="Customer Name"
                    rules={[{ required: true, message: 'Please enter customer name' }]}
                  >
                    <Input placeholder="Enter customer name" />
                  </Form.Item>
                  <Form.Item
                    name="customerPhone"
                    label="Phone Number"
                    rules={[{ required: true, message: 'Please enter phone number' }]}
                  >
                    <Input placeholder="Enter phone number" />
                  </Form.Item>
                  <Form.Item
                    name="customerEmail"
                    label="Email"
                    rules={[
                      { required: true, message: 'Please enter email' },
                      { type: 'email', message: 'Please enter a valid email' }
                    ]}
                  >
                    <Input placeholder="Enter email address" />
                  </Form.Item>
                  <Form.Item
                    name="customerAddress"
                    label="Address"
                    rules={[{ required: true, message: 'Please enter address' }]}
                  >
                    <TextArea rows={2} placeholder="Enter full address" />
                  </Form.Item>
                </div>
              )}
            </Card>
          </Col>
        </Row>

        <Row justify="end" style={{ marginTop: '24px' }}>
          <Space>
            <Button onClick={() => navigate('/sales')}>
              Odustani
            </Button>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={createSaleLoading}
              icon={<DollarOutlined />}
            >
              Stvori prodaju
            </Button>
          </Space>
        </Row>
      </Form>

      {/* Customer Search Modal */}
      <Modal
        title="Odaberi kupca"
        open={customerSearchVisible}
        onCancel={() => setCustomerSearchVisible(false)}
        footer={null}
        width={window.innerWidth < 768 ? '90%' : 800}
      >
        <Input.Search
          placeholder="Search customers by name, phone, or email..."
          onChange={(e) => searchCustomers(e.target.value)}
          style={{ marginBottom: '16px' }}
          allowClear
        />
        <Table
          dataSource={filteredCustomers}
          columns={customerColumns}
          rowKey="id"
          pagination={{ pageSize: window.innerWidth < 768 ? 5 : 10 }}
          size={window.innerWidth < 768 ? 'small' : 'middle'}
          scroll={{ x: window.innerWidth < 768 ? 600 : undefined }}
          loading={customersLoading}
        />
      </Modal>
    </div>
  );
};