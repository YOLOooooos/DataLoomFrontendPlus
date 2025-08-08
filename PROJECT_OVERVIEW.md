# DataLoom Frontend Plus - 项目概览

## 项目简介

DataLoom 是一个基于 React + UmiJS + Ant Design Pro 构建的智能数据可视化和 AI 助手平台。它提供数据源管理、智能图表生成、仪表盘创建、AI 驱动的数据查询以及完整的商业化功能。

## 核心功能模块

### 1. 用户认证与管理模块

**功能描述**: 用户注册、登录、个人信息管理

**核心页面**:

- 登录页面: `src/pages/User/Login/index.tsx`
- 注册页面: `src/pages/User/Register-refactor/index.tsx`
- 个人中心: `src/pages/MyInfo/index.tsx`

**路由配置**:

```typescript
// config/routes.ts:2-3
{ path: '/user', layout: false, routes: [
  { path: '/user/login', component: './User/Login' },
  { path: '/user/register', component: './User/Register-refactor' }
]}
```

**服务层**: `src/services/DataLoom/userController.ts`

---

### 2. 智能问数模块 ⭐

**功能描述**: 基于自然语言的智能数据查询，支持实时WebSocket通信

**核心页面**: `src/pages/AiAskData/index.tsx`

**路由配置**:

```typescript
// config/routes.ts:16
{ path: '/ai_chat', name: '智能问数', icon: 'smileTwoTone', component: './AiAskData'}
```

#### 技术架构

- **WebSocket通信**: 基于 `WS_SQL` 端点进行实时消息推送
- **状态管理**: 使用 `HistoryStatusEnum` 管理查询流程状态
- **消息处理**: 通过 `useSimpleWebSocket` Hook 统一管理WebSocket连接

#### 工作流程

1. **用户提问** → API调用 `userChatForSql()`
2. **WebSocket消息序列**:
   ```
   Type 0 (START) → "开始对话"
   Type 1 (ANALYSIS_COMPLETE) → "分析数据源完毕"
   Type 2 (ANALYSIS_RELATE_TABLE_COMPLETE) → SQL生成完毕
   Type 3 (ALL_COMPLETE) → 返回查询结果
   Type 4 (END) → "对话结束"
   Type 5 (ERROR) → 异常处理
   ```

#### 关键代码位置

- **WebSocket处理**: `src/pages/AiAskData/index.tsx:464`
- **消息解析**: `src/pages/AiAskData/index.tsx:330-450`
- **状态枚举**: `types/AiAskData/index.ts:16-23`
- **WebSocket Hook**: `src/hooks/useWebSocket.ts`
- **调试工具**: `src/utils/debugWebSocket.ts`

#### 数据结构

```typescript
// 查询结果消息格式 (Type 3)
{
  "type": 3,
  "data": {
    "records": [...],    // 查询结果
    "columns": [...],    // 列名
    "sql": "...",       // SQL语句
    "total": 4,         // 总数
    "size": 10,         // 页面大小
    "current": 1        // 当前页
  }
}
```

---

### 3. 数据可视化模块

**功能描述**: 图表生成、仪表盘管理、数据展示

**核心页面**:

- 仪表盘: `src/pages/Dashboard/index.tsx`
- 图表详情: `src/pages/ChartDetail/index.tsx`
- 数据表: `src/pages/DataTable/index.tsx`

**路由配置**:

```typescript
// config/routes.ts:8,13
{ path: '/dashboard', name: '仪表盘', icon: 'barChart', component: './Dashboard'},
{ path: '/chart_detail/:id', name: '分析详情', component: './ChartDetail', hideInMenu: true}
```

**服务层**: `src/services/DataLoom/chartController.ts`

---

### 4. 数据源管理模块 ⭐

**功能描述**: 企业级多数据库连接、管理和数据预览，支持主流数据库厂商

#### 技术演进历程

**阶段1: MySQL单一支持 (v1.0)**

- 初期版本仅支持MySQL数据库连接
- 基础的数据源配置和数据预览功能
- 固定的连接参数和配置模式

**阶段2: 多厂商数据库支持 (v2.0+)**

- **MySQL**: 5.7+ 版本，默认端口3306，企业级主流选择
- **Oracle**: 11g+ 版本，默认端口1521，大型企业核心系统
- **达梦数据库**: 8.0+ 版本，默认端口5236，国产化替代方案
- **PostgreSQL**: 12+ 版本，默认端口5432，开源企业级数据库
- **SQL Server**: 2017+ 版本，默认端口1433，微软生态集成

