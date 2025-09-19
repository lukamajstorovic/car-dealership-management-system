import React, { useState, useEffect } from 'react';
import { Card, Button, Tag, Space, Typography, Divider, Alert, Modal, Input, message, Descriptions, Timeline } from 'antd';
import { ArrowLeftOutlined, CheckOutlined, CloseOutlined, CalendarOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types';
import { ROUTES, API_BASE_URL } from '@/utils/constants';
import { mockLeaveRequestApi } from '@/services/mockLeaveRequestApi';
import dayjs from 'dayjs';
import '@/styles/responsive.css';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

export const LeaveRequestDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, hasRole } = useAuth();
  const [leaveRequest, setLeaveRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchLeaveRequestDetails();
  }, [id]);

  const fetchLeaveRequestDetails = async () => {
    setLoading(true);
    try {
      // Use mock data for demonstration
      const data = await mockLeaveRequestApi.getLeaveRequestById(id);
      setLeaveRequest(data);
      
      /*
      // Real API call (commented out for demo)
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/leave-requests/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setLeaveRequest(data);
      } else if (response.status === 404) {
        message.error('Zahtjev za godišnji odmor nije pronađen');
        navigate(ROUTES.LEAVE_REQUESTS);
      } else {
        message.error('Greška pri dohvaćanju detalja zahtjeva');
      }
      */
    } catch (error) {
      console.error('Error fetching leave request details:', error);
      message.error('Zahtjev za godišnji odmor nije pronađen');
      navigate(ROUTES.LEAVE_REQUESTS);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    setActionLoading(true);
    try {
      // Use mock data for demonstration
      await mockLeaveRequestApi.approveLeaveRequest(id);
      message.success('Zahtjev uspješno odobren');
      fetchLeaveRequestDetails();
      
      /*
      // Real API call (commented out for demo)
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/leave-requests/${id}/approve`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        message.success('Zahtjev uspješno odobren');
        fetchLeaveRequestDetails();
      } else {
        message.error('Greška pri odobravanju zahtjeva');
      }
      */
    } catch (error) {
      console.error('Error approving request:', error);
      message.error('Greška pri odobravanju zahtjeva');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      message.error('Molimo unesite razlog odbijanja');
      return;
    }

    setActionLoading(true);
    try {
      // Use mock data for demonstration
      await mockLeaveRequestApi.denyLeaveRequest(id, rejectionReason);
      message.success('Zahtjev uspješno odbačen');
      setRejectModalVisible(false);
      setRejectionReason('');
      fetchLeaveRequestDetails();
      
      /*
      // Real API call (commented out for demo)
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/leave-requests/${id}/deny`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rejectionReason })
      });

      if (response.ok) {
        message.success('Zahtjev uspješno odbačen');
        setRejectModalVisible(false);
        setRejectionReason('');
        fetchLeaveRequestDetails();
      } else {
        message.error('Greška pri odbacivanju zahtjeva');
      }
      */
    } catch (error) {
      console.error('Error rejecting request:', error);
      message.error('Greška pri odbacivanju zahtjeva');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusTag = (status) => {
    const statusConfig = {
      PENDING: { color: 'orange', text: 'Na čekanju' },
      APPROVED: { color: 'green', text: 'Odobreno' },
      DENIED: { color: 'red', text: 'Odbačeno' }
    };
    
    const config = statusConfig[status] || { color: 'default', text: status };
    return <Tag color={config.color} style={{ fontSize: 14, padding: '4px 12px' }}>{config.text}</Tag>;
  };

  const getDaysFromToday = (date) => {
    const today = dayjs();
    const targetDate = dayjs(date);
    const diffDays = targetDate.diff(today, 'day');
    
    if (diffDays > 0) {
      return `Za ${diffDays} dana`;
    } else if (diffDays === 0) {
      return 'Danas';
    } else {
      return `Prije ${Math.abs(diffDays)} dana`;
    }
  };

  const canApproveRequest = () => {
    if (!leaveRequest || leaveRequest.status !== 'PENDING') return false;
    if (leaveRequest.requester.id === user.id) return false;
    
    return hasRole(Role.ADMIN) || 
           hasRole(Role.REGIONAL_MANAGER) || 
           hasRole(Role.DEALERSHIP_MANAGER);
  };

  const getTimelineItems = () => {
    const items = [
      {
        color: 'blue',
        children: (
          <div>
            <Text strong>Zahtjev poslan</Text>
            <br />
            <Text type="secondary">
              {dayjs(leaveRequest.requestedAt).format('DD.MM.YYYY u HH:mm')}
            </Text>
            <br />
            <Text type="secondary">{getDaysFromToday(leaveRequest.requestedAt)}</Text>
          </div>
        )
      }
    ];

    if (leaveRequest.status === 'APPROVED') {
      items.push({
        color: 'green',
        children: (
          <div>
            <Text strong>Zahtjev odobren</Text>
            <br />
            <Text type="secondary">
              {leaveRequest.approvedBy?.fullName} - {dayjs(leaveRequest.respondedAt).format('DD.MM.YYYY u HH:mm')}
            </Text>
            <br />
            <Text type="secondary">{getDaysFromToday(leaveRequest.respondedAt)}</Text>
          </div>
        )
      });
    } else if (leaveRequest.status === 'DENIED') {
      items.push({
        color: 'red',
        children: (
          <div>
            <Text strong>Zahtjev odbačen</Text>
            <br />
            <Text type="secondary">
              {leaveRequest.approvedBy?.fullName} - {dayjs(leaveRequest.respondedAt).format('DD.MM.YYYY u HH:mm')}
            </Text>
            <br />
            <Text type="secondary">{getDaysFromToday(leaveRequest.respondedAt)}</Text>
          </div>
        )
      });
    }

    return items;
  };

  if (loading) {
    return (
      <Card loading={true}>
        <div style={{ height: 200 }} />
      </Card>
    );
  }

  if (!leaveRequest) {
    return (
      <Card>
        <Text>Zahtjev nije pronađen</Text>
      </Card>
    );
  }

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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={2}>Detalji zahtjeva za godišnji odmor</Title>
          <div>{getStatusTag(leaveRequest.status)}</div>
        </div>
      </div>

      <div style={{ 
        display: 'flex', 
        gap: 24,
        flexDirection: window.innerWidth < 992 ? 'column' : 'row'
      }}>
        {/* Main Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <Card style={{ marginBottom: 24 }}>
            <Descriptions 
              title="Osnovne informacije" 
              column={window.innerWidth < 768 ? 1 : 2} 
              bordered
              size={window.innerWidth < 576 ? 'small' : 'default'}
            >
              <Descriptions.Item label="Zaposlenik" span={window.innerWidth < 768 ? 1 : 2}>
                <Space>
                  <UserOutlined />
                  <div>
                    <div>{leaveRequest.requester.fullName}</div>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {leaveRequest.requester.employeeId} | {leaveRequest.requester.email}
                    </Text>
                  </div>
                </Space>
              </Descriptions.Item>
              
              <Descriptions.Item label="Datum početka">
                <Space>
                  <CalendarOutlined />
                  <div>
                    <div>{dayjs(leaveRequest.startDate).format('DD.MM.YYYY')}</div>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {getDaysFromToday(leaveRequest.startDate)}
                    </Text>
                  </div>
                </Space>
              </Descriptions.Item>
              
              <Descriptions.Item label="Datum kraja">
                <Space>
                  <CalendarOutlined />
                  <div>
                    <div>{dayjs(leaveRequest.endDate).format('DD.MM.YYYY')}</div>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {getDaysFromToday(leaveRequest.endDate)}
                    </Text>
                  </div>
                </Space>
              </Descriptions.Item>
              
              <Descriptions.Item label="Ukupno dana" span={window.innerWidth < 768 ? 1 : 2}>
                <Text style={{ fontSize: 18, fontWeight: 'bold' }}>
                  {leaveRequest.totalDays} {leaveRequest.totalDays === 1 ? 'dan' : 'dana'}
                </Text>
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {leaveRequest.requestReason && (
            <Card title="Razlog zahtjeva" style={{ marginBottom: 24 }}>
              <Paragraph>{leaveRequest.requestReason}</Paragraph>
            </Card>
          )}

          {leaveRequest.status === 'DENIED' && leaveRequest.rejectionReason && (
            <Card title="Razlog odbacivanja">
              <Alert
                message="Zahtjev je odbačen"
                description={leaveRequest.rejectionReason}
                type="error"
                showIcon
              />
            </Card>
          )}

          {leaveRequest.status === 'APPROVED' && (
            <Card>
              <Alert
                message="Zahtjev je odobren"
                description={`Vaš zahtjev za godišnji odmor je odobren od strane ${leaveRequest.approvedBy?.fullName}.`}
                type="success"
                showIcon
              />
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ 
          width: window.innerWidth < 992 ? '100%' : 320,
          minWidth: window.innerWidth < 992 ? 'auto' : 320
        }}>
          {/* Action Buttons */}
          {canApproveRequest() && (
            <Card title="Akcije" style={{ marginBottom: 16 }}>
              <Space 
                direction={window.innerWidth < 992 ? 'horizontal' : 'vertical'} 
                style={{ width: '100%' }}
                size="middle"
              >
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  onClick={handleApprove}
                  loading={actionLoading}
                  block={window.innerWidth >= 992}
                  size="large"
                  style={{ flex: window.innerWidth < 992 ? 1 : 'auto' }}
                >
                  Odobri zahtjev
                </Button>
                <Button
                  danger
                  icon={<CloseOutlined />}
                  onClick={() => setRejectModalVisible(true)}
                  loading={actionLoading}
                  block={window.innerWidth >= 992}
                  size="large"
                  style={{ flex: window.innerWidth < 992 ? 1 : 'auto' }}
                >
                  Odbaci zahtjev
                </Button>
              </Space>
            </Card>
          )}

          {/* Timeline */}
          <Card title="Povijest zahtjeva" size="small">
            <Timeline items={getTimelineItems()} />
          </Card>
        </div>
      </div>

      {/* Reject Modal */}
      <Modal
        title="Odbacivanje zahtjeva za godišnji odmor"
        open={rejectModalVisible}
        onOk={handleReject}
        onCancel={() => {
          setRejectModalVisible(false);
          setRejectionReason('');
        }}
        okText="Odbaci zahtjev"
        cancelText="Odustani"
        okButtonProps={{ danger: true, loading: actionLoading }}
        cancelButtonProps={{ disabled: actionLoading }}
      >
        <div style={{ marginBottom: 16 }}>
          <Text>
            Jeste li sigurni da želite odbaciti zahtjev korisnika{' '}
            <strong>{leaveRequest.requester.fullName}</strong> za period{' '}
            {dayjs(leaveRequest.startDate).format('DD.MM.YYYY')} -{' '}
            {dayjs(leaveRequest.endDate).format('DD.MM.YYYY')}?
          </Text>
        </div>
        <TextArea
          placeholder="Molimo unesite razlog odbacivanja zahtjeva..."
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
          rows={4}
          required
        />
      </Modal>
    </div>
  );
};