import React from 'react';
import { useParams } from 'react-router-dom';
import { useGetCarQuery, useUpdateCarMutation } from '@/services/carApi';
import { CarForm } from '@/components/CarForm/CarForm';
import { LoadingSpinner } from '@/components';
import { Result } from 'antd';

export const EditCar = () => {
  const { id } = useParams();
  const carId = parseInt(id || '0');
  
  const { data: car, isLoading, error } = useGetCarQuery(carId);
  const [updateCar, { isLoading: isUpdating }] = useUpdateCarMutation();

  const handleSubmit = async (data) => {
    await updateCar({ id: carId, ...data }).unwrap();
  };

  if (isLoading) return <LoadingSpinner />;
  
  if (error || !car) {
    return (
      <Result
        status="404"
        title="404"
        subTitle="Vozilo nije pronađeno"
      />
    );
  }

  return (
    <CarForm
      title="Uredi vozilo"
      initialValues={car}
      onSubmit={handleSubmit}
      loading={isUpdating}
    />
  );
};