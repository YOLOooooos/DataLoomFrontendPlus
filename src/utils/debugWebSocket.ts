// WebSocket消息调试工具
// 用于分析和调试WebSocket消息格式

export const debugWebSocketMessage = (data: any, context: string = '') => {
  console.group(`🔍 WebSocket调试信息 ${context}`);
  console.log('数据类型:', typeof data);
  console.log('是否为null:', data === null);
  console.log('是否为undefined:', data === undefined);

  if (data && typeof data === 'object') {
    console.log('对象键:', Object.keys(data));
    console.log('数据结构:', JSON.stringify(data, null, 2));

    // 检查常见的智能问数字段
    if (data.type) {
      console.log('✅ type字段存在:', data.type);
    } else {
      console.warn('❌ type字段缺失');
    }

    // 检查records字段 - 可能在根级别或data字段中
    if (data.records) {
      console.log(
        '✅ records字段存在(根级别)，类型:',
        Array.isArray(data.records) ? '数组' : typeof data.records,
      );
      console.log('records长度:', data.records?.length || 0);
    } else if (data.data?.records) {
      console.log(
        '✅ records字段存在(data.records)，类型:',
        Array.isArray(data.data.records) ? '数组' : typeof data.data.records,
      );
      console.log('records长度:', data.data.records?.length || 0);
    } else {
      console.warn('❌ records字段缺失 (检查了根级别和data.records)');
    }

    if (data.message) {
      console.log('✅ message字段存在:', data.message);
      // 如果message是JSON字符串，尝试解析
      if (typeof data.message === 'string' && data.message.startsWith('{')) {
        try {
          const parsed = JSON.parse(data.message);
          console.log('✅ message可解析为JSON:', parsed);
        } catch (e) {
          console.warn('❌ message无法解析为JSON');
        }
      }
    }

    // 检查data字段
    if (data.data) {
      console.log('✅ data字段存在，包含键:', Object.keys(data.data));
    }

    if (data.sql) {
      console.log('✅ sql字段存在:', data.sql);
    }
  } else {
    console.log('原始数据:', data);
  }

  console.groupEnd();
};

export default debugWebSocketMessage;
