/**
 * API 配置文件
 * 统一管理所有后端服务的地址配置
 */

const { REACT_APP_ENV = 'dev' } = process.env;

// 简化的环境配置 - 减少重复代码
const ENVIRONMENTS = {
  dev: {
    host: '127.0.0.1',
    ports: { main: 8081, points: 8082, chat: 8080 },
  },
  test: {
    host: '10.2.7.38',
    ports: { main: 8081, points: 8082, chat: 8080 },
  },
  pre: {
    host: '101.126.147.234',
    ports: { main: 8081, points: 8082, chat: 8080 },
  },
  prod: {
    host: '101.126.147.234',
    ports: { main: 8081, points: 8082, chat: 8080 },
  },
};

// 获取当前环境配置
const currentEnv = ENVIRONMENTS[REACT_APP_ENV as keyof typeof ENVIRONMENTS] || ENVIRONMENTS.dev;

// 导出配置
export const API_ENDPOINTS = {
  // HTTP API 地址
  DATALOOM_API: `http://${currentEnv.host}:${currentEnv.ports.main}/api`,
  POINTS_API: `http://${currentEnv.host}:${currentEnv.ports.points}/api`,
  CHAT_UI: `http://${currentEnv.host}:${currentEnv.ports.chat}`,

  // WebSocket 地址
  WS_BASE_URL: `ws://${currentEnv.host}:${currentEnv.ports.main}`,
  WS_WEBSOCKET: `ws://${currentEnv.host}:${currentEnv.ports.main}/api/websocket`,
  WS_AI: `ws://${currentEnv.host}:${currentEnv.ports.main}/api/websocket/ai`,
  WS_CHART: `ws://${currentEnv.host}:${currentEnv.ports.main}/api/websocket/chart`,
  WS_SQL: `ws://${currentEnv.host}:${currentEnv.ports.main}/api/websocket/sql`,
  WS_BUDGE: `ws://${currentEnv.host}:${currentEnv.ports.main}/api/websocket/budge`,

  // 特殊配置
  CHAT_IFRAME: `http://${currentEnv.host}:${currentEnv.ports.chat}/ui/chat/51ccbe5c7543677a`,

  // OpenAPI 文档地址
  DATALOOM_DOCS: `http://${currentEnv.host}:${currentEnv.ports.main}/api/v3/api-docs`,
  POINTS_DOCS: `http://${currentEnv.host}:${currentEnv.ports.points}/api/v3/api-docs`,
};

// 导出环境类型
export type EnvironmentType = keyof typeof ENVIRONMENTS;

// 导出当前环境
export const CURRENT_ENV: EnvironmentType = REACT_APP_ENV as EnvironmentType;

// 统一的WebSocket连接工具
export const createWebSocket = (
  endpoint: keyof Pick<
    typeof API_ENDPOINTS,
    'WS_WEBSOCKET' | 'WS_AI' | 'WS_CHART' | 'WS_SQL' | 'WS_BUDGE'
  >,
  userId?: string | number,
) => {
  const url = API_ENDPOINTS[endpoint];
  return new WebSocket(userId ? `${url}/${userId}` : url);
};

// 工具函数：构建WebSocket URL (兼容旧版本)
export const buildWebSocketUrl = (path: string, userId?: string | number) => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const baseUrl = API_ENDPOINTS.WS_BASE_URL;
  const fullPath = `${baseUrl}${cleanPath}`;

  return userId ? `${fullPath}/${userId}` : fullPath;
};

// 工具函数：构建API URL (兼容旧版本)
export const buildApiUrl = (service: 'dataloom' | 'points', path: string) => {
  const baseUrl = service === 'dataloom' ? API_ENDPOINTS.DATALOOM_API : API_ENDPOINTS.POINTS_API;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};

export default API_ENDPOINTS;
