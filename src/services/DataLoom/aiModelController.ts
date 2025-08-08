// @ts-ignore
/* eslint-disable */
import { request } from '@umijs/max';

/** 获取支持的AI模型类型 GET /admin/ai-model/types */
export async function getSupportedModelTypes(options?: { [key: string]: any }) {
  return request<API.BaseResponseListAiModelMeta>('/admin/ai-model/types', {
    method: 'GET',
    ...(options || {}),
  });
}

/** 保存AI模型配置 POST /admin/ai-model/config */
export async function saveAiModelConfig(
  body: API.SaveAiModelConfigRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean>('/admin/ai-model/config', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  });
}

/** 获取用户AI模型配置列表 GET /admin/ai-model/config/list */
export async function getUserAiModelConfigs(options?: { [key: string]: any }) {
  return request<API.BaseResponseListUserAiModelConfigVO>('/admin/ai-model/config/list', {
    method: 'GET',
    ...(options || {}),
  });
}

/** 测试AI模型连接 POST /admin/ai-model/config/test */
export async function testAiModelConnection(
  body: API.TestModelConnectionRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean>('/admin/ai-model/config/test', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  });
}

/** 获取用户可用的AI模型列表 GET /admin/ai-model/available */
export async function getUserAvailableModels(options?: { [key: string]: any }) {
  return request<API.BaseResponseListUserAvailableModelVO>('/admin/ai-model/available', {
    method: 'GET',
    ...(options || {}),
  });
}

/** 删除AI模型配置 DELETE /admin/ai-model/config/{configId} */
export async function deleteAiModelConfig(configId: number, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>(`/admin/ai-model/config/${configId}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

/** 更新AI模型配置状态 PUT /admin/ai-model/config/{configId}/status */
export async function updateAiModelConfigStatus(
  configId: number,
  enabled: boolean,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean>(`/admin/ai-model/config/${configId}/status`, {
    method: 'PUT',
    params: {
      enabled: enabled,
    },
    ...(options || {}),
  });
}

/** AI对话接口 POST /admin/ai-model/chat */
export async function aiModelChat(
  params: {
    message: string;
    modelType: string;
  },
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseString>('/admin/ai-model/chat', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  });
}
