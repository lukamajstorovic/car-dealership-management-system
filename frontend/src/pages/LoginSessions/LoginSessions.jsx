import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  Table,
  Tag,
  Space,
  Button,
  Select,
  Input,
  DatePicker,
  Row,
  Col,
  Statistic,
  Badge,
  Tooltip,
  Modal,
  Typography,
  Alert,
  Tabs,
} from "antd";
import {
  LoginOutlined,
  LogoutOutlined,
  UserOutlined,
  SecurityScanOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
  FilterOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/hooks/useAuth.js";
import {
  useGetLoginHistoryQuery,
  useGetSecurityAnalysisQuery,
  useGetFailedLoginsQuery,
  useGetSuspiciousIPsQuery,
} from "@/services/adminApi.js";
import { Role } from "@/types";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { TabPane } = Tabs;

export const LoginSessions = () => {
  const { hasRole } = useAuth();
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState(""); // Immediate search input
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(""); // Debounced for API calls
  const [filters, setFilters] = useState({
    loginType: "",
    hours: 24,
  });
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [isSearching, setIsSearching] = useState(false); // Loading state for search

  // API queries - Adding refetchOnMountOrArgChange to ensure fresh data
  const {
    data: loginHistoryData,
    isLoading: loginHistoryLoading,
    refetch: refetchLoginHistory,
  } = useGetLoginHistoryQuery(
    {
      username: debouncedSearchTerm || undefined,
      loginType: filters.loginType || undefined,
      hours: filters.hours,
      page: 0,
      size: 50,
    },
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    }
  );

  const {
    data: securityAnalysis,
    isLoading: securityLoading,
    refetch: refetchSecurityAnalysis,
  } = useGetSecurityAnalysisQuery(
    { hours: filters.hours },
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    }
  );

  const {
    data: failedLoginsData,
    isLoading: failedLoading,
    refetch: refetchFailedLogins,
  } = useGetFailedLoginsQuery(
    {
      hours: filters.hours,
      page: 0,
      size: 50,
    },
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    }
  );

  const {
    data: suspiciousIPs,
    isLoading: suspiciousLoading,
    refetch: refetchSuspiciousIPs,
  } = useGetSuspiciousIPsQuery(
    {
      hours: filters.hours,
      threshold: 3,
    },
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    }
  );

  // Restrict access to admins only
  if (!hasRole(Role.ADMIN)) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <Alert
          message="Pristup odbijen"
          description="Nemate dozvolu za prikaz prijavljenih sesija."
          type="error"
          showIcon
        />
      </div>
    );
  }

  const handleRefresh = () => {
    refetchLoginHistory();
    refetchSecurityAnalysis();
    refetchFailedLogins();
    refetchSuspiciousIPs();
  };

  // Simple debounce effect - updates debouncedSearchTerm after 600ms of no typing
  useEffect(() => {
    if (searchTerm === debouncedSearchTerm) {
      setIsSearching(false);
      return;
    }

    setIsSearching(searchTerm.length > 0);

    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setIsSearching(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [searchTerm, debouncedSearchTerm]);

  // Handle search input changes - immediate update
  const handleSearchChange = (value) => {
    setSearchTerm(value);
  };

  // Handle other filter changes (instant)
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  // Auto-refresh data when component mounts
  useEffect(() => {
    // Small delay to ensure queries are ready
    const timer = setTimeout(() => {
      handleRefresh();
    }, 100);

    return () => clearTimeout(timer);
  }, []); // Run once on mount

  // Refetch data when non-search filters change (instant)
  useEffect(() => {
    if (filters.loginType !== undefined || filters.hours !== undefined) {
      refetchLoginHistory();
      refetchSecurityAnalysis();
      refetchFailedLogins();
      refetchSuspiciousIPs();
    }
  }, [
    filters.loginType,
    filters.hours,
    refetchLoginHistory,
    refetchSecurityAnalysis,
    refetchFailedLogins,
    refetchSuspiciousIPs,
  ]);

  const showDetailModal = (record) => {
    setSelectedRecord(record);
    setIsDetailModalVisible(true);
  };

  const getStatusColor = (loginType) => {
    switch (loginType) {
      case "SUCCESS":
        return "success";
      case "FAILED_INVALID_CREDENTIALS":
        return "error";
      case "FAILED_ACCOUNT_DISABLED":
        return "warning";
      case "FAILED_ACCOUNT_LOCKED":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusIcon = (loginType) => {
    switch (loginType) {
      case "SUCCESS":
        return <CheckCircleOutlined />;
      case "FAILED_INVALID_CREDENTIALS":
        return <CloseCircleOutlined />;
      case "FAILED_ACCOUNT_DISABLED":
        return <WarningOutlined />;
      case "FAILED_ACCOUNT_LOCKED":
        return <CloseCircleOutlined />;
      default:
        return <InfoCircleOutlined />;
    }
  };

  const getDeviceIcon = (device) => {
    switch (device?.toLowerCase()) {
      case "mobile":
        return "📱";
      case "tablet":
        return "💻";
      default:
        return "🖥️";
    }
  };

  const columns = [
    {
      title: "Status",
      dataIndex: "loginType",
      key: "status",
      width: 100,
      render: (loginType, record) => (
        <Tooltip title={record.loginTypeDisplay}>
          <Tag
            color={getStatusColor(loginType)}
            icon={getStatusIcon(loginType)}
          >
            {loginType === "SUCCESS" ? "Uspjeh" : "Neuspjeh"}
          </Tag>
        </Tooltip>
      ),
    },
    {
      title: "Korisnik",
      dataIndex: "username",
      key: "username",
      width: 150,
      render: (username) => (
        <Space>
          <UserOutlined />
          <Text strong>{username}</Text>
        </Space>
      ),
    },
    {
      title: "IP adresa",
      dataIndex: "ipAddress",
      key: "ipAddress",
      width: 130,
      render: (ip) => <Text code>{ip || "Nepoznato"}</Text>,
    },
    {
      title: "Uređaj",
      dataIndex: "device",
      key: "device",
      width: 100,
      render: (device) => (
        <Space>
          <span>{getDeviceIcon(device)}</span>
          <Text>{device || "Nepoznato"}</Text>
        </Space>
      ),
    },
    {
      title: "Vrijeme",
      dataIndex: "loginTime",
      key: "loginTime",
      width: 180,
      render: (time) => new Date(time).toLocaleString(),
    },
    {
      title: "Razlog neuspjeha",
      dataIndex: "failureReason",
      key: "failureReason",
      render: (reason, record) => {
        if (record.loginType === "SUCCESS") {
          return <Tag color="success">Uspješna prijava</Tag>;
        }
        return reason ? (
          <Tooltip title={reason}>
            <Text type="danger" ellipsis style={{ maxWidth: 150 }}>
              {reason}
            </Text>
          </Tooltip>
        ) : (
          <Text type="secondary">Nema detalja</Text>
        );
      },
    },
    {
      title: "Akcije",
      key: "actions",
      width: 100,
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          onClick={() => showDetailModal(record)}
        >
          Detalji
        </Button>
      ),
    },
  ];

  const SecurityOverview = () => (
    <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="Ukupno prijava"
            value={securityAnalysis?.totalLogins || 0}
            prefix={<LoginOutlined />}
            loading={securityLoading}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="Postotak uspjeha"
            value={securityAnalysis?.successRate || 0}
            suffix="%"
            prefix={<CheckCircleOutlined />}
            loading={securityLoading}
            valueStyle={{
              color:
                (securityAnalysis?.successRate || 0) > 80
                  ? "#3f8600"
                  : "#cf1322",
            }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="Neuspješne prijave"
            value={securityAnalysis?.failedLogins || 0}
            prefix={<CloseCircleOutlined />}
            loading={securityLoading}
            valueStyle={{ color: "#cf1322" }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="Sumnjivi IP-ovi"
            value={suspiciousIPs?.length || 0}
            prefix={<SecurityScanOutlined />}
            loading={suspiciousLoading}
            valueStyle={{ color: "#fa8c16" }}
          />
        </Card>
      </Col>
    </Row>
  );

  const SuspiciousIPsTable = () => {
    const suspiciousColumns = [
      {
        title: "IP adresa",
        dataIndex: "ipAddress",
        key: "ipAddress",
        render: (ip) => <Text code>{ip}</Text>,
      },
      {
        title: "Neuspješni pokušaji",
        dataIndex: "failedAttempts",
        key: "failedAttempts",
        render: (attempts) => (
          <Badge count={attempts} style={{ backgroundColor: "#f5222d" }} />
        ),
      },
      {
        title: "Razina rizika",
        key: "riskLevel",
        render: (_, record) => {
          const attempts = record.failedAttempts;
          if (attempts >= 10) return <Tag color="red">Visoka</Tag>;
          if (attempts >= 5) return <Tag color="orange">Srednja</Tag>;
          return <Tag color="yellow">Niska</Tag>;
        },
      },
    ];

    return (
      <Table
        columns={suspiciousColumns}
        dataSource={suspiciousIPs || []}
        loading={suspiciousLoading}
        size="small"
        pagination={{ pageSize: 10 }}
        rowKey="ipAddress"
      />
    );
  };

  return (
    <div style={{ padding: "24px" }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>
          <SecurityScanOutlined /> Prijavljene sesije i sigurnost
        </Title>
        <Text type="secondary">
          Pratite aktivnosti prijave, pratite sigurnosne događaje i analizirajte obrasce ponašanja korisnika.
        </Text>
      </div>

      <SecurityOverview />

      {/* Filters */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Space wrap>
              <Input
                placeholder="Pretraži korisničko ime"
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                style={{ width: 200 }}
                prefix={
                  isSearching ? <ReloadOutlined spin /> : <UserOutlined />
                }
                suffix={
                  isSearching && (
                    <Text type="secondary" style={{ fontSize: "11px" }}>
                      Pretražujem...
                    </Text>
                  )
                }
              />
              <Select
                placeholder="Status prijave"
                value={filters.loginType}
                onChange={(value) => handleFilterChange("loginType", value)}
                style={{ width: 150 }}
                allowClear
              >
                <Option value="SUCCESS">Uspjeh</Option>
                <Option value="FAILED_INVALID_CREDENTIALS">Neuspjeh</Option>
                <Option value="FAILED_ACCOUNT_DISABLED">Onemogućen</Option>
                <Option value="FAILED_ACCOUNT_LOCKED">Zaključan</Option>
              </Select>
              <Select
                value={filters.hours}
                onChange={(value) => handleFilterChange("hours", value)}
                style={{ width: 120 }}
              >
                <Option value={1}>1 sat</Option>
                <Option value={6}>6 sati</Option>
                <Option value={24}>24 sata</Option>
                <Option value={168}>7 dana</Option>
                <Option value={720}>30 dana</Option>
              </Select>
            </Space>
          </Col>
          <Col>
            <Space>
              <Button
                icon={<ReloadOutlined />}
                onClick={handleRefresh}
                loading={loginHistoryLoading}
              >
                Osvježi
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Main Content */}
      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane
            tab={
              <span>
                <LoginOutlined />
                Sve prijave ({loginHistoryData?.totalElements || 0})
              </span>
            }
            key="all"
          >
            <Table
              columns={columns}
              dataSource={loginHistoryData?.content || []}
              loading={loginHistoryLoading}
              pagination={{
                total: loginHistoryData?.totalElements || 0,
                pageSize: 50,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `Ukupno ${total} zapisa`,
              }}
              rowKey="id"
              size="small"
            />
          </TabPane>

          <TabPane
            tab={
              <span>
                <CloseCircleOutlined />
                Neuspješne prijave ({failedLoginsData?.totalElements || 0})
              </span>
            }
            key="failed"
          >
            <Table
              columns={columns}
              dataSource={failedLoginsData?.content || []}
              loading={failedLoading}
              pagination={{
                total: failedLoginsData?.totalElements || 0,
                pageSize: 50,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `Ukupno ${total} neuspješnih pokušaja`,
              }}
              rowKey="id"
              size="small"
            />
          </TabPane>

          <TabPane
            tab={
              <span>
                <SecurityScanOutlined />
                Sumnjivi IP-ovi ({suspiciousIPs?.length || 0})
              </span>
            }
            key="suspicious"
          >
            <SuspiciousIPsTable />
          </TabPane>
        </Tabs>
      </Card>

      {/* Detail Modal */}
      <Modal
        title="Detalji prijavljene sesije"
        visible={isDetailModalVisible}
        onCancel={() => setIsDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailModalVisible(false)}>
            Zatvori
          </Button>,
        ]}
        width={600}
      >
        {selectedRecord && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Text strong>Status:</Text>
              </Col>
              <Col span={16}>
                <Tag
                  color={getStatusColor(selectedRecord.loginType)}
                  icon={getStatusIcon(selectedRecord.loginType)}
                >
                  {selectedRecord.loginTypeDisplay}
                </Tag>
              </Col>

              <Col span={8}>
                <Text strong>Korisničko ime:</Text>
              </Col>
              <Col span={16}>
                <Text>{selectedRecord.username}</Text>
              </Col>

              <Col span={8}>
                <Text strong>IP adresa:</Text>
              </Col>
              <Col span={16}>
                <Text code>{selectedRecord.ipAddress}</Text>
              </Col>

              <Col span={8}>
                <Text strong>Uređaj:</Text>
              </Col>
              <Col span={16}>
                <Space>
                  <span>{getDeviceIcon(selectedRecord.device)}</span>
                  <Text>{selectedRecord.device}</Text>
                </Space>
              </Col>

              <Col span={8}>
                <Text strong>Vrijeme:</Text>
              </Col>
              <Col span={16}>
                <Text>
                  {new Date(selectedRecord.loginTime).toLocaleString()}
                </Text>
              </Col>

              <Col span={8}>
                <Text strong>ID sesije:</Text>
              </Col>
              <Col span={16}>
                <Text code>{selectedRecord.sessionId || "N/A"}</Text>
              </Col>

              {selectedRecord.failureReason && (
                <>
                  <Col span={8}>
                    <Text strong>Razlog neuspjeha:</Text>
                  </Col>
                  <Col span={16}>
                    <Text type="danger">{selectedRecord.failureReason}</Text>
                  </Col>
                </>
              )}

              <Col span={8}>
                <Text strong>Korisnički agent:</Text>
              </Col>
              <Col span={16}>
                <Text
                  ellipsis
                  style={{ width: "100%" }}
                  title={selectedRecord.userAgent}
                >
                  {selectedRecord.userAgent || "N/A"}
                </Text>
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </div>
  );
};
