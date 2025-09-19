import React, { useEffect } from 'react';
import { Modal, Form, Input, Button, Select, message } from 'antd';
import { useUpdateDealershipMutation } from '@/services/dealershipApi.js';
import { useGetRegionsListQuery } from '@/services/regionApi.js';

const { TextArea } = Input;
const { Option } = Select;

export const EditDealershipModal = ({ open, onCancel, onSuccess, dealership }) => {
  const [form] = Form.useForm();
  const [updateDealership, { isLoading }] = useUpdateDealershipMutation();
  const { data: regions = [] } = useGetRegionsListQuery();

  // Pre-populate form when dealership data is available
  useEffect(() => {
    if (dealership && open) {
      form.setFieldsValue({
        name: dealership.name,
        address: dealership.address || '',
        phoneNumber: dealership.phoneNumber || '',
        managerEmail: dealership.managerEmail || '',
        regionId: dealership.region?.id,
      });
    }
  }, [dealership, open, form]);

  const handleSubmit = async (values) => {
    try {
      // Transform the form data to match backend expectations
      const dealershipData = {
        name: values.name,
        address: values.address,
        phoneNumber: values.phoneNumber,
        managerEmail: values.managerEmail,
        region: { id: values.regionId } // Backend expects region object with id
      };
      
      await updateDealership({ id: dealership.id, ...dealershipData }).unwrap();
      message.success('Dealership updated successfully!');
      form.resetFields();
      onSuccess?.();
    } catch (error) {
      const errorMessage = error?.data?.message || 'Failed to update dealership';
      message.error(errorMessage);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel?.();
  };

  return (
    <Modal
      title={`Edit Dealership: ${dealership?.name || ''}`}
      open={open}
      onCancel={handleCancel}
      footer={null}
      destroyOnClose
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
      >
        <Form.Item
          label="Dealership Name"
          name="name"
          rules={[
            { required: true, message: 'Please enter dealership name!' },
            { min: 2, message: 'Dealership name must be at least 2 characters!' },
            { max: 100, message: 'Dealership name must not exceed 100 characters!' },
          ]}
        >
          <Input 
            placeholder="Enter dealership name"
            maxLength={100}
            showCount
          />
        </Form.Item>

        <Form.Item
          label="Address"
          name="address"
          rules={[
            { max: 500, message: 'Address must not exceed 500 characters!' },
          ]}
        >
          <TextArea 
            placeholder="Enter dealership address"
            rows={3}
            maxLength={500}
            showCount
          />
        </Form.Item>

        <Form.Item
          label="Phone Number"
          name="phoneNumber"
          rules={[
            { max: 20, message: 'Phone number must not exceed 20 characters!' },
            { 
              pattern: /^[+]?[\d\s\-\(\)]+$/, 
              message: 'Please enter a valid phone number!' 
            },
          ]}
        >
          <Input 
            placeholder="Enter phone number"
            maxLength={20}
          />
        </Form.Item>

        <Form.Item
          label="Manager Email"
          name="managerEmail"
          rules={[
            { type: 'email', message: 'Please enter a valid email address!' },
            { max: 255, message: 'Email must not exceed 255 characters!' },
          ]}
        >
          <Input 
            placeholder="Enter manager email"
            maxLength={255}
          />
        </Form.Item>

        <Form.Item
          label="Region"
          name="regionId"
          rules={[
            { required: true, message: 'Please select a region!' },
          ]}
        >
          <Select 
            placeholder="Select a region"
            showSearch
            filterOption={(input, option) =>
              (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
            }
          >
            {regions.map(region => (
              <Option key={region.id} value={region.id}>
                {region.name}
              </Option>
            ))}
          </Select>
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
              Update Dealership
            </Button>
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
};