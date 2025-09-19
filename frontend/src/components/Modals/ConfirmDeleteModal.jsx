import React from 'react';
import { Modal, Typography, Button, Space, Alert } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

export const ConfirmDeleteModal = ({ 
  open, 
  onCancel, 
  onConfirm, 
  loading = false,
  title,
  entityName,
  entityType = 'item',
  warningMessage,
  impactDetails = []
}) => {
  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ExclamationCircleOutlined style={{ color: '#faad14', fontSize: 18 }} />
          {title || `Delete ${entityType}`}
        </div>
      }
      open={open}
      onCancel={onCancel}
      footer={null}
      width={500}
      destroyOnClose
    >
      <div style={{ padding: '16px 0' }}>
        <Text style={{ fontSize: 16, display: 'block', marginBottom: 16 }}>
          Are you sure you want to delete <Text strong>"{entityName}"</Text>?
        </Text>
        
        {warningMessage && (
          <Alert
            message="Warning"
            description={warningMessage}
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}
        
        {impactDetails.length > 0 && (
          <Alert
            message="This action will affect:"
            description={
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {impactDetails.map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ul>
            }
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}
        
        <Alert
          message="This action cannot be undone."
          type="error"
          showIcon
          style={{ marginBottom: 24 }}
        />
        
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button 
            type="primary" 
            danger
            onClick={onConfirm}
            loading={loading}
          >
            Delete {entityType}
          </Button>
        </div>
      </div>
    </Modal>
  );
};