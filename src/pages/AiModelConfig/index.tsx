import React, { useState, useEffect, useRef } from 'react';
import {
  ProTable,
  ProColumns,
  ModalForm,
  ProFormText,
  ProFormSelect,
  ProFormTextArea,
  ActionType,
} from '@ant-design/pro-components';
import { Button, message, Popconfirm, Space, Switch, Form } from 'antd';
import { PlusOutlined, SettingOutlined, ApiOutlined } from '@ant-design/icons';
import {
  getSupportedModelTypes,
  getUserAiModelConfigs,
  saveAiModelConfig,
  testAiModelConnection,
  deleteAiModelConfig,
  updateAiModelConfigStatus,
} from '@/services/DataLoom/aiModelController';

/**
 * AI模型配置页面
 * @author DataLoom Team
 */
const AiModelConfig: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<API.UserAiModelConfigVO | undefined>();
  const [modelTypes, setModelTypes] = useState<API.AiModelMeta[]>([]);
  const [selectedModelType, setSelectedModelType] = useState<string>('');
  const [testLoading, setTestLoading] = useState<Record<string, boolean>>({});
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();

  // 获取支持的模型类型
  const fetchModelTypes = async () => {
    try {
      const response = await getSupportedModelTypes();

      if (response && response.code === 0 && response.data) {
        setModelTypes(response.data);
      } else {
        message.error(`获取模型类型失败: ${response?.message || '未知错误'}`);

        // 默认数据用于开发/本地测试
        const defaultTypes = [
          {
            id: 1,
            modelType: 'kimi',
            modelName: 'Kimi AI',
            provider: 'Moonshot',
            description: '月之暗面出品的长文本AI模型',
            defaultBaseUrl: 'https://api.moonshot.cn/v1',
            configFields:
              '{"fields":[{"name":"apiKey","label":"API Key","type":"password","required":true}]}',
            isActive: true,
            sortOrder: 1,
          },
        ];
        setModelTypes(defaultTypes);
      }
    } catch (error) {
      message.error('获取模型类型失败，请检查网络连接');

      // 设置默认数据
      const defaultTypes = [
        {
          id: 1,
          modelType: 'kimi',
          modelName: 'Kimi AI',
          provider: 'Moonshot',
          description: '月之暗面出品的长文本AI模型',
          defaultBaseUrl: 'https://api.moonshot.cn/v1',
          configFields:
            '{"fields":[{"name":"apiKey","label":"API Key","type":"password","required":true}]}',
          isActive: true,
          sortOrder: 1,
        },
      ];
      setModelTypes(defaultTypes);
    }
  };

  useEffect(() => {
    fetchModelTypes();
  }, []);

  // 测试连接
  const handleTestConnection = async (record: API.UserAiModelConfigVO) => {
    // 安全检查
    if (record.id === null) {
      message.error('缺少记录ID，无法测试连接');
      return;
    }
    if (!record.modelType) {
      message.error('缺少模型类型，无法测试连接');
      return;
    }

    const loadingKey = record.id;
    setTestLoading((prev) => ({ ...prev, [loadingKey]: true }));

    try {
      // 使用现有配置测试连接（后端会使用存储的真实API Key）
      const testData: API.TestModelConnectionRequest = {
        modelType: record.modelType,
        apiKey: 'USE_EXISTING', // 特殊标识，告诉后端使用已存储的API Key
        baseUrl: record.baseUrl,
        extraParams: record.extraParams,
      };

      const result = await testAiModelConnection(testData);

      if (result.code === 0) {
        message.success('连接测试成功！');
      } else {
        message.error(`连接测试失败：${result.message || '请检查配置'}`);
      }
    } catch (error) {
      console.error('测试连接异常:', error);
      message.error('连接测试失败，请检查网络连接或在编辑界面重新配置');
    } finally {
      setTestLoading((prev) => ({ ...prev, [loadingKey]: false }));
    }
  };

  // 删除配置
  const handleDelete = async (configId: number) => {
    try {
      await deleteAiModelConfig(configId);
      message.success('删除成功');
      actionRef.current?.reload();
    } catch (error) {
      message.error('删除失败');
    }
  };

  // 表格列定义
  const columns: ProColumns<API.UserAiModelConfigVO>[] = [
    {
      title: 'AI模型',
      dataIndex: 'modelName',
      key: 'modelName',
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <div style={{ fontWeight: 500, color: '#1890ff' }}>
            <ApiOutlined style={{ marginRight: 4 }} />
            {text}
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.provider}</div>
        </Space>
      ),
    },
    {
      title: 'API Key',
      dataIndex: 'apiKeyMasked',
      key: 'apiKeyMasked',
      render: (text) => (
        <code
          style={{
            background: '#f6f8fa',
            padding: '2px 6px',
            borderRadius: '3px',
            fontSize: '12px',
          }}
        >
          {text || '未配置'}
        </code>
      ),
    },
    {
      title: '状态',
      dataIndex: 'isEnabled',
      key: 'isEnabled',
      render: (enabled, record) => (
        <Switch
          checked={enabled}
          size="small"
          onChange={async (checked) => {
            try {
              await updateAiModelConfigStatus(record.id!, checked);
              message.success(checked ? '已启用' : '已禁用');
              actionRef.current?.reload();
            } catch (error) {
              message.error('状态更新失败');
            }
          }}
        />
      ),
    },
    {
      title: '配置时间',
      dataIndex: 'createdTime',
      key: 'createdTime',
      width: 150,
      render: (text) => (text ? new Date(text).toLocaleDateString() : '-'),
    },
    {
      title: '操作',
      valueType: 'option',
      key: 'option',
      width: 200,
      render: (text, record) => [
        <Button
          key="edit"
          type="link"
          size="small"
          onClick={() => {
            setCurrentRecord(record);
            setSelectedModelType(record.modelType || '');
            // 重置编辑表单避免数据污染
            editForm.resetFields();
            setEditModalVisible(true);
            // 延迟设置，确保表单字段已渲染和模态框已打开
            setTimeout(() => {
              // 强制重置所有可能的apiKey相关字段
              editForm.setFieldsValue({
                apiKey: '',
                api_key: '',
                API_KEY: '',
              });
            }, 200);
          }}
        >
          编辑
        </Button>,
        <Button
          key="test"
          type="link"
          size="small"
          loading={testLoading[record.id!]}
          onClick={() => handleTestConnection(record)}
        >
          测试连接
        </Button>,
        <Popconfirm
          key="delete"
          title="确定删除此配置？"
          onConfirm={() => handleDelete(record.id!)}
          okText="确定"
          cancelText="取消"
        >
          <Button type="link" danger size="small">
            删除
          </Button>
        </Popconfirm>,
      ],
    },
  ];

  // 渲染配置字段
  const renderConfigFields = (
    modelType: string,
    isEdit: boolean = false,
    record?: API.UserAiModelConfigVO,
  ) => {
    const type = modelTypes.find((t) => t.modelType === modelType);

    if (!type || !type.configFields) {
      return (
        <div
          style={{
            padding: 8,
            background: '#fff7e6',
            border: '1px solid #ffd591',
            borderRadius: 4,
          }}
        >
          <small>⚠️ 未找到模型类型 &ldquo;{modelType}&rdquo; 的配置字段</small>
        </div>
      );
    }

    try {
      const configFields = JSON.parse(type.configFields);
      const fields = configFields.fields || [];

      if (fields.length === 0) {
        return (
          <div
            style={{
              padding: 8,
              background: '#fff7e6',
              border: '1px solid #ffd591',
              borderRadius: 4,
            }}
          >
            <small>⚠️ 模型类型 &ldquo;{modelType}&rdquo; 没有配置字段</small>
          </div>
        );
      }

      return (
        <>
          {fields.map((field: any) => {
            // 密码类型字段
            if (field.type === 'password') {
              const getPlaceholder = () => {
                if (isEdit) {
                  // 编辑模式下，显示脱敏的API Key作为占位符提示
                  return record?.apiKeyMasked
                    ? `当前: ${record.apiKeyMasked}，留空保持不变`
                    : `留空保持原有${field.label}不变`;
                } else {
                  return field.placeholder || `请输入${field.label}`;
                }
              };

              return (
                <ProFormText.Password
                  key={field.name}
                  name={field.name}
                  label={field.label}
                  placeholder={getPlaceholder()}
                  // 不要设置initialValue，让Form的initialValues统一管理
                  rules={
                    isEdit
                      ? []
                      : field.required
                        ? [{ required: true, message: `请输入${field.label}` }]
                        : []
                  }
                />
              );
            }
            // 选择框类型字段
            if (field.type === 'select') {
              return (
                <ProFormSelect
                  key={field.name}
                  name={field.name}
                  label={field.label}
                  placeholder={field.placeholder || `请选择${field.label}`}
                  options={field.options?.map((opt: string) => ({ label: opt, value: opt })) || []}
                  initialValue={field.defaultValue}
                  rules={
                    field.required ? [{ required: true, message: `请选择${field.label}` }] : []
                  }
                />
              );
            }
            // 文本域类型字段
            if (field.type === 'textarea') {
              return (
                <ProFormTextArea
                  key={field.name}
                  name={field.name}
                  label={field.label}
                  placeholder={field.placeholder || `请输入${field.label}`}
                  rules={
                    field.required ? [{ required: true, message: `请输入${field.label}` }] : []
                  }
                />
              );
            }
            // 默认文本类型字段
            return (
              <ProFormText
                key={field.name}
                name={field.name}
                label={field.label}
                placeholder={field.placeholder || `请输入${field.label}`}
                initialValue={field.defaultValue}
                rules={field.required ? [{ required: true, message: `请输入${field.label}` }] : []}
              />
            );
          })}
        </>
      );
    } catch (error) {
      return (
        <div
          style={{
            padding: 8,
            background: '#fff2f0',
            border: '1px solid #ffccc7',
            borderRadius: 4,
          }}
        >
          <small>❌ 解析配置字段失败: {(error as Error).message}</small>
        </div>
      );
    }
  };

  // 测试连接功能（用于弹窗内）
  const handleTestInModal = async (values: any, isEdit: boolean = false) => {
    try {
      // 构建额外参数对象，排除基础字段
      const extraParams: Record<string, any> = {};
      Object.keys(values).forEach((key) => {
        if (['modelType', 'apiKey', 'baseUrl', 'isEnabled'].includes(key)) return;
        const v = values[key];
        if (v !== undefined && v !== null && v !== '') {
          extraParams[key] = v;
        }
      });

      const testData: API.TestModelConnectionRequest = {
        modelType: values.modelType || selectedModelType,
        // 编辑模式下如果没有输入新的API Key，使用特殊标识
        apiKey:
          isEdit && (!values.apiKey || values.apiKey.trim() === '')
            ? 'USE_EXISTING'
            : values.apiKey,
        baseUrl: values.baseUrl,
        extraParams: Object.keys(extraParams).length > 0 ? JSON.stringify(extraParams) : undefined,
      };

      // 新增模式下必须有API Key
      if (!isEdit && (!testData.apiKey || testData.apiKey.trim() === '')) {
        message.error('请先填写API Key');
        return false;
      }

      const result = await testAiModelConnection(testData);

      if (result.code === 0) {
        message.success('连接测试成功！');
        return true;
      } else {
        message.error(`连接测试失败：${result.message || '请检查配置'}`);
        return false;
      }
    } catch (error) {
      console.error('测试连接异常:', error);
      message.error('连接测试失败，请检查网络连接');
      return false;
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <ProTable<API.UserAiModelConfigVO>
        headerTitle={
          <Space>
            <SettingOutlined />
            <span>AI模型配置</span>
          </Space>
        }
        actionRef={actionRef}
        request={async () => {
          try {
            const response = await getUserAiModelConfigs();
            return {
              data: response.data || [],
              success: response.code === 0,
              total: response.data?.length || 0,
            };
          } catch (error) {
            message.error('获取配置列表失败');
            return {
              data: [],
              success: false,
              total: 0,
            };
          }
        }}
        columns={columns}
        rowKey="id"
        search={false}
        pagination={{
          defaultPageSize: 10,
          showQuickJumper: true,
        }}
        toolBarRender={() => [
          <Button
            key="refresh"
            onClick={() => {
              fetchModelTypes();
              actionRef.current?.reload();
            }}
          >
            刷新模型类型
          </Button>,
          <Button
            key="button"
            icon={<PlusOutlined />}
            type="primary"
            onClick={() => {
              setCurrentRecord(undefined);
              setSelectedModelType('');
              // 重置表单
              createForm.resetFields();
              setCreateModalVisible(true);
            }}
          >
            新增配置
          </Button>,
        ]}
      />

      {/* 新增配置弹窗 */}
      <ModalForm
        title="新增AI模型配置"
        width={600}
        open={createModalVisible}
        onOpenChange={(visible) => {
          setCreateModalVisible(visible);
          if (!visible) {
            // 关闭弹窗时重置状态和表单
            setSelectedModelType('');
            createForm.resetFields();
          }
        }}
        form={createForm}
        onFinish={async (values) => {
          try {
            // 获取选中的模型类型信息
            const selectedModelMeta = modelTypes.find(
              (item) => item.modelType === values.modelType,
            );
            if (!selectedModelMeta) {
              message.error('未找到对应的模型类型信息');
              return false;
            }

            // 构建额外参数（排除基础字段）
            const extraParams: Record<string, any> = {};
            Object.keys(values).forEach((key) => {
              if (['modelType', 'apiKey', 'baseUrl', 'isEnabled'].includes(key)) return;
              const v = values[key];
              if (v !== undefined && v !== null && v !== '') {
                extraParams[key] = v;
              }
            });

            const saveData: API.SaveAiModelConfigRequest = {
              modelType: values.modelType,
              modelName: selectedModelMeta.modelName, // 添加模型显示名称
              apiKey: values.apiKey,
              baseUrl: values.baseUrl || selectedModelMeta.defaultBaseUrl, // 使用默认URL如果未填写
              extraParams:
                Object.keys(extraParams).length > 0 ? JSON.stringify(extraParams) : undefined,
              isEnabled: true,
            };

            await saveAiModelConfig(saveData);
            message.success('配置保存成功');
            setCreateModalVisible(false);
            setSelectedModelType('');
            createForm.resetFields();
            actionRef.current?.reload();
            return true;
          } catch (error) {
            message.error('保存配置失败');
            return false;
          }
        }}
        submitter={{
          render: (props, doms) => [
            ...doms,
            <Button
              key="test"
              onClick={async () => {
                const values = await createForm?.validateFields();
                if (values) {
                  await handleTestInModal(values, false); // 新增模式
                }
              }}
            >
              测试连接
            </Button>,
          ],
        }}
      >
        <ProFormSelect
          name="modelType"
          label={`AI模型类型 (${modelTypes.length}个可选)`}
          placeholder="请选择要配置的AI模型"
          options={modelTypes.map((item) => ({
            label: `${item.modelName || item.modelType} (${item.provider})`,
            value: item.modelType,
            description: item.description,
          }))}
          onChange={(value) => {
            setSelectedModelType(value);
            // 清除表单中的动态字段
            const formValues = createForm.getFieldsValue();
            const fieldsToReset: any = {};

            // 保留基础字段
            fieldsToReset.modelType = value;
            fieldsToReset.baseUrl = formValues.baseUrl;

            // 重置其他动态字段
            createForm.setFieldsValue(fieldsToReset);
          }}
          rules={[{ required: true, message: '请选择AI模型类型' }]}
          fieldProps={{
            optionRender: (option) => (
              <div style={{ padding: '4px 0' }}>
                <div style={{ fontWeight: 500 }}>{option.label}</div>
                {option.description && (
                  <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                    {option.description}
                  </div>
                )}
              </div>
            ),
          }}
        />

        {selectedModelType && renderConfigFields(selectedModelType)}

        <ProFormText
          name="baseUrl"
          label="基础URL（可选）"
          placeholder="留空使用默认URL"
          tooltip="如果需要使用自定义的API地址，请填写此字段"
        />
      </ModalForm>

      {/* 编辑配置弹窗 */}
      <ModalForm
        title="编辑AI模型配置"
        width={600}
        open={editModalVisible}
        onOpenChange={(visible) => {
          setEditModalVisible(visible);
          if (!visible) {
            // 关闭弹窗时重置状态
            setSelectedModelType('');
            editForm.resetFields();
          }
        }}
        form={editForm}
        initialValues={(() => {
          if (!currentRecord) return {};

          // 基础字段
          const initialValues: any = {
            apiKey: '', // 不显示真实API Key，用脱敏数据作为占位符提示
            baseUrl: currentRecord.baseUrl,
            isEnabled: currentRecord.isEnabled,
          };

          // 解析并设置额外参数（排除敏感字段）
          if (currentRecord.extraParams) {
            try {
              const extraParamsObj = JSON.parse(currentRecord.extraParams);
              const safeExtraParams: Record<string, any> = {};
              Object.keys(extraParamsObj).forEach((k) => {
                if (k === 'apiKey' || k === 'api_key') return;
                safeExtraParams[k] = extraParamsObj[k];
              });
              Object.assign(initialValues, safeExtraParams);
            } catch (error) {
              console.error('解析额外参数失败:', error);
            }
          }

          return initialValues;
        })()}
        onFinish={async (values) => {
          try {
            if (!currentRecord) {
              message.error('当前记录丢失，无法保存');
              return false;
            }

            // 获取当前记录的模型类型信息
            const selectedModelMeta = modelTypes.find(
              (item) => item.modelType === currentRecord.modelType,
            );
            if (!selectedModelMeta) {
              message.error('未找到对应的模型类型信息');
              return false;
            }

            // 分离基础字段和额外字段（这里会使用 _apiKey 和 _baseUrl）
            const { apiKey: _apiKey, baseUrl: _baseUrl, ...extraFields } = values;

            // 构建额外参数（排除基础字段）
            const extraParams: Record<string, any> = {};
            Object.keys(extraFields).forEach((key) => {
              if (
                extraFields[key] !== undefined &&
                extraFields[key] !== null &&
                extraFields[key] !== ''
              ) {
                extraParams[key] = extraFields[key];
              }
            });

            const saveData: API.SaveAiModelConfigRequest = {
              modelType: currentRecord.modelType,
              modelName: selectedModelMeta.modelName, // 添加模型显示名称
              // 如果用户没有重新填写apiKey（为空），则不包含 apiKey 字段
              ...(typeof _apiKey === 'string' && _apiKey.trim() !== '' ? { apiKey: _apiKey } : {}),
              baseUrl: _baseUrl || selectedModelMeta.defaultBaseUrl, // 使用默认URL如果未填写
              extraParams:
                Object.keys(extraParams).length > 0 ? JSON.stringify(extraParams) : undefined,
              isEnabled: values.isEnabled ?? true,
            };

            await saveAiModelConfig(saveData);
            message.success('配置更新成功');
            setEditModalVisible(false);
            setSelectedModelType('');
            editForm.resetFields();
            actionRef.current?.reload();
            return true;
          } catch (error) {
            message.error('更新配置失败');
            return false;
          }
        }}
        submitter={{
          render: (props, doms) => [
            ...doms,
            <Button
              key="test"
              onClick={async () => {
                const values = await editForm?.validateFields();
                if (values) {
                  await handleTestInModal(values, true); // 编辑模式
                }
              }}
            >
              测试连接
            </Button>,
          ],
        }}
      >
        <div style={{ marginBottom: 16, padding: 12, background: '#f6f8fa', borderRadius: 4 }}>
          <div style={{ fontWeight: 500, color: '#1890ff' }}>
            {currentRecord?.modelName} ({currentRecord?.provider})
          </div>
          {currentRecord?.description && (
            <div style={{ fontSize: '12px', color: '#666', marginTop: 4 }}>
              {currentRecord.description}
            </div>
          )}
        </div>

        <div
          style={{
            marginBottom: 16,
            padding: 12,
            background: '#fff7e6',
            border: '1px solid #ffd591',
            borderRadius: 4,
          }}
        >
          <div style={{ fontSize: '12px', color: '#faad14' }}>
            💡 <strong>编辑提示：</strong>API Key字段留空将保持原有配置不变，只有重新填写才会更新。
          </div>
        </div>

        {selectedModelType && renderConfigFields(selectedModelType, true, currentRecord)}

        <ProFormText name="baseUrl" label="基础URL（可选）" placeholder="留空使用默认URL" />
      </ModalForm>
    </div>
  );
};

export default AiModelConfig;
