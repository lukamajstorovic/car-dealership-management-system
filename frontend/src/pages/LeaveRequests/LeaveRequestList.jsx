import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Tag, Space, DatePicker, Select, Input, message, Modal, Tooltip, Typography } from 'antd';
import { PlusOutlined, EyeOutlined, CheckOutlined, CloseOutlined, CalendarOutlined, FilterOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types';
import { ROUTES, API_BASE_URL } from '@/utils/constants';
import { mockLeaveRequestApi } from '@/services/mockLeaveRequestApi';
import dayjs from 'dayjs';
import '@/styles/responsive.css';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { Search } = Input;
const { TextArea } = Input;

export const LeaveRequestList = () => {
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    dateRange: null,
    search: ''
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [leaveSummary, setLeaveSummary] = useState({});

  useEffect(() => {
    fetchLeaveRequests();
    fetchLeaveSummary();
  }, [pagination.current, pagination.pageSize, filters]);

  const fetchLeaveRequests = async () => {
    setLoading(true);
    try {
      // Use mock data for demonstration
      const data = await mockLeaveRequestApi.getLeaveRequests(
        pagination.current - 1, 
        pagination.pageSize
      );
      
      setLeaveRequests(data.content);
      setPagination(prev => ({
        ...prev,
        total: data.totalElements
      }));
      
      /* 
      // Real API call (commented out for demo)
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${API_BASE_URL}/leave-requests?page=${pagination.current - 1}&size=${pagination.pageSize}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setLeaveRequests(data.content);
        setPagination(prev => ({
          ...prev,
          total: data.totalElements
        }));
      } else {
        message.error('Greška pri dohvaćanju zahtjeva za godišnji odmor');
      }
      */
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      message.error('Greška pri dohvaćanju zahtjeva za godišnji odmor');
    } finally {
      setLoading(false);
    }
  };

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

  const handleApprove = async (requestId) => {
    try {
      // Use mock data for demonstration
      await mockLeaveRequestApi.approveLeaveRequest(requestId);
      message.success('Zahtjev uspješno odobren');
      fetchLeaveRequests();
      
      /*
      // Real API call (commented out for demo)
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/leave-requests/${requestId}/approve`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        message.success('Zahtjev uspješno odobren');
        fetchLeaveRequests();
      } else {
        message.error('Greška pri odobravanju zahtjeva');
      }
      */
    } catch (error) {
      console.error('Error approving request:', error);
      message.error('Greška pri odobravanju zahtjeva');
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      message.error('Molimo unesite razlog odbijanja');
      return;
    }

    try {
      // Use mock data for demonstration
      await mockLeaveRequestApi.denyLeaveRequest(selectedRequest.id, rejectionReason);
      message.success('Zahtjev uspješno odbačen');
      setRejectModalVisible(false);
      setRejectionReason('');
      setSelectedRequest(null);
      fetchLeaveRequests();
      
      /*
      // Real API call (commented out for demo)
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/leave-requests/${selectedRequest.id}/deny`, {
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
        setSelectedRequest(null);
        fetchLeaveRequests();
      } else {
        message.error('Greška pri odbacivanju zahtjeva');
      }
      */
    } catch (error) {
      console.error('Error rejecting request:', error);
      message.error('Greška pri odbacivanju zahtjeva');
    }
  };

  const getStatusTag = (status) => {
    const statusConfig = {
      PENDING: { color: 'orange', text: 'Na čekanju' },
      APPROVED: { color: 'green', text: 'Odobreno' },
      DENIED: { color: 'red', text: 'Odbačeno' }
    };
    
    const config = statusConfig[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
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

  const canApproveRequest = (request) => {
    if (request.status !== 'PENDING') return false;
    if (request.requester.id === user.id) return false;
    
    return hasRole(Role.ADMIN) || 
           hasRole(Role.REGIONAL_MANAGER) || 
           hasRole(Role.DEALERSHIP_MANAGER);
  };

  const columns = [
    {
      title: 'Zaposlenik',
      dataIndex: ['requester', 'fullName'],
      key: 'requester',
      render: (fullName, record) => (
        <div>
          <div>{fullName}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.requester.employeeId}
          </Text>
        </div>
      )
    },
    {
      title: 'Razdoblje',
      key: 'period',
      render: (_, record) => (
        <div>
          <div>{dayjs(record.startDate).format('DD.MM.YYYY')} - {dayjs(record.endDate).format('DD.MM.YYYY')}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.totalDays} {record.totalDays === 1 ? 'dan' : 'dana'}
          </Text>
        </div>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status)
    },
    {
      title: 'Razlog',
      dataIndex: 'requestReason',
      key: 'requestReason',
      render: (reason) => (
        <Tooltip title={reason}>
          <Text ellipsis style={{ maxWidth: 150 }}>
            {reason || 'Nema razloga'}
          </Text>
        </Tooltip>
      )
    },
    {
      title: 'Datum zahtjeva',
      dataIndex: 'requestedAt',
      key: 'requestedAt',
      render: (date) => (
        <div>
          <div>{dayjs(date).format('DD.MM.YYYY HH:mm')}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {getDaysFromToday(date)}
          </Text>
        </div>
      )
    },
    {
      title: 'Odobrio/Odbacio',
      key: 'approver',
      render: (_, record) => {
        if (record.status === 'PENDING') {
          return <Text type="secondary">-</Text>;
        }
        return (
          <div>
            <div>{record.approvedBy?.fullName || '-'}</div>
            {record.respondedAt && (
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {dayjs(record.respondedAt).format('DD.MM.YYYY HH:mm')}
              </Text>
            )}
          </div>
        );
      }
    },
    {
      title: 'Akcije',
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space direction={window.innerWidth < 576 ? 'vertical' : 'horizontal'} size="small">
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/leave-requests/${record.id}`)}
            size="small"
          >
            {window.innerWidth < 576 ? '' : 'Pregled'}
          </Button>
          {canApproveRequest(record) && (
            <>
              <Button
                type="text"
                icon={<CheckOutlined />}
                onClick={() => handleApprove(record.id)}
                style={{ color: '#52c41a' }}
                size="small"
              >
                {window.innerWidth < 576 ? '' : 'Odobri'}
              </Button>
              <Button
                type="text"
                icon={<CloseOutlined />}
                onClick={() => {
                  setSelectedRequest(record);
                  setRejectModalVisible(true);
                }}
                style={{ color: '#ff4d4f' }}
                size="small"
              >
                {window.innerWidth < 576 ? '' : 'Odbaci'}
              </Button>
            </>
          )}
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Zahtjevi za godišnji odmor</Title>
        
        {/* Leave Summary */}
        <Card style={{ marginBottom: 16 }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div style={{ flex: 1, minWidth: '280px' }}>
              <Text strong>Pregled godišnjeg odmora:</Text>
              <div style={{ marginTop: 8 }}>
                <Space size="large" wrap>
                  <div>
                    <Text type="secondary">Ukupno dana:</Text>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                      {leaveSummary.totalLeaveDays || 0}
                    </div>
                  </div>
                  <div>
                    <Text type="secondary">Iskorišteno:</Text>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: '#ff4d4f' }}>
                      {leaveSummary.usedLeaveDays || 0}
                    </div>
                  </div>
                  <div>
                    <Text type="secondary">Preostalo:</Text>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                      {leaveSummary.remainingLeaveDays || 0}
                    </div>
                  </div>
                </Space>
              </div>
            </div>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate(ROUTES.CREATE_LEAVE_REQUEST)}
              style={{ marginTop: '8px' }}
            >
              <span className="hidden-mobile">Novi zahtjev</span>
              <span className="visible-mobile">Novi</span>
            </Button>
          </div>
        </Card>

        {/* Filters */}
        <Card style={{ marginBottom: 16 }}>
          <Space wrap size="middle" style={{ width: '100%' }}>
            <Select
              value={filters.status}
              onChange={(value) => setFilters({ ...filters, status: value })}
              style={{ minWidth: 120, width: '100%', maxWidth: 150 }}
              placeholder="Status"
            >
              <Option value="all">Svi statusi</Option>
              <Option value="PENDING">Na čekanju</Option>
              <Option value="APPROVED">Odobreno</Option>
              <Option value="DENIED">Odbačeno</Option>
            </Select>
            <RangePicker
              value={filters.dateRange}
              onChange={(dates) => setFilters({ ...filters, dateRange: dates })}
              placeholder={['Od datuma', 'Do datuma']}
              style={{ minWidth: 200, width: '100%', maxWidth: 300 }}
            />
            <Search
              placeholder="Pretraži po zaposleniku..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              style={{ minWidth: 200, width: '100%', maxWidth: 250 }}
              allowClear
            />
          </Space>
        </Card>
      </div>

      <Card>
        <Table
          columns={columns}
          dataSource={leaveRequests}
          loading={loading}
          rowKey="id"
          scroll={{ x: 800 }}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: window.innerWidth > 768,
            showTotal: (total, range) => 
              window.innerWidth > 480 
                ? `${range[0]}-${range[1]} od ${total} zahtjeva`
                : `${range[0]}-${range[1]}/${total}`,
            onChange: (page, pageSize) => {
              setPagination({ ...pagination, current: page, pageSize });
            },
            responsive: true
          }}
        />
      </Card>

      {/* Reject Modal */}
      <Modal
        title="Odbacivanje zahtjeva za godišnji odmor"
        open={rejectModalVisible}
        onOk={handleReject}
        onCancel={() => {
          setRejectModalVisible(false);
          setRejectionReason('');
          setSelectedRequest(null);
        }}
        okText="Odbaci zahtjev"
        cancelText="Odustani"
        okButtonProps={{ danger: true }}
      >
        <div style={{ marginBottom: 16 }}>
          <Text>
            Jeste li sigurni da želite odbaciti zahtjev korisnika{' '}
            <strong>{selectedRequest?.requester?.fullName}</strong> za period{' '}
            {selectedRequest && (
              <>
                {dayjs(selectedRequest.startDate).format('DD.MM.YYYY')} -{' '}
                {dayjs(selectedRequest.endDate).format('DD.MM.YYYY')}
              </>
            )}?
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