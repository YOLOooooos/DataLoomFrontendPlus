import { useEffect, useRef } from 'react';
import { createWebSocket } from '@/config/api';
import { useModel } from '@umijs/max';

type WebSocketEndpoint = 'WS_WEBSOCKET' | 'WS_AI' | 'WS_CHART' | 'WS_SQL' | 'WS_BUDGE';

export interface UseWebSocketOptions {
  /** 是否自动连接 */
  autoConnect?: boolean;
  /** 连接建立回调 */
  onOpen?: () => void;
  /** 错误回调 */
  onError?: (error: Event) => void;
  /** 连接关闭回调 */
  onClose?: () => void;
}

/**
 * WebSocket统一管理Hook
 * @param endpoint WebSocket端点
 * @param onMessage 消息处理回调
 * @param userId 用户ID，如果不提供则使用当前登录用户ID
 * @param options 连接选项
 */
export const useWebSocket = (
  endpoint: WebSocketEndpoint,
  onMessage: (data: any) => void,
  userId?: string | number,
  options: UseWebSocketOptions = {},
) => {
  const wsRef = useRef<WebSocket | null>(null);
  const { initialState } = useModel('@@initialState');
  const currentUserId = userId || initialState?.currentUser?.id;
  const { autoConnect = true, onOpen, onError, onClose } = options;

  const connect = () => {
    if (!currentUserId) {
      console.warn('WebSocket连接失败: 用户ID未提供');
      return;
    }

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      console.warn('WebSocket已连接，无需重复连接');
      return;
    }

    try {
      const ws = createWebSocket(endpoint, currentUserId);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          // 打印原始消息用于调试
          console.log('WebSocket原始消息:', event.data);

          let data;
          if (typeof event.data === 'string') {
            data = JSON.parse(event.data);
          } else {
            data = event.data;
          }

          console.log('WebSocket解析后数据:', data);
          onMessage(data);
        } catch (error) {
          console.error('WebSocket消息解析失败:', error);
          console.error('原始消息内容:', event.data);

          // 尝试直接传递原始数据
          try {
            onMessage(event.data);
          } catch (secondError) {
            console.error('直接传递原始数据也失败:', secondError);
          }
        }
      };

      ws.onopen = () => {
        console.log(`${endpoint} WebSocket连接已建立`);
        onOpen?.();
      };

      ws.onerror = (error) => {
        console.error(`${endpoint} WebSocket错误:`, error);
        onError?.(error);
      };

      ws.onclose = () => {
        console.log(`${endpoint} WebSocket连接已关闭`);
        onClose?.();
      };
    } catch (error) {
      console.error(`${endpoint} WebSocket创建失败:`, error);
    }
  };

  const disconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };

  const sendMessage = (data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      const message = typeof data === 'string' ? data : JSON.stringify(data);
      wsRef.current.send(message);
    } else {
      console.warn('WebSocket未连接，无法发送消息');
    }
  };

  useEffect(() => {
    if (autoConnect && currentUserId) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [endpoint, currentUserId, autoConnect]);

  return {
    connect,
    disconnect,
    sendMessage,
    webSocket: wsRef.current,
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
  };
};

/**
 * 简化版本的WebSocket Hook，只处理消息接收
 * @param endpoint WebSocket端点
 * @param onMessage 消息处理回调
 * @param userId 用户ID
 */
export const useSimpleWebSocket = (
  endpoint: WebSocketEndpoint,
  onMessage: (data: any) => void,
  userId?: string | number,
) => {
  return useWebSocket(endpoint, onMessage, userId, { autoConnect: true });
};

export default useWebSocket;
