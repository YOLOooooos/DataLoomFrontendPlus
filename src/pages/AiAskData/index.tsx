import { useModel } from '@@/exports';
import {
  Card,
  Col,
  Collapse,
  Dropdown,
  Input,
  message,
  Modal,
  Result,
  Row,
  Space,
  Spin,
  Table,
  Tag,
  Timeline,
  Select,
  Tooltip,
  Button,
} from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import './index.css';
import WebSocketComponent from '@/components/WebSocket';
import {
  DatabaseOutlined,
  LoadingOutlined,
  PlusOutlined,
  SearchOutlined,
  RobotOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import {
  addUserAskSqlHistory,
  deleteUserAskSqlHistory,
  getChatById,
  getUserChatHistory,
  getUserSqlChatRecord,
  queryUserChatForSql,
  userChatForSql,
} from '@/services/DataLoom/aiController';
// 新增AI模型相关API
import { getUserAvailableModels } from '@/services/DataLoom/aiModelController';
import { useSimpleWebSocket } from '@/hooks/useWebSocket';
import { debugWebSocketMessage } from '@/utils/debugWebSocket';
import {
  ModalForm,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProSkeleton,
} from '@ant-design/pro-components';
// @ts-ignore
import { useLocation, history } from 'umi';
import { listUserDataSource } from '@/services/DataLoom/coreDataSourceController';
// @ts-ignore
import Show from '@/pages/AiAskData/component/show';
// @ts-ignore
import { CustomPage, HistoryStatusEnum } from '../../../types/AiAskData';

/**
 * 我的图表页面
 * @constructor
 */
const AiAskData: React.FC = () => {
  const location = useLocation();
  const antIcon = <LoadingOutlined style={{ fontSize: 24 }} spin />;
  const [createModalOpen, handleModalOpen] = useState<boolean>(false);
  const { initialState } = useModel('@@initialState');
  const { currentUser } = initialState ?? {};
  // 当前聊天模型
  const [curModel, setCurModel] = useState<API.GetUserChatHistoryVO>();
  const [loading, setLoading] = useState<boolean>(true);
  const [chatHistory, setChatHistory] = useState<API.GetUserChatHistoryVO[]>();
  // 历史记录
  const [chatRecord, setChatRecord] = useState<API.GetUserSQLChatRecordVO[]>([]);
  // 添加选项
  const [selectItem, setSelectItem] = useState([]);
  // 选项卡
  const [selectIndex, setSelectIndex] = useState<number>(-1);
  // 提交状态
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [curSQL, setCurSQL] = useState<string>('');
  const [result, setResult] = useState<Record<string, any>[]>();
  const [columns, setColumns] = useState<any[]>([]);
  const [content, setContent] = useState<string>('');
  const [systemContent, setSystemContent] = useState<string>('');
  const [status, setStatus] = useState<number>(0);
  const [total, setTotal] = useState<number>();
  const [timelineItems, setTimelineItems] = useState<any[]>([]);

  // =============== 新增AI模型相关状态 ===============
  const [availableModels, setAvailableModels] = useState<API.UserAvailableModelVO[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [modelsLoading, setModelsLoading] = useState<boolean>(false);

  const addFormIndex = [
    {
      name: 'dataId',
      required: true,
      label: '数据源',
      message: '数据源不得为空',
      type: 'select',
      selectItem: selectItem,
    },
  ];

  // 加载页面数据
  const loadData = async () => {
    setLoading(true);
    setSelectItem([]);

    // =============== 新增：加载用户可用的AI模型 ===============
    const loadAiModels = async () => {
      try {
        setModelsLoading(true);
        const modelsResponse = await getUserAvailableModels();
        if (modelsResponse.code === 0 && modelsResponse.data) {
          // 修改：后端成功返回码是0
          setAvailableModels(modelsResponse.data);
          // 默认选择第一个模型
          if (modelsResponse.data.length > 0 && !selectedModel) {
            setSelectedModel(modelsResponse.data[0].modelType);
          }
        }
      } catch (error) {
        console.error('加载AI模型列表失败:', error);
      } finally {
        setModelsLoading(false);
      }
    };

    // 加载用户数据集
    const userDatasourceRes = await listUserDataSource();
    if (userDatasourceRes.code === 0) {
      for (const item of userDatasourceRes.data ?? []) {
        const cur = {
          label: (
            <>
              {item.type === 'excel' && (
                <>
                  <img src={'/assets/Excel.svg'} />
                </>
              )}
              {item.type === 'mysql' && (
                <>
                  <img src={'/assets/Mysql.svg'} />
                </>
              )}
              {item.type === 'api' && (
                <>
                  <img src={'/assets/API.svg'} />
                </>
              )}
              <span
                style={{
                  marginLeft: '10px',
                }}
              >
                {item.name}
              </span>
            </>
          ),
          value: item.id,
        };
        // @ts-ignore
        setSelectItem((result) => [...result, cur]);
      }
    }

    // 加载历史对话
    const historyRes = await getUserChatHistory();
    if (historyRes.data) {
      console.log(historyRes.data);
      setChatHistory(historyRes.data);
    }
    // 加载用户选择的信息
    if (location.search) {
      const chatId = location.search.substring(1, location.search.length);
      // 请求当前模型
      const param = {
        chatId: chatId,
      };
      // @ts-ignore
      const res = await getChatById(param);
      if (res.data) {
        setCurModel(res.data);
      }
    }
    // 获取历史信息

    // =============== 新增：加载AI模型 ===============
    await loadAiModels();

    setLoading(false);
  };

  // 加载对话记录
  const loadRecord = async () => {
    const chatRecordParam = { chatId: curModel?.chatId };
    // 获取对应的数据源信息

    // 加载用户对话历史
    const chatRecordRes = await getUserSqlChatRecord(chatRecordParam);
    if (chatRecordRes.data) {
      setChatRecord(chatRecordRes.data);
    }
  };

  // 用户发送信息
  const sendQuestion = async () => {
    if (submitting) {
      return;
    }

    if (content === '') {
      message.error('请输入内容');
      return;
    }
    if (!curModel) {
      message.error('请先选择助手');
      return;
    }

    // =============== 新增：AI模型选择验证 ===============
    if (!selectedModel) {
      message.error('请先选择AI模型');
      return;
    }

    setSubmitting(true);
    const question = {
      question: content,
      chatId: curModel?.chatId,
      modelType: selectedModel, // 新增：传递选择的AI模型类型
    };
    setContent('');
    const addItem = {
      chatRole: 0,
      content: content,
    };
    setChatRecord((item) => [...item, addItem]);
    const res = await userChatForSql(question);
    if (res.code !== 0) {
      message.error(res.message);
    }
  };

  const warning = async (getUserChatHistoryVO: API.GetUserChatHistoryVO) => {
    Modal.confirm({
      title: '删除图表',
      content: '删除图表后，系统不提供数据恢复的功能！',
      onOk: async () => {
        if (getUserChatHistoryVO.chatId === undefined) return;
        const res = await deleteUserAskSqlHistory({
          chatId: getUserChatHistoryVO.chatId,
        });
        if (res.code === 0) {
          message.success('删除成功');
          // 重新加载
          loadData();
        } else {
          message.error('删除失败,失败原因：' + res.message);
        }
      },
    });
  };

  const setCurItemLoading = (item: API.GetUserSQLChatRecordVO) => {
    const arr = [...chatRecord];
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].id === item.id) {
        item.loading = true;
      }
    }
    setChatRecord(arr);
  };

  // 设置分页数据
  const setCurItemData = async (item: API.GetUserSQLChatRecordVO, data: CustomPage) => {
    const arr = [...chatRecord];
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].id === item.id) {
        item.res = data.records;
        item.loading = false;
      }
    }
    setChatRecord(arr);
  };

  const scrollDomRef = useRef<HTMLDivElement>(null);

  // 加载对话记录
  useEffect(() => {
    loadRecord();
  }, [curModel]);

  // 自动滚动
  let timeoutTimer: number | NodeJS.Timeout | null | undefined = null;
  let intervalTimer: number | NodeJS.Timeout | undefined;
  const autoScroll = () => {
    if (timeoutTimer) {
      window.clearTimeout(timeoutTimer);
    }
    // 容器高度
    const clientH = (scrollDomRef.current && scrollDomRef.current.clientHeight) || 0;
    // 滚动高度
    const scrollH = (scrollDomRef.current && scrollDomRef.current.scrollHeight) || 0;
    if (intervalTimer) {
      window.clearInterval(intervalTimer);
    }
    // 无滚动
    if (scrollH === clientH) return;
    //
    if (scrollDomRef.current) {
      const distance = scrollH - clientH;
      console.log(distance);
      scrollDomRef.current.scrollTop = scrollH;
    }
  };

  // 渲染websocket消息
  useEffect(() => {
    if (submitting) {
      // 在submitting中，不断追加
      const arr = chatRecord;
      arr[arr.length - 1].res = result;
      setChatRecord(arr);
      autoScroll();
    }
  }, [result]);

  // 渲染websocket消息
  useEffect(() => {
    if (submitting) {
      // 在submitting中，不断追加
      const arr = chatRecord;
      arr[arr.length - 1].columns = columns;
      setChatRecord(arr);
      autoScroll();
    }
  }, [columns]);

  // 渲染websocket消息
  useEffect(() => {
    if (submitting) {
      // 在submitting中，不断追加
      const arr = chatRecord;
      arr[arr.length - 1].content = systemContent;
      setChatRecord(arr);
      autoScroll();
    }
  }, [systemContent]);

  // 渲染websocket消息
  useEffect(() => {
    if (submitting) {
      // 在submitting中，不断追加
      const arr = chatRecord;
      arr[arr.length - 1].sql = curSQL;
      setChatRecord(arr);
      autoScroll();
    }
  }, [curSQL]);

  // 渲染websocket消息
  useEffect(() => {
    if (submitting) {
      // 在submitting中，不断追加
      const arr = chatRecord;
      arr[arr.length - 1].status = status;
      setChatRecord(arr);
      autoScroll();
    }
  }, [status]);

  // WebSocket消息处理函数
  const handleWebSocketMessage = (data: any) => {
    // 调试WebSocket消息
    debugWebSocketMessage(data, '智能问数页面');

    if (!data || typeof data !== 'object') {
      console.error('WebSocket数据格式错误:', data);
      return;
    }

    if (data.type === HistoryStatusEnum.START) {
      // 会话开始
      // 增加系统回答框
      const addItem: any = {
        chatRole: 1,
        res: [],
        columns: [],
        sql: '',
        status: HistoryStatusEnum.START,
        loading: false,
        content: '',
      };
      // 添加聊天框
      setChatRecord((item) => [...item, addItem]);
      setTimelineItems((item) => [
        ...item,
        {
          color: 'green',
          children: (
            <>
              <span style={{ fontWeight: 'bold' }}>理解问题</span>
            </>
          ),
        },
      ]);
    } else if (data.type === HistoryStatusEnum.ERROR) {
      // 会话异常
      setStatus(HistoryStatusEnum.ERROR);
      setSubmitting(false);
      setTimelineItems((item) => [
        ...item,
        {
          color: 'red',
          children: (
            <>
              <span style={{ fontWeight: 'bold' }}>发生异常</span>
            </>
          ),
        },
      ]);
    } else if (data.type === HistoryStatusEnum.ANALYSIS_COMPLETE) {
      // 分析数据源完毕
      setStatus(HistoryStatusEnum.ANALYSIS_COMPLETE);
      setSystemContent(data.message);
      setTimelineItems((item) => [
        ...item,
        {
          color: 'green',
          children: (
            <>
              <span style={{ fontWeight: 'bold' }}>分析数据源</span>
            </>
          ),
        },
      ]);
    } else if (data.type === HistoryStatusEnum.ANALYSIS_RELATE_TABLE_COMPLETE) {
      // sql生成完毕
      setStatus(HistoryStatusEnum.ANALYSIS_RELATE_TABLE_COMPLETE);

      // 解析message字段中的JSON数据来获取SQL
      try {
        const messageData = JSON.parse(data.message);
        setCurSQL(messageData.sql || '');
      } catch (e) {
        console.warn('无法解析SQL生成消息:', data.message, e);
        setCurSQL('');
      }

      setSystemContent(data.message);
      setTimelineItems((item) => [
        ...item,
        {
          color: 'green',
          children: (
            <>
              <span style={{ fontWeight: 'bold' }}>生成SQL</span>
            </>
          ),
        },
      ]);
    } else if (data.type === HistoryStatusEnum.ALL_COMPLETE) {
      setSystemContent(data.message);
      const t_columns: any = [];

      // 检查 data.data.records 是否存在且为数组 (数据嵌套在data字段中)
      const records = data.data?.records;
      if (records && Array.isArray(records) && records.length > 0) {
        records.forEach((item: any, index: any) => {
          const keys = Object.keys(item);
          if (index === 0) {
            keys.forEach((key: string) => {
              const obj: any = {
                title: key,
                dataIndex: key,
                key: key,
              };
              t_columns.push(obj);
            });
          }
        });
        setResult(records);
      } else {
        console.warn('WebSocket数据格式异常: data.data.records 不存在或不是数组', data);
        setResult([]);
      }

      setColumns(t_columns);
      setTotal(data.data?.total || 0);
      setCurSQL(data.data?.sql || '');
      setStatus(HistoryStatusEnum.ALL_COMPLETE);
    } else if (data.type === HistoryStatusEnum.END) {
      setSubmitting(false);
      setColumns([]);
      setCurSQL('');
      setStatus(HistoryStatusEnum.END);
      setSystemContent('');
      setResult([]);
      setTimelineItems([]);
      return;
    }
  };

  // 使用统一的WebSocket Hook
  useSimpleWebSocket('WS_SQL', handleWebSocketMessage);

  // 渲染websocket消息
  useEffect(() => {
    if (submitting) {
      // 在submitting中，不断追加
      const arr = chatRecord;
      arr[arr.length - 1].total = total;
      setChatRecord(arr);
      autoScroll();
    }
  }, [total]);

  // 建立连接
  useEffect(() => {
    loadData();
    // WebSocket消息处理函数 - 已集成到WebSocket组件中，暂时注释掉
    /*
    const handleMessage = (event: any) => {
      // 处理收到的消息
      const res: AiAskDataMessage = JSON.parse(event.data);
      console.log(res);
      if (res.type === HistoryStatusEnum.START) {
        // 会话开始
        // 增加系统回答框
        const addItem: any = {
          chatRole: 1,
          res: [],
          columns: [],
          sql: '',
          status: HistoryStatusEnum.START,
          loading: false,
          content: '',
        };
        // 添加聊天框
        setChatRecord((item) => [...item, addItem]);
        setTimelineItems((item) => [
          ...item,
          {
            color: 'green',
            children: (
              <>
                <span style={{ fontWeight: 'bold' }}>理解问题</span>
              </>
            ),
          },
        ]);
      } else if (res.type === HistoryStatusEnum.ERROR) {
        // 会话异常
        setStatus(HistoryStatusEnum.ERROR);
        setSubmitting(false);
        setTimelineItems((item) => [
          ...item,
          {
            color: 'red',
            children: (
              <>
                <span style={{ fontWeight: 'bold' }}>发生异常</span>
              </>
            ),
          },
        ]);
      } else if (res.type === HistoryStatusEnum.ANALYSIS_COMPLETE) {
        // 分析数据源完毕
        setStatus(HistoryStatusEnum.ANALYSIS_COMPLETE);
        setSystemContent(res.message);
        setTimelineItems((item) => [
          ...item,
          {
            color: 'green',
            children: (
              <>
                <span style={{ fontWeight: 'bold' }}>分析数据源</span>
              </>
            ),
          },
        ]);
      } else if (res.type === HistoryStatusEnum.ANALYSIS_RELATE_TABLE_COMPLETE) {
        // 分析关联表完毕
        setStatus(HistoryStatusEnum.ANALYSIS_RELATE_TABLE_COMPLETE);
        setSystemContent(res.message);
        setTimelineItems((item) => [
          ...item,
          {
            color: 'green',
            children: (
              <>
                <span style={{ fontWeight: 'bold' }}>分析关联表</span>
              </>
            ),
          },
        ]);
      } else if (res.type === HistoryStatusEnum.ALL_COMPLETE) {
        // 会话运行中
        const t_columns = res.data.columns?.map((item: any) => {
          return {
            title: item,
            dataIndex: item,
          };
        });
        setColumns(t_columns);
        setResult(res.data.records);
        setTotal(res.data.total);
        setCurSQL(res.data.sql);
        setStatus(HistoryStatusEnum.ALL_COMPLETE);
      } else if (res.type === HistoryStatusEnum.END) {
        setSubmitting(false);
        setColumns([]);
        setCurSQL('');
        setStatus(HistoryStatusEnum.END);
        setSystemContent('');
        setResult([]);
        setTimelineItems([]);
        return;
      }
    };
    */
  }, []);

  const editItems = (item: API.GetUserChatHistoryVO) => [
    {
      label: (
        <a
          onClick={() => {
            warning(item);
          }}
          style={{ color: 'red' }}
        >
          删除
        </a>
      ),
      key: 'delete',
    },
  ];

  return (
    <div
      className="my-chat"
      style={{
        margin: '-32px -40px',
      }}
    >
      <WebSocketComponent userId={currentUser?.id}></WebSocketComponent>
      <Row gutter={16}>
        <Col span={5}>
          <Card style={{ minHeight: '93vh' }}>
            <div>
              <h3>智能问数</h3>
            </div>
            <Space
              direction="horizontal"
              style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}
              size={20}
            >
              <div>
                <Input placeholder="搜索历史对话" suffix={<SearchOutlined />} />
              </div>
              <a
                onClick={() => {
                  handleModalOpen(true);
                }}
              >
                <PlusOutlined />
              </a>
            </Space>
            <div className="margin-16" />
            <div
              style={{
                height: '70vh',
                overflowY: 'auto',
                scrollbarWidth: 'thin',
                scrollbarColor: 'grey',
              }}
            >
              <>
                {chatHistory?.map((item, index) => (
                  <>
                    <Card
                      style={{ width: '100%', marginTop: 16 }}
                      className={index === selectIndex ? 'active-item' : ''}
                      hoverable
                      loading={loading}
                      onClick={() => {
                        setCurModel(item);
                        setSelectIndex(index);
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div className={index === selectIndex ? 'active-color' : ''}>
                          <img
                            src={currentUser?.userAvatar}
                            style={{ width: '30px', borderRadius: '50%' }}
                          />
                          <span style={{ marginLeft: '20px', fontSize: '14px' }}>
                            {item.assistantName}
                          </span>
                          <div style={{ marginLeft: '50px', fontSize: '12px' }}>
                            <p>{item.functionDes}</p>
                          </div>
                        </div>
                        <div>
                          <Dropdown menu={{ items: editItems(item) }}>
                            <img src={'/assets/more_grey.svg'} alt="系统配置" />
                          </Dropdown>
                        </div>
                      </div>
                    </Card>
                  </>
                ))}
              </>
            </div>
          </Card>
        </Col>
        <Col
          span={19}
          style={{
            position: 'relative',
          }}
        >
          {curModel && (
            <>
              <Col span={24}>
                <Card style={{ height: '93vh', position: 'relative' }}>
                  {/*助手信息*/}
                  <div
                    style={{
                      width: '100%',
                      minHeight: '84vh',
                      maxHeight: '84vh',
                      overflowY: 'auto',
                    }}
                    ref={scrollDomRef}
                  >
                    <div style={{ width: '100%', textAlign: 'center' }}>
                      <h3 style={{ fontWeight: 'bold' }}>{curModel?.assistantName}</h3>
                      <Tag icon={<DatabaseOutlined />} color="#55acee">
                        {curModel.datasourceName}
                      </Tag>
                    </div>

                    <div className="margin-16" />
                    {/* 渲染历史对话 */}
                    {curModel && (
                      <>
                        <div>
                          <Space direction="horizontal">
                            <img src={'/model.png'} style={{ width: '30px' }} />
                            <div
                              style={{
                                marginTop: '5px',
                                padding: '10px',
                                background: '#f4f6f8',
                                borderRadius: '10px',
                              }}
                            >
                              {'你好，我是' +
                                curModel?.assistantName +
                                ',' +
                                '我可以' +
                                curModel?.functionDes}
                            </div>
                          </Space>
                          <div className="margin-16" />
                        </div>
                      </>
                    )}
                    {chatRecord === undefined && (
                      <>
                        <ProSkeleton type="result" />
                      </>
                    )}
                    {chatRecord?.map((item) => (
                      <>
                        <div>
                          <Space direction="horizontal">
                            {item.chatRole === 0 && (
                              <div style={{ display: 'flex' }}>
                                <img
                                  src={currentUser?.userAvatar}
                                  style={{ width: '30px', height: '30px', borderRadius: '50%' }}
                                />
                                <div
                                  style={{
                                    marginLeft: '10px',
                                    padding: '10px',
                                    background: '#e7f7ff',
                                    borderRadius: '10px',
                                  }}
                                >
                                  {item.content}
                                </div>
                              </div>
                            )}

                            {item.chatRole === 1 && (
                              <div style={{ display: 'flex' }}>
                                <img src={'/model.png'} style={{ width: '30px', height: '30px' }} />
                                <div
                                  style={{
                                    marginLeft: '10px',
                                    padding: '10px',
                                    background: '#f4f6f8',
                                    borderRadius: '10px',
                                  }}
                                >
                                  {item.status !== HistoryStatusEnum.ALL_COMPLETE &&
                                    item.status !== HistoryStatusEnum.END && (
                                      <div>
                                        <Timeline items={timelineItems} />
                                      </div>
                                    )}
                                  {item.status === HistoryStatusEnum.ERROR && (
                                    <>
                                      <Result
                                        status="error"
                                        title="查询异常"
                                        style={{
                                          padding: '24px 0',
                                          fontSize: '14px',
                                        }}
                                        icon={
                                          <div
                                            style={{
                                              fontSize: '48px',
                                              color: '#ff4d4f',
                                              marginBottom: '16px',
                                            }}
                                          >
                                            ❌
                                          </div>
                                        }
                                      />
                                    </>
                                  )}
                                  {(item.status === HistoryStatusEnum.ALL_COMPLETE ||
                                    item.status === HistoryStatusEnum.END) && (
                                    <>
                                      <Table
                                        style={{
                                          minWidth: '300px',
                                        }}
                                        columns={item.columns}
                                        dataSource={item.res}
                                        pagination={{
                                          onChange: async (page, size) => {
                                            // TODO: 查询对应分页的数据
                                            setCurItemLoading(item);
                                            const params = {
                                              chatHistoryId: item.id,
                                              pageNo: page,
                                              size: size,
                                            };
                                            const res = await queryUserChatForSql(params);
                                            if (res.code === 0) {
                                              // @ts-ignore
                                              setCurItemData(item, res.data);
                                            }
                                          },
                                          total: item.total,
                                        }}
                                        loading={item.loading === undefined ? false : item.loading}
                                        size={'small'}
                                      />
                                      <Collapse
                                        items={[
                                          {
                                            key: '1',
                                            label: (
                                              <>
                                                <span style={{ color: '#1677ff' }}>查询SQL</span>
                                              </>
                                            ),
                                            children: <p>{item.sql}</p>,
                                          },
                                        ]}
                                        size={'small'}
                                        bordered={false}
                                      />
                                    </>
                                  )}
                                </div>
                              </div>
                            )}
                          </Space>
                          <div className="margin-16" />
                        </div>
                      </>
                    ))}
                  </div>

                  <div
                    style={{
                      position: 'fixed',
                      bottom: '3vh',
                      width: '60%',
                      borderRadius: '10px',
                      backgroundColor: 'white',
                      minHeight: '5vh',
                      display: 'flex',
                      flexDirection: 'column',
                      padding: '8px 16px',
                      boxShadow: '2px 4px 10px 4px rgb(242, 242, 243)',
                    }}
                  >
                    {/* AI模型选择器 */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: '8px',
                        fontSize: '12px',
                        color: '#666',
                      }}
                    >
                      <RobotOutlined style={{ marginRight: '4px' }} />
                      <span style={{ marginRight: '8px' }}>AI模型:</span>
                      <Select
                        value={selectedModel}
                        onChange={setSelectedModel}
                        style={{
                          minWidth: 160,
                          maxWidth: 300,
                          fontSize: '12px',
                        }}
                        size="small"
                        loading={modelsLoading}
                        placeholder="选择AI模型"
                        dropdownStyle={{
                          maxWidth: 350,
                          zIndex: 9999,
                        }}
                        optionLabelProp="label"
                        notFoundContent={
                          availableModels.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '8px' }}>
                              <div>暂无可用模型</div>
                              <Button
                                type="link"
                                size="small"
                                onClick={() => history.push('/ai_model_config')}
                              >
                                前往配置
                              </Button>
                            </div>
                          ) : null
                        }
                      >
                        {availableModels.map((model) => (
                          <Select.Option
                            key={model.modelType}
                            value={model.modelType}
                            label={`${model.modelName} (${model.provider})`}
                          >
                            <div
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                overflow: 'hidden',
                              }}
                            >
                              <div
                                style={{
                                  fontWeight: 500,
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  maxWidth: '280px',
                                }}
                              >
                                {model.modelName}
                              </div>
                              <div
                                style={{
                                  fontSize: '11px',
                                  color: '#999',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  maxWidth: '280px',
                                }}
                              >
                                {model.provider}
                              </div>
                            </div>
                          </Select.Option>
                        ))}
                      </Select>
                      {availableModels.length === 0 && !modelsLoading && (
                        <Tooltip title="请先配置AI模型">
                          <Button
                            type="link"
                            size="small"
                            icon={<SettingOutlined />}
                            onClick={() => history.push('/ai_model_config')}
                          >
                            配置模型
                          </Button>
                        </Tooltip>
                      )}
                    </div>

                    {/* 输入框 */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <Input
                        placeholder="请输入内容"
                        value={content}
                        bordered={false}
                        onChange={(e) => {
                          setContent(e.target.value);
                        }}
                        onPressEnter={() => {
                          sendQuestion();
                        }}
                        suffix={
                          <>
                            {!submitting && (
                              <a
                                onClick={() => {
                                  sendQuestion();
                                }}
                              >
                                <img src={'/send.png'} style={{ width: '24px' }} />
                              </a>
                            )}
                            {submitting && <Spin indicator={antIcon} />}
                          </>
                        }
                      />
                    </div>
                  </div>
                </Card>
              </Col>
            </>
          )}
          {curModel === undefined && (
            <>
              <Show></Show>
            </>
          )}
        </Col>
      </Row>

      <ModalForm
        title={'新建对话'}
        width="600px"
        modalProps={{
          destroyOnClose: true,
        }}
        open={createModalOpen}
        onOpenChange={handleModalOpen}
        onFinish={async (value) => {
          console.log(value);
          const res = await addUserAskSqlHistory({ ...value });
          if (res.code === 0) {
            message.success('新建成功');
            handleModalOpen(false);
            loadData();
          } else {
            message.error(res.message);
          }
        }}
      >
        {addFormIndex.map((item, index) => (
          <div key={index}>
            {item.type === 'text' && (
              <>
                <ProFormText
                  rules={[
                    {
                      required: item.required,
                      message: item.message,
                    },
                  ]}
                  width="md"
                  name={item.name}
                  label={item.label}
                />
              </>
            )}

            {item.type === 'textArea' && (
              <>
                <ProFormTextArea
                  rules={[
                    {
                      required: item.required,
                      message: item.message,
                    },
                  ]}
                  width="md"
                  name={item.name}
                  label={item.label}
                />
              </>
            )}
            {item.type === 'select' && (
              <>
                <ProFormSelect
                  rules={[
                    {
                      required: item.required,
                      message: item.message,
                    },
                  ]}
                  request={async () => item.selectItem ?? []}
                  width="md"
                  name={item.name}
                  label={item.label}
                />
              </>
            )}
          </div>
        ))}
      </ModalForm>
    </div>
  );
};

export default AiAskData;
