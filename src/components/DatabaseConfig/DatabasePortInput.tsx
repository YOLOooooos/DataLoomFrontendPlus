import React, { useEffect } from 'react';
import { ProFormText } from '@ant-design/pro-components';

interface DatabasePortInputProps {
  databaseType?: string;
  form?: any;
  value?: string;
  onChange?: (value: string) => void;
}

// 默认端口映射
const defaultPorts: Record<string, string> = {
  mysql: '3306',
  oracle: '1521',
  dameng: '5236',
  postgresql: '5432',
  sqlserver: '1433',
};

const DatabasePortInput: React.FC<DatabasePortInputProps> = ({
  databaseType,
  form,
  value,
  onChange,
}) => {
  useEffect(() => {
    // 当数据库类型改变时，自动填入默认端口
    if (databaseType && defaultPorts[databaseType] && form) {
      const currentPort = form.getFieldValue('port');
      // 只有当端口为空或者是其他数据库的默认端口时才自动设置
      if (!currentPort || Object.values(defaultPorts).includes(currentPort)) {
        form.setFieldsValue({ port: defaultPorts[databaseType] });
        if (onChange) {
          onChange(defaultPorts[databaseType]);
        }
      }
    }
  }, [databaseType, form, onChange]);

  const placeholder =
    databaseType && defaultPorts[databaseType]
      ? `默认端口: ${defaultPorts[databaseType]}`
      : '请输入端口号';

  return (
    <ProFormText
      name="port"
      width="md"
      label="端口"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      rules={[
        { required: true, message: '请输入端口号' },
        {
          pattern: /^[1-9]\d{0,4}$/,
          message: '请输入有效的端口号（1-65535）',
        },
      ]}
      fieldProps={{
        maxLength: 5,
      }}
    />
  );
};

export default DatabasePortInput;
