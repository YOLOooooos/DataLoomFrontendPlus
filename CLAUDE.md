# CLAUDE.md

此文件为 Claude Code (claude.ai/code) 在此代码库中工作时提供指导。

## 项目概述

DataLoom 是一个基于 React 的数据可视化和 AI 助手平台，使用 Ant Design Pro 和 UmiJS 构建。它提供智能数据分析、图表生成、仪表盘创建和 AI 驱动的数据查询功能。

## 常用开发命令

### 开发环境

- `npm run dev` 或 `npm run start:dev` - 启动开发服务器（开发环境）
- `npm run start:test` - 启动开发服务器（测试环境）
- `npm run start:pre` - 启动开发服务器（预发布环境）

### 构建和部署

- `npm run build` - 构建生产环境包
- `npm run preview` - 在本地 8000 端口预览生产构建
- `npm run deploy` - 构建并部署到 GitHub Pages

### 代码质量

- `npm run lint` - 运行所有代码检查（ESLint + Prettier + TypeScript）
- `npm run lint:fix` - 自动修复代码检查问题
- `npm run tsc` - TypeScript 类型检查

### 测试

- `npm test` 或 `npm run jest` - 运行 Jest 测试
- `npm run test:coverage` - 运行测试并生成覆盖率报告

## 架构概览

### 技术栈

- **UmiJS 4** + Ant Design Pro - 带有内置路由、状态管理和构建工具的 React 元框架
- **Ant Design 5** - 主要 UI 组件库
- **TypeScript** - 整个应用的类型安全
- **Less** - 支持主题的样式系统

### 关键目录结构

- `src/pages/` - 基于路由的页面组件（UmiJS 约定）
- `src/components/` - 可复用的 UI 组件
- `src/services/` - 按后端服务组织的 API 服务层
- `src/layouts/` - 布局组件
- `config/` - UmiJS 配置文件
- `public/` - 静态资源

### 后端集成

应用连接多个后端服务：

- **DataLoom API** (`localhost:8081`) - 主要数据处理和 AI 服务
- **Points Service** (`localhost:8082`) - 积分和奖励系统
- **WebSocket** (`ws://localhost:8081/api/websocket/`) - 实时消息

### 状态管理

- **UmiJS Initial State** - 全局用户认证和设置
- **UmiJS Model** - 组件级状态管理
- **Ant Design Pro Layout** - 内置布局状态管理

### 核心功能架构

#### AI 助手系统

- 具有专门能力的多个 AI 助手
- 基于 WebSocket 的实时聊天功能
- 助手创建和管理工作流
- 与图表生成和数据分析集成

#### 数据可视化管道

- **仪表盘** - 可定制的数据可视化仪表盘
- **图表生成** - AI 驱动的从数据创建图表
- **数据源** - MySQL 和其他数据库连接
- **数据处理** - 用于数据转换的后端 API 集成

#### 用户管理和商务

- 基于角色的访问控制的用户认证
- 带有积分和 VIP 会员的购物系统
- 订单管理和支付处理
- 礼品和奖励系统

### 路由配置

路由在 `config/routes.ts` 中定义，遵循 UmiJS 约定：

- 基于布局的路由，带有基于角色的访问控制
- 数据可视化的动态路由（`/chart_detail/:id`）
- 带有 `canAdmin` 访问控制的管理员路由
- 详情页面的隐藏菜单项

### API 服务组织

服务在 `src/services/` 中按后端微服务组织：

- `DataLoom/` - 主应用 API
- `points-service/` - 电商和奖励 API
- `swagger/` - 外部 API 集成
- 使用 UmiJS openapi 插件从 OpenAPI 规范生成

### 开发环境配置

项目使用多种环境配置：

- `REACT_APP_ENV` - 控制 API 端点和功能
- `UMI_ENV` - UmiJS 环境设置
- `MOCK` - 控制模拟数据使用

### WebSocket 集成

通过 WebSocket 实现的实时功能：

- 在应用初始化时建立用户特定连接（`src/app.tsx:35`）
- 消息通知和实时更新
- AI 助手实时聊天功能

## Code Architecture

- 编写代码的硬性指标，包括以下原则：（1）对于 Python、JavaScript、TypeScript 等动态语言，尽可能确保每个代码文件不要超过 200 行（2）对于 Java、Go、Rust 等静态语言，尽可能确保每个代码文件不要超过 250 行（3）每层文件夹中的文件，尽可能不超过 8 个。如有超过，需要规划为多层子文件夹
- 除了硬性指标以外，还需要时刻关注优雅的架构设计，避免出现以下可能侵蚀我们代码质量的「坏味道」：（1）僵化 (Rigidity): 系统难以变更，任何微小的改动都会引发一连串的连锁修改。（2）冗余 (Redundancy): 同样的代码逻辑在多处重复出现，导致维护困难且容易产生不一致。（3）循环依赖 (Circular Dependency): 两个或多个模块互相纠缠，形成无法解耦的“死结”，导致难以测试与复用。（4）脆弱性 (Fragility): 对代码一处的修改，导致了系统中其他看似无关部分功能的意外损坏。（5）晦涩性 (Obscurity): 代码意图不明，结构混乱，导致阅读者难以理解其功能和设计。（6）数据泥团 (Data Clump): 多个数据项总是一起出现在不同方法的参数中，暗示着它们应该被组合成一个独立的对象。（7）不必要的复杂性 (Needless Complexity): 用“杀牛刀”去解决“杀鸡”的问题，过度设计使系统变得臃肿且难以理解。
- 【非常重要！！】无论是你自己编写代码，还是阅读或审核他人代码时，都要严格遵守上述硬性指标，以及时刻关注优雅的架构设计。
- 【非常重要！！】无论何时，一旦你识别出那些可能侵蚀我们代码质量的「坏味道」，都应当立即询问用户是否需要优化，并给出合理的优化建议。
