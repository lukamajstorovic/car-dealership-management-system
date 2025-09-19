import React from 'react';
import { useCreateCarMutation } from '@/services/carApi';
import { CarForm } from '@/components/CarForm/CarForm';

export const AddCar = () => {
  const [createCar, { isLoading }] = useCreateCarMutation();

  const handleSubmit = async (data) => {
    await createCar(data).unwrap();
  };

  return (
    <CarForm
      title="Dodaj novo vozilo"
      onSubmit={handleSubmit}
      loading={isLoading}
    />
  );
};