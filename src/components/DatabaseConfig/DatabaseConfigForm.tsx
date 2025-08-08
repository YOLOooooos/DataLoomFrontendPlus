import React, { useState, useEffect } from 'react';
import { ProFormText, ProFormTextArea, StepsForm } from '@ant-design/pro-components';
import { Form, message } from 'antd';
import DatabaseTypeSelector from './DatabaseTypeSelector';
import DatabasePortInput from './DatabasePortInput';
import { checkDatasource } from '@/services/DataLoom/coreDataSourceController';

interface DatabaseConfigFormProps {
  formRef?: React.RefObject<any>;
  onTestConnection?: (values: any) => Promise<boolean>;
  onSubmit?: (values: any) => Promise<boolean>;
  initialValues?: any;
}

const DatabaseConfigForm: React.FC<DatabaseConfigFormProps> = ({
  formRef,
  onTestConnection,
  onSubmit,
  initialValues,
}) => {
  const [form] = Form.useForm();
  const [databaseType, setDatabaseType] = useState<string>('mysql');
  const [checkLoading, setCheckLoading] = useState<boolean>(false);

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
      if (initialValues.type) {
        setDatabaseType(initialValues.type);
      }
    }
  }, [initialValues, form]);

  const testConnect = async () => {
    try {
      setCheckLoading(true);
      const values = await form.validateFields();

      // 构造数据库配置对象
      const config = {
        ...values,
        type: databaseType,
      };

      const res = await checkDatasource(config);
      if (res?.code === 0) {
        // 修改：后端成功返回码是0
        message.success('数据库连接测试成功！');
        if (onTestConnection) {
          return await onTestConnection(config);
        }
        return true;
      } else {
        message.error(res?.message || '数据库连接测试失败');
        return false;
      }
    } catch (error) {
      console.error('连接测试失败:', error);
      message.error('连接测试失败，请检查配置');
      return false;
    } finally {
      setCheckLoading(false);
    }
  };

  const handleDatabaseTypeChange = (value: string) => {
    setDatabaseType(value);
    // 更新表单的type字段
    form.setFieldsValue({ type: value });
  };

  return (
    <StepsForm.StepForm
      formRef={formRef}
      form={form}
      name="databaseConfig"
      title="数据库配置信息"
      onFinish={async (values) => {
        const config = {
          ...values,
          type: databaseType,
        };

        if (onSubmit) {
          return await onSubmit(config);
        }
        return true;
      }}
    >
      <ProFormText
        name="name"
        width="md"
        label="数据源名称"
        placeholder="请输入数据源名称"
        rules={[
          { required: true, message: '请输入数据源名称' },
          { min: 2, max: 50, message: '名称长度应在2-50个字符之间' },
        ]}
      />

      <ProFormTextArea
        name="description"
        label="描述"
        width="lg"
        placeholder="描述数据源的来源、用途等信息（可选）"
        fieldProps={{
          maxLength: 200,
          showCount: true,
          autoSize: { minRows: 2, maxRows: 4 },
        }}
      />

      <DatabaseTypeSelector value={databaseType} onChange={handleDatabaseTypeChange} />

      <ProFormText
        name="host"
        width="md"
        label="主机地址"
        placeholder="请输入主机IP地址或域名"
        rules={[
          { required: true, message: '请输入主机地址' },
          {
            pattern:
              /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$|^[a-zA-Z0-9][-a-zA-Z0-9]{0,62}(\.[a-zA-Z0-9][-a-zA-Z0-9]{0,62})*$/,
            message: '请输入有效的IP地址或域名',
          },
        ]}
      />

      <DatabasePortInput databaseType={databaseType} form={form} />

      <ProFormText
        name="dataBaseName"
        width="md"
        label="数据库名称"
        placeholder="请输入要连接的数据库名称"
        rules={[
          { required: true, message: '请输入数据库名称' },
          {
            pattern: /^[a-zA-Z][a-zA-Z0-9_]*$/,
            message: '数据库名称必须以字母开头，只能包含字母、数字和下划线',
          },
        ]}
      />

      <ProFormText
        name="userName"
        width="md"
        label="用户名"
        placeholder="请输入数据库用户名"
        rules={[
          { required: true, message: '请输入数据库用户名' },
          { min: 1, max: 50, message: '用户名长度应在1-50个字符之间' },
        ]}
      />

      <ProFormText.Password
        name="password"
        width="md"
        label="密码"
        placeholder="请输入数据库密码"
        rules={[{ required: true, message: '请输入数据库密码' }]}
        fieldProps={{
          visibilityToggle: true,
        }}
      />

      {/* 隐藏字段用于存储数据库类型 */}
      <Form.Item name="type" hidden>
        <input />
      </Form.Item>

      <div style={{ marginTop: 16 }}>
        <button
          type="button"
          onClick={testConnect}
          disabled={checkLoading}
          style={{
            padding: '6px 16px',
            borderRadius: '6px',
            border: '1px solid #d9d9d9',
            backgroundColor: checkLoading ? '#f5f5f5' : '#fff',
            color: checkLoading ? '#999' : '#333',
            cursor: checkLoading ? 'not-allowed' : 'pointer',
          }}
        >
          {checkLoading ? '测试中...' : '测试连接'}
        </button>
        <span style={{ marginLeft: 8, color: '#666', fontSize: '14px' }}>
          建议在提交前测试数据库连接
        </span>
      </div>
    </StepsForm.StepForm>
  );
};

export default DatabaseConfigForm;
