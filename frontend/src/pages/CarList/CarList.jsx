import React, { useState } from "react";
import {
  Table,
  Button,
  Input,
  Space,
  Card,
  Row,
  Col,
  InputNumber,
  message,
  Popconfirm,
  Select,
  Tag,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  ShopOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import {
  useGetCarsQuery,
  useDeleteCarMutation,
} from "@/services/carApi";
import { useGetDealershipsQuery } from "@/services/dealershipApi";
import { LoadingSpinner } from "@/components";
import { RoleGuard } from "@/components/Auth/RoleGuard";
import { ROUTES } from "@/utils/constants";
import { Role } from "@/types";
import { useAuth } from "@/hooks/useAuth";

// Konzistentni stilovi za dropdown-ove
const selectStyles = {
  borderColor: '#d9d9d9',
  borderRadius: '6px',
  boxShadow: 'none'
};

const { Search } = Input;
const { Option } = Select;

// Status mappings
const statusColors = {
  AVAILABLE: "green",
  SOLD: "red",
  RESERVED: "orange",
};

const statusLabels = {
  AVAILABLE: "Dostupan",
  SOLD: "Prodan",
  RESERVED: "Rezerviran",
};

export const CarList = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filters, setFilters] = useState({});
  const [selectedDealership, setSelectedDealership] = useState(null);

  // Get cars based on selected dealership or user's dealership
  const effectiveDealership =
    selectedDealership || (user?.dealershipId ? user.dealershipId : null);

  const { data: cars, isLoading } = useGetCarsQuery(
    effectiveDealership ? { dealershipId: effectiveDealership } : undefined
  );
  const { data: dealerships, isLoading: dealershipsLoading } =
    useGetDealershipsQuery();
  const [deleteCar] = useDeleteCarMutation();

  const handleDelete = async (id) => {
    try {
      await deleteCar(id).unwrap();
      message.success("Vozilo uspješno obrisano");
    } catch {
      message.error("Neuspjeh pri brisanju vozila");
    }
  };


  const filteredCars = cars?.filter((car) => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      if (
        !car.brand.toLowerCase().includes(searchLower) &&
        !car.model.toLowerCase().includes(searchLower)
      ) {
        return false;
      }
    }
    if (
      filters.brand &&
      !car.brand.toLowerCase().includes(filters.brand.toLowerCase())
    ) {
      return false;
    }
    if (
      filters.model &&
      !car.model.toLowerCase().includes(filters.model.toLowerCase())
    ) {
      return false;
    }
    if (filters.status && car.status !== filters.status) {
      return false;
    }
    if (filters.minYear && car.year < filters.minYear) return false;
    if (filters.maxYear && car.year > filters.maxYear) return false;
    if (filters.minPrice && car.price < filters.minPrice) return false;
    if (filters.maxPrice && car.price > filters.maxPrice) return false;

    return true;
  });

  const columns = [
    {
      title: "Marka",
      dataIndex: "brand",
      key: "brand",
      sorter: (a, b) => a.brand.localeCompare(b.brand),
    },
    {
      title: "Model",
      dataIndex: "model",
      key: "model",
      sorter: (a, b) => a.model.localeCompare(b.model),
    },
    {
      title: "Godina",
      dataIndex: "year",
      key: "year",
      sorter: (a, b) => a.year - b.year,
    },
    {
      title: "Cijena",
      dataIndex: "price",
      key: "price",
      render: (price) => `€${(price || 0).toLocaleString()}`,
      sorter: (a, b) => a.price - b.price,
    },
    {
      title: "Poslovnica",
      key: "dealership",
      render: (_, record) => (
        <Space>
          <ShopOutlined />
          {record.dealershipName || "N/A"}
        </Space>
      ),
      sorter: (a, b) =>
        (a.dealershipName || "").localeCompare(b.dealershipName || ""),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={statusColors[status]}>
          {statusLabels[status]}
        </Tag>
      ),
      sorter: (a, b) => a.status.localeCompare(b.status),
    },
    {
      title: "Akcije",
      key: "actions",
      render: (_, record) => (
        <Space>
          {/* View details - available to all users */}
          <Button
            icon={<EyeOutlined />}
            size="small"
            onClick={() =>
              navigate(ROUTES.CAR_DETAILS.replace(":id", record.id.toString()))
            }
          >
            Prikaz
          </Button>

          {/* Edit - only for admin and salesperson */}
          <RoleGuard roles={[Role.ADMIN, Role.SALESPERSON]}>
            <Button
              type="primary"
              icon={<EditOutlined />}
              size="small"
              onClick={() =>
                navigate(ROUTES.EDIT_CAR.replace(":id", record.id.toString()))
              }
            >
              Uredi
            </Button>
          </RoleGuard>

          {/* Delete - only for admin */}
          <RoleGuard roles={[Role.ADMIN]}>
            <Popconfirm
              title="Jeste li sigurni da želite obrisati ovo vozilo?"
              onConfirm={() => handleDelete(record.id)}
              okText="Da"
              cancelText="Ne"
            >
              <Button danger icon={<DeleteOutlined />} size="small">
                Obriši
              </Button>
            </Popconfirm>
          </RoleGuard>
        </Space>
      ),
    },
  ];

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <h1>Vozila</h1>
        </Col>
        <Col>
          <RoleGuard roles={[Role.ADMIN, Role.SALESPERSON]}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate(ROUTES.ADD_CAR)}
            >
              Dodaj novo vozilo
            </Button>
          </RoleGuard>
        </Col>
      </Row>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          {/* Poslovnica selector - only for admin */}
          <RoleGuard roles={[Role.ADMIN]} fallback={null}>
            <Col xs={24} sm={12} md={6}>
              <Select
                placeholder="Odaberi poslovnicu"
                allowClear
                value={selectedDealership}
                onChange={setSelectedDealership}
                style={{ width: "100%" }}
                loading={dealershipsLoading}
                size="default"
              >
                {dealerships?.content?.map((dealership) => (
                  <Option key={dealership.id} value={dealership.id}>
                    <Space>
                      <ShopOutlined />
                      {dealership.name}
                    </Space>
                  </Option>
                ))}
              </Select>
            </Col>
          </RoleGuard>

          <Col xs={24} sm={12} md={6}>
            <Search
              placeholder="Pretraži vozila..."
              allowClear
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              style={{ width: "100%" }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="Marka"
              allowClear
              value={filters.brand}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, brand: e.target.value }))
              }
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="Model"
              allowClear
              value={filters.model}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, model: e.target.value }))
              }
            />
          </Col>
        </Row>
        <Row gutter={16} style={{ marginTop: 16 }}>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Status"
              allowClear
              value={filters.status}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, status: value }))
              }
              style={{ width: "100%" }}
              size="default"
            >
              {Object.entries(statusLabels).map(([value, label]) => (
                <Option key={value} value={value}>
                  <Tag color={statusColors[value]}>{label}</Tag>
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Space.Compact style={{ width: "100%" }}>
              <InputNumber
                placeholder="Min godina"
                min={1900}
                max={new Date().getFullYear() + 1}
                value={filters.minYear}
                onChange={(value) =>
                  setFilters((prev) => ({
                    ...prev,
                    minYear: value || undefined,
                  }))
                }
                style={{ width: "50%" }}
              />
              <InputNumber
                placeholder="Maks godina"
                min={1900}
                max={new Date().getFullYear() + 1}
                value={filters.maxYear}
                onChange={(value) =>
                  setFilters((prev) => ({
                    ...prev,
                    maxYear: value || undefined,
                  }))
                }
                style={{ width: "50%" }}
              />
            </Space.Compact>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Space.Compact style={{ width: "100%" }}>
              <InputNumber
                placeholder="Min cijena"
                min={0}
                value={filters.minPrice}
                onChange={(value) =>
                  setFilters((prev) => ({
                    ...prev,
                    minPrice: value || undefined,
                  }))
                }
                style={{ width: "50%" }}
                formatter={(value) =>
                  `€ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) =>
                  Number(value?.replace(/€\s?|(,*)/g, "")) || 0
                }
              />
              <InputNumber
                placeholder="Maks cijena"
                min={0}
                value={filters.maxPrice}
                onChange={(value) =>
                  setFilters((prev) => ({
                    ...prev,
                    maxPrice: value || undefined,
                  }))
                }
                style={{ width: "50%" }}
                formatter={(value) =>
                  `€ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) =>
                  Number(value?.replace(/€\s?|(,*)/g, "")) || 0
                }
              />
            </Space.Compact>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Button onClick={() => setFilters({})}>Očisti filtere</Button>
          </Col>
        </Row>
      </Card>

      <Table
        columns={columns}
        dataSource={filteredCars}
        rowKey="id"
        pagination={{
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} od ${total} vozila`,
          pageSizeOptions: ['10', '20', '50', '100'],
          showSizeChangerLabels: true,
          changeSize: undefined,
          itemRender: (page, type, originalElement) => {
            if (type === 'page') {
              return originalElement;
            }
            return originalElement;
          },
          showLessItems: false,
          locale: {
            items_per_page: '/stranici',
            jump_to: 'Idi na',
            jump_to_confirm: 'potvrdi',
            page: 'stranica',
            prev_page: 'Prethodna stranica',
            next_page: 'Sljedeća stranica',
            prev_5: 'Prethodnih 5 stranica',
            next_5: 'Sljedećih 5 stranica',
            prev_3: 'Prethodne 3 stranice',
            next_3: 'Sljedeće 3 stranice'
          }
        }}
      />
    </div>
  );
};
