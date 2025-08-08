import React from 'react';
import { notification } from 'antd';
import { history } from '@@/core/history';
import { useSimpleWebSocket } from '@/hooks/useWebSocket';

const WebSocketComponent = (userId: any) => {
  const handleMessage = (data: any) => {
    if (data?.type === 'success') {
      notification.open({
        type: 'success',
        message: data.title,
        description: data.description,
        onClick: () => {
          console.log(data.chartId);
          history.push('/chart_detail/' + data.chartId);
        },
      });
      return;
    }
    if (data?.type === 'error') {
      notification.open({
        type: 'error',
        message: data.title,
        description: data.description,
      });
      return;
    }
  };

  // 使用统一的WebSocket Hook
  useSimpleWebSocket('WS_WEBSOCKET', handleMessage, userId.userId);

  return <></>;
};

export default WebSocketComponent;
