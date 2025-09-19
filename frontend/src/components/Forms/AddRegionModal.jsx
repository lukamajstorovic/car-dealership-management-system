import React from 'react';
import { Modal, Form, Input, Button, message } from 'antd';
import { useCreateRegionMutation } from '@/services/regionApi.js';

const { TextArea } = Input;

export const AddRegionModal = ({ open, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [createRegion, { isLoading }] = useCreateRegionMutation();

  const handleSubmit = async (values) => {
    try {
      await createRegion(values).unwrap();
      message.success('Region created successfully!');
      form.resetFields();
      onSuccess?.();
    } catch (error) {
      const errorMessage = error?.data?.message || 'Failed to create region';
      message.error(errorMessage);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel?.();
  };

  return (
    <Modal
      title="Add New Region"
      open={open}
      onCancel={handleCancel}
      footer={null}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
      >
        <Form.Item
          label="Region Name"
          name="name"
          rules={[
            { required: true, message: 'Please enter region name!' },
            { min: 2, message: 'Region name must be at least 2 characters!' },
            { max: 100, message: 'Region name must not exceed 100 characters!' },
          ]}
        >
          <Input 
            placeholder="Enter region name"
            maxLength={100}
            showCount
          />
        </Form.Item>

        <Form.Item
          label="Description"
          name="description"
          rules={[
            { max: 500, message: 'Description must not exceed 500 characters!' },
          ]}
        >
          <TextArea 
            placeholder="Enter region description (optional)"
            rows={4}
            maxLength={500}
            showCount
          />
        </Form.Item>

        <Form.Item style={{ marginTop: 24, marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={handleCancel} disabled={isLoading}>
              Cancel
            </Button>
            <Button 
              type="primary" 
              htmlType="submit"
              loading={isLoading}
            >
              Create Region
            </Button>
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
};