#### 核心技术架构

**统一数据源抽象层**:

```typescript
// src/components/DatabaseConfig/index.ts:6-17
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
```

**数据库配置组件**:

- **类型选择器**: `src/components/DatabaseConfig/DatabaseTypeSelector.tsx` - 支持5种数据库类型可视化选择
- **配置表单**: `src/components/DatabaseConfig/DatabaseConfigForm.tsx` - 自适应端口和参数配置
- **连接测试**: 内置连接校验机制，确保配置有效性

**核心页面**:

- 数据源详情: `src/pages/MySQLDetail/index.tsx` (支持所有数据库类型)
- 数据集管理: `src/pages/DataTable/index.tsx`

**路由配置**:

```typescript
// config/routes.ts:6-7
{ path: '/add_chart_data/:id', name: '数据集', component: './DataTable', hideInMenu: true},
{ path: '/mysql_detail/:id', name: '数据源', component: './MySQLDetail'}
```

#### 业务价值

1. **企业兼容性**: 覆盖90%以上企业级数据库部署场景
2. **国产化支持**: 达梦数据库支持满足信创要求
3. **跨平台部署**: 支持Windows/Linux/云环境多种部署模式
4. **统一接口**: 不同数据库使用相同的API调用方式

**服务层**:

- `src/services/DataLoom/coreDataSourceController.ts` - 统一数据源管理API
- `src/services/DataLoom/coreDatasetTableController.ts` - 跨数据库表结构管理

---

### 5. AI助手模块

**功能描述**: AI助手创建、管理、聊天功能

**核心页面**:

- 助手列表: `src/pages/AssistantList/index.tsx`
- 助手创建: `src/pages/UserAddAssistant/index.tsx`
- 助手聊天: `src/pages/ChatWithAssistant/index.tsx`
- AI聊天: `src/pages/AiChat/index.tsx`
- AI对话: `src/pages/AiTalk/index.tsx`

**路由配置**:

```typescript
// config/routes.ts:15,17-18
{ path: '/chat_with_assistant/:id', component: './ChatWithAssistant', hideInMenu: true},
{ path: '/assistant_list', name: '助手列表', component: './AssistantList'},
{ path: '/user_add_assistant', name: '助手创建中心', component: './UserAddAssistant'}
```

**服务层**:

- `src/services/DataLoom/aiController.ts`
- `src/services/DataLoom/userCreateAssistantController.ts`

---

### 6. 商业化模块

**功能描述**: 订单管理、积分系统、VIP会员、商品购买

**核心页面**:

- 购物中心: `src/pages/ShopList/index.tsx`
- 我的订单: `src/pages/OrderTable/index.tsx`
- 订单详情: `src/pages/Order/index.tsx` 、`src/pages/OrderDetail/index.tsx`

**路由配置**:

```typescript
// config/routes.ts:14,20-22
{ path: '/order/:id/:type', component: './Order', hideInMenu: true},
{ path: '/order_detail/:id', component: './OrderDetail', hideInMenu: true},
{ path: '/shop_list', name: '购物中心', component: './ShopList'},
{ path: '/order_table', name: '我的订单', component: './OrderTable'}
```

**服务层**: `src/services/points-service/` (完整的积分商城API)

---

### 7. 管理后台模块

**功能描述**: 管理员专用功能，助手管理、商品管理

**核心页面**:

- 助手管理: `src/pages/AiAssistantTable/index.tsx`
- 积分商品管理: `src/pages/ProductPointManage/index.tsx`
- 会员商品管理: `src/pages/ProductVipManage/index.tsx`

**路由配置**:

```typescript
// config/routes.ts:23-25 (需要管理员权限)
{ path: '/ai_assistant_table', name: '助手管理', access: 'canAdmin', component: './AiAssistantTable'},
{ path: '/product_point_manage', name: '积分商品管理', access: 'canAdmin', component: './ProductPointManage'},
{ path: '/product_vip_manage', name: '会员商品管理', access: 'canAdmin', component: './ProductVipManage'}
```

---

## 技术架构

### 前端技术栈

- **框架**: UmiJS 4 + React 18 + TypeScript
- **UI组件**: Ant Design 5 + Ant Design Pro
- **样式**: Less + CSS Modules
- **状态管理**: UmiJS Model + Initial State

### 🏗️ 后端架构演进历程

#### 阶段1: 单体架构 (v1.0)

**技术特征**:

- 基于Spring Boot 2.7.0单体应用
- 集中式MySQL数据库管理
- 简单的Controller-Service-Mapper分层架构
- 基础的数据源连接功能

