import { Button, Card, Col, Form, message, Row, Space } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import React, { useEffect, useState } from 'react';
import { useModel } from '@@/exports';
import AiWebSocket from '@/components/WebSocket/AiWebSocket';
import { chatWithAssistant } from '@/services/DataLoom/aiController';
import ReactMarkdown from 'react-markdown';
import { useParams } from 'react-router';
import { getAiRoleById } from '@/services/DataLoom/aiRoleController';
import WebSocketComponent from '@/components/WebSocket';
import { useSimpleWebSocket } from '@/hooks/useWebSocket';

/**
 * 添加图表页面
 * @constructor
 */

const ChatWithAssistant: React.FC = () => {
  const [submitting, setSubmitting] = useState<boolean>(false);
  const { initialState } = useModel('@@initialState');
  const { currentUser } = initialState ?? {};
  const [result, setResult] = useState('');
  const [assistant, setAssistant] = useState<API.AiRole>({});
  // const [loading, setLoading] = useState(false);
  const params = useParams();

  const loadData = async () => {
    const res = await getAiRoleById(params);
    setLoading(true);
    if (res.data) {
      setAssistant(res.data);
    } else {
      message.error('系统异常');
    }
    setLoading(false);
  };

  // 加载数据
  useEffect(() => {
    loadData();
  }, [params.id]);

  // WebSocket消息处理函数
  const handleWebSocketMessage = (data: any) => {
    console.log('收到消息：', data);
    if (data.type === 'end') {
      // 结束会话
      setSubmitting(false);
    } else {
      setResult((result) => result + data.content);
    }
  };

  // 使用统一的WebSocket Hook
  useSimpleWebSocket('WS_AI', handleWebSocketMessage);

  /**
   * 提交
   * @param values
   */
  const onFinish = async (values: any) => {
    // 清空上一次的内容
    setResult('');
    if (values.text === '') {
      message.info('请先输入内容');
      return;
    }
    // 避免重复提交
    if (submitting) {
      return;
    }
    setSubmitting(true);
    // 对接后端，上传数据
    const params = {
      assistantId: assistant.id,
      ...values,
    };
    try {
      const res = await chatWithAssistant(params);
      if (!res?.data) {
        message.error('分析失败, ' + res.message);
      }
    } catch (e: any) {
      message.error('分析失败，' + e.message);
    }
  };

  return (
    <div className="add-chart">
      <WebSocketComponent userId={currentUser?.id}></WebSocketComponent>
      <AiWebSocket></AiWebSocket>
      <Row gutter={24}>
        <Col span={12}>
          <Card title="AI助手">
            <Form
              name="addChart"
              labelAlign="left"
              labelCol={{ span: 4 }}
              wrapperCol={{ span: 16 }}
              onFinish={onFinish}
              initialValues={{}}
            >
              <Form.Item
                name="text"
                label="提问:"
                rules={[{ required: true, message: '请输入分析目标' }]}
              >
                <TextArea placeholder="请输入你的问题，比如：今天天气怎么样? 提问一次消耗1积分" />
              </Form.Item>

              <Form.Item wrapperCol={{ span: 16, offset: 4 }}>
                <Space>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={submitting}
                    disabled={submitting}
                  >
                    提交
                  </Button>
                  <Button htmlType="reset">重置</Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>
        <Col span={12}>
          <Card title={assistant.assistantName}>
            <ReactMarkdown>{result}</ReactMarkdown>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
export default ChatWithAssistant;
