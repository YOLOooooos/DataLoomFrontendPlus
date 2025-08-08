export { default as DatabaseTypeSelector } from './DatabaseTypeSelector';
export { default as DatabasePortInput } from './DatabasePortInput';
export { default as DatabaseConfigForm } from './DatabaseConfigForm';

// 导出类型定义
export type DatabaseType = 'mysql' | 'oracle' | 'dameng' | 'postgresql' | 'sqlserver';

export interface DatabaseConfig {
  name: string;
  description?: string;
  type: DatabaseType;
  host: string;
  port: string;
  dataBaseName: string;
  userName: string;
  password: string;
}

// 数据库类型信息
export const DATABASE_TYPES = {
  mysql: {
    name: 'MySQL',
    defaultPort: '3306',
    description: 'MySQL 5.7+ 数据库',
    color: '#1890ff',
  },
  oracle: {
    name: 'Oracle',
    defaultPort: '1521',
    description: 'Oracle 11g+ 数据库',
    color: '#f50',
  },
  dameng: {
    name: '达梦数据库',
    defaultPort: '5236',
    description: 'DM 达梦数据库 8.0+',
    color: '#52c41a',
  },
  postgresql: {
    name: 'PostgreSQL',
    defaultPort: '5432',
    description: 'PostgreSQL 12+ 数据库',
    color: '#722ed1',
  },
  sqlserver: {
    name: 'SQL Server',
    defaultPort: '1433',
    description: 'Microsoft SQL Server 2017+',
    color: '#fa8c16',
  },
};
