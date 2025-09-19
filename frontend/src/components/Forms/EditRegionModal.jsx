import React, { useEffect } from 'react';
import { Modal, Form, Input, Button, message } from 'antd';
import { useUpdateRegionMutation } from '@/services/regionApi.js';

const { TextArea } = Input;

export const EditRegionModal = ({ open, onCancel, onSuccess, region }) => {
  const [form] = Form.useForm();
  const [updateRegion, { isLoading }] = useUpdateRegionMutation();

  // Pre-populate form when region data is available
  useEffect(() => {
    if (region && open) {
      form.setFieldsValue({
        name: region.name,
        description: region.description || '',
      });
    }
  }, [region, open, form]);

  const handleSubmit = async (values) => {
    try {
      await updateRegion({ id: region.id, ...values }).unwrap();
      message.success('Region updated successfully!');
      form.resetFields();
      onSuccess?.();
    } catch (error) {
      const errorMessage = error?.data?.message || 'Failed to update region';
      message.error(errorMessage);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel?.();
  };

  return (
    <Modal
      title={`Edit Region: ${region?.name || ''}`}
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
              Update Region
            </Button>
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
};