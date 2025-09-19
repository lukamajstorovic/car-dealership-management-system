import React, { useEffect } from 'react';
import { Form, Input, InputNumber, Button, Card, Row, Col, message, Select, DatePicker, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ShopOutlined } from '@ant-design/icons';
import { carSchema } from '@/utils/validation';
import { ROUTES } from '@/utils/constants';
import { useGetDealershipsQuery } from '@/services/dealershipApi';
import { useAuth } from '@/hooks/useAuth';
import { Role } from '@/types';

const { Option } = Select;

export const CarForm = ({
  initialValues,
  onSubmit,
  loading = false,
  title,
}) => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: dealerships, isLoading: dealershipsLoading } = useGetDealershipsQuery();

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    } else if (user?.dealershipId && user?.role !== Role.ADMIN) {
      // Automatski postavi poslovnicu za ne-admin korisnike
      form.setFieldsValue({ dealershipId: user.dealershipId });
    }
  }, [form, initialValues, user]);

  const handleSubmit = async (values) => {
    try {
      const validatedData = carSchema.parse(values);
      await onSubmit(validatedData);
      message.success(`Vozilo ${initialValues ? 'ažurirano' : 'stvoreno'} uspješno`);
      navigate(ROUTES.CARS);
    } catch (error) {
      if (error instanceof Error) {
        message.error(error.message);
      } else {
        message.error('Dogodila se greška');
      }
    }
  };

  const createFieldValidator = (fieldName) => {
    return async (_, value) => {
      try {
        carSchema.shape[fieldName].parse(value);
      } catch (error) {
        const zodError = error;
        throw new Error(zodError.errors?.[0]?.message || 'Neispravna vrijednost');
      }
    };
  };

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <h1>{title}</h1>
        </Col>
      </Row>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Marka"
                name="brand"
                rules={[
                  { required: true, message: 'Marka je obavezna' },
                  { validator: createFieldValidator('brand') },
                ]}
              >
                <Input placeholder="Unesite marku vozila" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Model"
                name="model"
                rules={[
                  { required: true, message: 'Model je obavezan' },
                  { validator: createFieldValidator('model') },
                ]}
              >
                <Input placeholder="Unesite model vozila" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Godina"
                name="year"
                rules={[
                  { required: true, message: 'Godina je obavezna' },
                  { validator: createFieldValidator('year') },
                ]}
              >
                <InputNumber
                  placeholder="Unesite godinu"
                  min={1900}
                  max={new Date().getFullYear() + 1}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Cijena"
                name="price"
                rules={[
                  { required: true, message: 'Cijena je obavezna' },
                  { validator: createFieldValidator('price') },
                ]}
              >
                <InputNumber
                  placeholder="Unesite cijenu"
                  min={0}
                  max={10000000}
                  style={{ width: '100%' }}
                  formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => {
                    const parsed = Number(value?.replace(/\$\s?|(,*)/g, ''));
                    return parsed || 0;
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Nabavna cijena"
                name="costPrice"
                rules={[
                  { required: true, message: 'Nabavna cijena je obavezna' },
                ]}
              >
                <InputNumber
                  placeholder="Unesite nabavnu cijenu"
                  min={0}
                  max={10000000}
                  style={{ width: '100%' }}
                  formatter={(value) => `€ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => {
                    const parsed = Number(value?.replace(/€\s?|(,*)/g, ''));
                    return parsed || 0;
                  }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Kilometraža"
                name="mileage"
                rules={[
                  { required: true, message: 'Kilometraža je obavezna' },
                ]}
              >
                <InputNumber
                  placeholder="Unesite kilometražu"
                  min={0}
                  max={10000000}
                  style={{ width: '100%' }}
                  formatter={(value) => `${value} km`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => {
                    const parsed = Number(value?.replace(/\s?km|(,*)/g, ''));
                    return parsed || 0;
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Boja"
                name="color"
                rules={[
                  { required: true, message: 'Boja je obavezna' },
                ]}
              >
                <Input placeholder="Unesite boju vozila" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Datum nabave"
                name="dateAcquired"
                rules={[
                  { required: true, message: 'Datum nabave je obavezan' },
                ]}
              >
                <DatePicker
                  placeholder="Odaberite datum nabave"
                  style={{ width: '100%' }}
                  format="DD/MM/YYYY"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24}>
              <Form.Item
                label="Poslovnica"
                name="dealershipId"
                rules={[
                  { required: true, message: 'Poslovnica je obavezna' },
                ]}
              >
                <Select
                  placeholder="Odaberite poslovnicu"
                  loading={dealershipsLoading}
                  style={{ width: '100%' }}
                  disabled={user?.role !== Role.ADMIN}
                >
                  {dealerships?.content?.map(dealership => (
                    <Option key={dealership.id} value={dealership.id}>
                      <Space>
                        <ShopOutlined />
                        {dealership.name}
                      </Space>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Row gutter={16}>
              <Col>
                <Button type="primary" htmlType="submit" loading={loading}>
                  {initialValues ? 'Ažuriraj vozilo' : 'Stvori vozilo'}
                </Button>
              </Col>
              <Col>
                <Button onClick={() => navigate(ROUTES.CARS)}>
                  Odustani
                </Button>
              </Col>
            </Row>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};