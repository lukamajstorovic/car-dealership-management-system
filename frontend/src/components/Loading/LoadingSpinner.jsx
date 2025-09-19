import React from 'react';
import { Spin } from 'antd';

export const LoadingSpinner = ({ 
  size = 'default', 
  tip = 'Učitavam...' 
}) => {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '200px' 
    }}>
      <Spin size={size} tip={tip} />
    </div>
  );
};