import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Button, Row, Col, Result } from 'antd';
import { EditOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useGetCarByIdQuery } from '@/store/api';
import { LoadingSpinner } from '@/components';
import { ROUTES } from '@/utils/constants';

export const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const carId = parseInt(id || '0');
  
  const { data: car, isLoading, error } = useGetCarByIdQuery(carId);

  if (isLoading) return <LoadingSpinner />;
  
  if (error || !car) {
    return (
      <Result
        status="404"
        title="404"
        subTitle="Vozilo nije pronađeno"
        extra={
          <Button type="primary" onClick={() => navigate(ROUTES.CARS)}>
            Povratak na vozila
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Button 
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(ROUTES.CARS)}
          >
            Povratak na vozila
          </Button>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => navigate(ROUTES.EDIT_CAR.replace(':id', carId.toString()))}
          >
            Uredi vozilo
          </Button>
        </Col>
      </Row>

      <Card title={`${car.brand} ${car.model}`}>
        <Descriptions bordered column={1}>
          <Descriptions.Item label="ID">{car.id}</Descriptions.Item>
          <Descriptions.Item label="Marka">{car.brand}</Descriptions.Item>
          <Descriptions.Item label="Model">{car.model}</Descriptions.Item>
          <Descriptions.Item label="Godina">{car.year}</Descriptions.Item>
          <Descriptions.Item label="Cijena">
            ${(car.price || 0).toLocaleString()}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
};