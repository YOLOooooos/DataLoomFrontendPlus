import React from 'react';
import { ProFormSelect } from '@ant-design/pro-components';
import { DatabaseOutlined } from '@ant-design/icons';

interface DatabaseTypeSelectorProps {
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}

const databaseTypes = [
  {
    label: (
      <span>
        <DatabaseOutlined style={{ marginRight: 8, color: '#1890ff' }} />
        MySQL
      </span>
    ),
    value: 'mysql',
    description: 'MySQL 5.7+ 数据库',
  },
  {
    label: (
      <span>
        <DatabaseOutlined style={{ marginRight: 8, color: '#f50' }} />
        Oracle
      </span>
    ),
    value: 'oracle',
    description: 'Oracle 11g+ 数据库',
  },
  {
    label: (
      <span>
        <DatabaseOutlined style={{ marginRight: 8, color: '#52c41a' }} />
        达梦数据库
      </span>
    ),
    value: 'dameng',
    description: 'DM 达梦数据库 8.0+',
  },
  {
    label: (
      <span>
        <DatabaseOutlined style={{ marginRight: 8, color: '#722ed1' }} />
        PostgreSQL
      </span>
    ),
    value: 'postgresql',
    description: 'PostgreSQL 12+ 数据库',
  },
  {
    label: (
      <span>
        <DatabaseOutlined style={{ marginRight: 8, color: '#fa8c16' }} />
        SQL Server
      </span>
    ),
    value: 'sqlserver',
    description: 'Microsoft SQL Server 2017+',
  },
];

const DatabaseTypeSelector: React.FC<DatabaseTypeSelectorProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  return (
    <ProFormSelect
      name="databaseType"
      label="数据库类型"
      width="md"
      placeholder="请选择数据库类型"
      value={value}
      onChange={onChange}
      disabled={disabled}
      options={databaseTypes}
      rules={[{ required: true, message: '请选择数据库类型' }]}
      fieldProps={{
        optionRender: (option) => (
          <div style={{ padding: '4px 0' }}>
            <div style={{ fontWeight: 500 }}>{option.label}</div>
            <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
              {databaseTypes.find((db) => db.value === option.value)?.description}
            </div>
          </div>
        ),
      }}
    />
  );
};

export default DatabaseTypeSelector;
