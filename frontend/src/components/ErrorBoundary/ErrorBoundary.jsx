import React from 'react';
import { Result, Button } from 'antd';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Result
          status="500"
          title="500"
          subTitle="Oprostite, dogodila se greška."
          extra={
            <Button type="primary" onClick={() => window.location.reload()}>
              Ponovno učitaj stranicu
            </Button>
          }
        />
      );
    }

    return this.props.children;
  }
}