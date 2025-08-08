#!/bin/bash

# WebSocket地址统一替换脚本

echo "开始替换硬编码的WebSocket地址..."

# 定义要替换的文件和对应的替换规则
files_to_update=(
    "src/pages/AiTalk/index.tsx"
    "src/pages/AiChat/index.tsx"
    "src/pages/AiAskData/index.tsx"
    "src/components/RightContent/index.tsx"
    "src/pages/ChatWithAssistant/index.tsx"
    "src/pages/Dashboard/components/AnalysisPopover.tsx"
)

# 定义替换规则
declare -A replacements=(
    ["ws://localhost:8081/api/websocket/ai/"]="使用 useSimpleWebSocket('WS_AI', handleMessage) Hook"
    ["ws://10.2.7.38:8081/api/websocket/ai/"]="使用统一配置"
    ["ws://101.126.147.234:8081/api/websocket/ai/"]="使用统一配置"
    ["ws://localhost:8081/api/websocket/sql/"]="使用 useSimpleWebSocket('WS_SQL', handleMessage) Hook"
    ["ws://10.2.7.38:8081/api/websocket/sql/"]="使用统一配置"
    ["ws://101.126.147.234:8081/api/websocket/sql/"]="使用统一配置"
    ["ws://localhost:8081/api/websocket/budge/"]="使用 useSimpleWebSocket('WS_BUDGE', handleMessage) Hook"
    ["ws://10.2.7.38:8081/api/websocket/budge/"]="使用统一配置"
    ["ws://101.126.147.234:8081/api/websocket/budge/"]="使用统一配置"
    ["ws://localhost:8081/api/websocket/chart/"]="使用 useSimpleWebSocket('WS_CHART', handleMessage) Hook"
    ["ws://101.126.147.234:8081/api/websocket/chart/"]="使用统一配置"
)

echo "需要手动更新以下文件中的WebSocket连接逻辑："
for file in "${files_to_update[@]}"; do
    if [ -f "$file" ]; then
        echo "  - $file"
        echo "    建议: 使用 useSimpleWebSocket Hook 替换现有的 WebSocket 连接逻辑"
    else
        echo "  - $file (文件不存在)"
    fi
done

echo ""
echo "推荐的替换步骤："
echo "1. 导入Hook: import { useSimpleWebSocket } from '@/hooks/useWebSocket';"
echo "2. 定义消息处理函数: const handleMessage = (data) => { ... };"
echo "3. 使用Hook: useSimpleWebSocket('WS_AI', handleMessage);"
echo "4. 删除原有的 useEffect 和 WebSocket 创建逻辑"

echo ""
echo "脚本执行完成！"