import React from 'react';
import { Card, Row, Col, Statistic } from 'antd';
import { CarOutlined, DollarOutlined, CalendarOutlined } from '@ant-design/icons';
import { useGetCarsQuery } from '@/store/api';
import { LoadingSpinner } from '@/components';

export const Dashboard = () => {
  const { data: cars, isLoading } = useGetCarsQuery();

  if (isLoading) return <LoadingSpinner />;

  const totalCars = cars?.length || 0;
  const averagePrice = cars?.length 
    ? cars.reduce((sum, car) => sum + car.price, 0) / cars.length 
    : 0;
  const latestYear = cars?.length 
    ? Math.max(...cars.map(car => car.year))
    : new Date().getFullYear();

  return (
    <div>
      <h1>Nadzorna ploča</h1>
      
      <Row gutter={16}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Ukupno vozila"
              value={totalCars}
              prefix={<CarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Prosječna cijena"
              value={averagePrice}
              prefix={<DollarOutlined />}
              formatter={(value) => `€${Number(value || 0).toLocaleString()}`}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Najnovija godina"
              value={latestYear}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {cars && cars.length > 0 && (
        <Card title="Nedavna vozila" style={{ marginTop: 24 }}>
          <Row gutter={16}>
            {cars.slice(0, 6).map((car) => (
              <Col xs={24} sm={12} md={8} key={car.id} style={{ marginBottom: 16 }}>
                <Card size="small">
                  <h4>{car.brand} {car.model}</h4>
                  <p>Godina: {car.year}</p>
                  <p>Cijena: €{(car.price || 0).toLocaleString()}</p>
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}
    </div>
  );
};