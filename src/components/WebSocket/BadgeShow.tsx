import React from 'react';
import { useSimpleWebSocket } from '@/hooks/useWebSocket';

interface BadgeShowProps {
  userId: string | number;
  onShow: (checked: boolean) => void;
}

const BadgeShow: React.FC<BadgeShowProps> = ({ userId, onShow }) => {
  const handleMessage = (data: any) => {
    console.log('收到消息：', data);
    console.log('徽标显示');
    onShow(true);
  };

  // 使用统一的WebSocket Hook
  useSimpleWebSocket('WS_WEBSOCKET', handleMessage, userId);

  return <></>;
};

export default BadgeShow;
