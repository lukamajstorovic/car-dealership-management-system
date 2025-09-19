import React, { useState, useEffect } from 'react';
import { Card, Form, DatePicker, Input, Button, message, Typography, Space, Alert, Divider } from 'antd';
import { ArrowLeftOutlined, CalendarOutlined, SaveOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES, API_BASE_URL } from '@/utils/constants';
import { mockLeaveRequestApi } from '@/services/mockLeaveRequestApi';
import dayjs from 'dayjs';
import '@/styles/responsive.css';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { TextArea } = Input;

export const CreateLeaveRequest = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [leaveSummary, setLeaveSummary] = useState({});
  const [selectedDates, setSelectedDates] = useState(null);
  const [calculatedDays, setCalculatedDays] = useState(0);

  useEffect(() => {
    fetchLeaveSummary();
  }, []);

  useEffect(() => {
    if (selectedDates && selectedDates[0] && selectedDates[1]) {
      const startDate = dayjs(selectedDates[0]);
      const endDate = dayjs(selectedDates[1]);
      const totalDays = endDate.diff(startDate, 'day') + 1;
      setCalculatedDays(totalDays);
    } else {
      setCalculatedDays(0);
    }
  }, [selectedDates]);

  const fetchLeaveSummary = async () => {
    try {
      // Use mock data for demonstration
      const data = await mockLeaveRequestApi.getLeaveSummary();
      setLeaveSummary(data);
      
      /*
      // Real API call (commented out for demo)
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/leave-requests/leave-summary`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setLeaveSummary(data);
      }
      */
    } catch (error) {
      console.error('Error fetching leave summary:', error);
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const requestData = {
        startDate: dayjs(values.dateRange[0]).format('YYYY-MM-DD'),
        endDate: dayjs(values.dateRange[1]).format('YYYY-MM-DD'),
        requestReason: values.requestReason || ''
      };

      // Use mock data for demonstration
      await mockLeaveRequestApi.createLeaveRequest(requestData);
      message.success('Zahtjev za godišnji odmor uspješno poslan!');
      navigate(ROUTES.LEAVE_REQUESTS);
      
      /*
      // Real API call (commented out for demo)
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/leave-requests`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });

      if (response.ok) {
        message.success('Zahtjev za godišnji odmor uspješno poslan!');
        navigate(ROUTES.LEAVE_REQUESTS);
      } else {
        const errorData = await response.json();
        message.error(errorData.message || 'Greška pri slanju zahtjeva');
      }
      */
    } catch (error) {
      console.error('Error creating leave request:', error);
      message.error('Greška pri slanju zahtjeva');
    } finally {
      setLoading(false);
    }
  };

  const disabledDate = (current) => {
    // Disable past dates and weekends if needed
    return current && current < dayjs().startOf('day');
  };

  const validateDateRange = (_, value) => {
    if (!value || !value[0] || !value[1]) {
      return Promise.reject(new Error('Molimo odaberite razdoblje odmora'));
    }

    const startDate = dayjs(value[0]);
    const endDate = dayjs(value[1]);
    const totalDays = endDate.diff(startDate, 'day') + 1;

    if (totalDays > (leaveSummary.remainingLeaveDays || 0)) {
      return Promise.reject(
        new Error(`Nemate dovoljno dana godišnjeg odmora. Preostalo vam je ${leaveSummary.remainingLeaveDays || 0} dana.`)
      );
    }

    return Promise.resolve();
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Space>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(ROUTES.LEAVE_REQUESTS)}
          >
            Povratak na popis
          </Button>
        </Space>
        <Title level={2}>Novi zahtjev za godišnji odmor</Title>
      </div>

      <div style={{ 
        display: 'flex', 
        gap: 24,
        flexDirection: window.innerWidth < 992 ? 'column' : 'row'
      }}>
        {/* Form */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <Card>
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              requiredMark={false}
            >
              <Form.Item
                label="Razdoblje odmora"
                name="dateRange"
                rules={[
                  { required: true, message: 'Molimo odaberite razdoblje odmora' },
                  { validator: validateDateRange }
                ]}
              >
                <RangePicker
                  style={{ width: '100%' }}
                  placeholder={['Datum početka', 'Datum kraja']}
                  disabledDate={disabledDate}
                  onChange={(dates) => setSelectedDates(dates)}
                />
              </Form.Item>

              {calculatedDays > 0 && (
                <Alert
                  message={`Odabrano razdoblje: ${calculatedDays} ${calculatedDays === 1 ? 'dan' : 'dana'}`}
                  type="info"
                  style={{ marginBottom: 16 }}
                />
              )}

              <Form.Item
                label="Razlog zahtjeva (neobavezno)"
                name="requestReason"
              >
                <TextArea
                  rows={4}
                  placeholder="Opišite razlog za godišnji odmor (npr. obiteljska obveza, odmor, liječenje...)"
                  maxLength={500}
                  showCount
                />
              </Form.Item>

              <Form.Item>
                <Space direction={window.innerWidth < 576 ? 'vertical' : 'horizontal'} style={{ width: '100%' }}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    icon={<SaveOutlined />}
                    size="large"
                    style={{ width: window.innerWidth < 576 ? '100%' : 'auto' }}
                  >
                    Pošalji zahtjev
                  </Button>
                  <Button
                    onClick={() => navigate(ROUTES.LEAVE_REQUESTS)}
                    size="large"
                    style={{ width: window.innerWidth < 576 ? '100%' : 'auto' }}
                  >
                    Odustani
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </div>

        {/* Summary Sidebar */}
        <div style={{ 
          width: window.innerWidth < 992 ? '100%' : 300,
          minWidth: window.innerWidth < 992 ? 'auto' : 300
        }}>
          <Card title="Pregled godišnjeg odmora" size="small">
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <div>
                <Text type="secondary">Ukupno dana u godini</Text>
                <div style={{ fontSize: 20, fontWeight: 'bold', color: '#1890ff' }}>
                  {leaveSummary.totalLeaveDays || 0} dana
                </div>
              </div>

              <Divider style={{ margin: '8px 0' }} />

              <div>
                <Text type="secondary">Već iskorišteno</Text>
                <div style={{ fontSize: 18, fontWeight: 'bold', color: '#ff4d4f' }}>
                  {leaveSummary.usedLeaveDays || 0} dana
                </div>
              </div>

              <div>
                <Text type="secondary">Preostalo</Text>
                <div style={{ fontSize: 18, fontWeight: 'bold', color: '#52c41a' }}>
                  {leaveSummary.remainingLeaveDays || 0} dana
                </div>
              </div>

              {calculatedDays > 0 && (
                <>
                  <Divider style={{ margin: '8px 0' }} />
                  <div>
                    <Text type="secondary">Ovaj zahtjev</Text>
                    <div style={{ fontSize: 18, fontWeight: 'bold', color: '#fa8c16' }}>
                      {calculatedDays} {calculatedDays === 1 ? 'dan' : 'dana'}
                    </div>
                  </div>

                  <div>
                    <Text type="secondary">Ostatak nakon ovog zahtjeva</Text>
                    <div style={{ 
                      fontSize: 18, 
                      fontWeight: 'bold', 
                      color: (leaveSummary.remainingLeaveDays || 0) - calculatedDays >= 0 ? '#52c41a' : '#ff4d4f'
                    }}>
                      {(leaveSummary.remainingLeaveDays || 0) - calculatedDays} dana
                    </div>
                  </div>
                </>
              )}
            </Space>
          </Card>

          {window.innerWidth > 992 && (
            <Card title="Korisne informacije" size="small" style={{ marginTop: 16 }}>
              <Space direction="vertical" size="small">
                <Text type="secondary" style={{ fontSize: 12 }}>
                  • Zahtjevi se mogu poslati samo za buduće datume
                </Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  • Odobravanje zahtjeva ovisi o vašem nadređenom
                </Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  • Možete pratiti status zahtjeva na glavnoj stranici
                </Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  • U slučaju odbijanja dobit ćete obavještenje s razlogom
                </Text>
              </Space>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};