**架构局限**:

- 单一MySQL数据库支持
- 功能模块耦合度高
- 扩展性有限

#### 阶段2: 微服务架构重构 (v2.0+) 🌟

**核心服务拆分**:

```
DataLoom 微服务生态系统
├── admin-backend (端口8081)     # 核心业务服务
│   ├── AI智能分析引擎
│   ├── 数据可视化引擎
│   ├── 多数据库连接引擎
│   └── WebSocket实时通信
├── gateway                      # API网关服务
│   ├── Spring Cloud Gateway
│   ├── 路由配置管理
│   └── 负载均衡
├── points-service (端口8082)    # 积分商城服务
│   ├── 积分管理系统
│   ├── 优惠券引擎
│   ├── 订单处理
│   └── 奖励机制
├── framework                    # 共享框架模块
│   ├── 通用工具类
│   ├── 公共配置
│   └── 统一异常处理
└── db-engine                   # 数据库引擎服务
    ├── 多数据库适配器
    ├── 连接池管理
    └── SQL解析引擎
```

**技术栈升级**:

- **Spring Cloud Alibaba 2021.0.1.0** - 微服务治理
- **Nacos** - 服务发现与配置管理
- **Spring Cloud Gateway** - 统一网关
- **RocketMQ** - 消息队列异步处理
- **Redisson** - 分布式锁和缓存
- **XXL-JOB** - 分布式任务调度

#### 阶段3: 多数据库架构演进 (v2.5+)

**策略模式重构**:

```java
// 数据库类型枚举系统
public enum DatabaseType {
    MYSQL("mysql", "MySQL数据库", "com.mysql.cj.jdbc.Driver", "3306"),
    ORACLE("oracle", "Oracle数据库", "oracle.jdbc.OracleDriver", "1521"),
    DAMENG("dameng", "达梦数据库", "dm.jdbc.driver.DmDriver", "5236"),
    POSTGRESQL("postgresql", "PostgreSQL数据库", "org.postgresql.Driver", "5432"),
    SQLSERVER("sqlserver", "SQL Server数据库", "com.microsoft.sqlserver.jdbc.SQLServerDriver", "1433");
}
```

**数据源策略实现**:

- `MySQLDatasourceServiceImpl` - MySQL数据库策略
- `OracleDatasourceServiceImpl` - Oracle数据库策略
- `DamengDatasourceServiceImpl` - 达梦数据库策略
- `DatabaseDatasourceServiceImpl` - 统一数据库路由器

### WebSocket架构

- **连接管理**: `src/hooks/useWebSocket.ts` 统一管理
- **多端点支持**: 5个专用WebSocket端点
- **配置文件**: `config/api.ts` 环境适配

### API服务层

```
src/services/
├── DataLoom/           # 主应用API (localhost:8081)
├── points-service/     # 积分商城API (localhost:8082)
├── ant-design-pro/     # Pro组件API
└── swagger/            # 外部API集成
```

### 环境配置

- **开发环境**: `REACT_APP_ENV=dev` → `127.0.0.1`
- **测试环境**: `REACT_APP_ENV=test` → `10.2.7.38`
- **生产环境**: `REACT_APP_ENV=prod` → `101.126.147.234`

---

## 项目特色

1. **实时通信**: 基于WebSocket的智能问数和消息通知
2. **多环境部署**: 支持开发、测试、预发布、生产四种环境
3. **模块化设计**: 清晰的功能模块划分和路由管理
4. **商业化完整**: 从用户管理到支付的完整商业闭环
5. **AI驱动**: 智能数据分析和助手系统
6. **可扩展架构**: 基于UmiJS的插件化架构
7. **📊 企业级数据库支持**: 从MySQL单一支持演进到支持MySQL、Oracle、达梦、PostgreSQL、SQL Server等主流数据库，满足不同企业的数据库生态需求
8. **🏗️ 微服务架构演进**: 从单体架构演进到基于Spring Cloud Alibaba的微服务架构，实现服务解耦、独立部署和水平扩展

---

## 待补充模块

以下模块需要进一步详细分析：

- [ ] 数据可视化模块的图表引擎和配置
- [ ] AI助手的具体工作流程和能力配置
- [ ] 商业化模块的支付流程和积分规则
- [x] ~~数据源模块的连接机制和数据处理~~ ✅ 已完善多数据库支持架构描述
- [x] ~~后端架构演进和微服务设计~~ ✅ 已完善从单体到微服务的演进过程
- [ ] 权限管理和角色控制机制
