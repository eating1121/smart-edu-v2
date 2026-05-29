# SmartEdu 管理端全量测试计划

## 测试范围

覆盖 6 个管理端页面的 **全部交互点**，验证前端 → API → 后端的完整链路。

| 页面 | 交互点数量 | 测试优先级 |
|------|-----------|-----------|
| Dashboard（管理后台首页） | 6 | P0 |
| UserManagement（用户管理） | 14 | P0 |
| ResourceManagement（课件资源管理） | 10 | P0 |
| SystemDashboard（大屏概览） | 6 | P1 |
| ComplianceMonitor（合规监控） | 12 | P1 |
| PromptTemplates（提示词模板） | 10 | P1 |

## 测试方法

每个交互点的测试都遵循同一流程：

```
1. 定位 UI 元素（按钮/输入框/表格行）
2. 执行操作（点击/输入/选择）
3. 拦截对应的 API 请求 → 验证请求参数正确
4. 等待 API 响应 → 验证 HTTP 200
5. 验证 UI 更新正确（数据刷新/弹窗关闭/提示显示）
```

## 环境准备

```bash
# 1. 安装 Playwright（如果未安装）
cd smart-edu-v2/frontend
npm install --save-dev @playwright/test
npx playwright install chromium

# 2. 确保后端和前端都在运行
cd smart-edu-v2/backend && npm run dev     # → localhost:8080
cd smart-edu-v2/frontend && npx vite --port 3001  # → localhost:3001

# 3. 运行测试
npx playwright test tests/admin-test.spec.js
```

---

## 逐页测试用例

### 1. Dashboard（管理后台首页）

| # | 测试项 | 操作 | 预期 API | 预期结果 |
|---|-------|------|----------|---------|
| 1.1 | 页面加载 | 导航到 `/admin` | `GET /api/v1/admin/dashboard` → 200 | 4 张统计卡片显示数据 |
| 1.2 | 用户管理快捷入口 | 点击"用户管理"卡片 | - | 跳转到 `/admin/users` |
| 1.3 | 资源管理快捷入口 | 点击"课件资源管理"卡片 | - | 跳转到 `/admin/resources` |
| 1.4 | 系统监控快捷入口 | 点击"系统监控"卡片 | - | 跳转到 `/admin/dashboard` |
| 1.5 | 提示词管理快捷入口 | 点击"提示词管理"卡片 | - | 跳转到 `/admin/prompts` |
| 1.6 | 侧边栏导航 | 点击侧边栏"用户管理" | - | 跳转到 `/admin/users` |

### 2. UserManagement（用户管理）

| # | 测试项 | 操作 | 预期 API | 预期结果 |
|---|-------|------|----------|---------|
| 2.1 | 页面加载 | 导航到 `/admin/users` | `GET /api/v1/admin/dashboard` → 200 | 4 张统计卡片显示 |
| 2.2 | 用户列表加载 | 页面加载完成 | `GET /api/v1/users` → 200 | 用户表格显示数据行 |
| 2.3 | 搜索用户 | 输入关键词 → 点击搜索 | `GET /api/v1/users?keyword=xxx` | 表格刷新为搜索结果 |
| 2.4 | 角色筛选 | 选择"教师" → 筛选 | `GET /api/v1/users?role=TEACHER` | 表格只显示教师 |
| 2.5 | 刷新数据 | 点击"刷新数据" | `GET /api/v1/users` + `GET /api/v1/admin/dashboard` | 数据刷新 |
| 2.6 | 添加用户 → 打开弹窗 | 点击"添加用户" | - | 弹窗显示，含用户名/密码/角色字段 |
| 2.7 | 添加用户 → 提交 | 填写表单 → 确定 | `POST /api/v1/admin/users` → 201 | 弹窗关闭，表格刷新，新用户出现 |
| 2.8 | 编辑用户 → 打开弹窗 | 点击某行的"编辑" | `GET /api/v1/users/{id}` | 弹窗显示，字段预填 |
| 2.9 | 编辑用户 → 提交 | 修改表单 → 确定 | `PUT /api/v1/admin/users/{id}` → 200 | 弹窗关闭，表格更新 |
| 2.10 | 删除用户 | 点击"删除" → 确认 | `DELETE /api/v1/admin/users/{id}` → 200 | 该行消失，提示成功 |
| 2.11 | 批量选择 | 勾选多行复选框 | - | 批量操作栏显示"已选 X 项" |
| 2.12 | 批量删除 | 勾选 → 批量删除 → 确认 | `DELETE /api/v1/admin/users/{id}` × N → 200 全部 | 选中行消失 |
| 2.13 | 批量修改角色 | 勾选 → 批量修改角色 → 选角色 → 确认 | `PUT /api/v1/admin/users/{id}` × N → 200 全部 | 选中行角色变更 |
| 2.14 | 发布通知 | 点击"发布通知" → 填表单 → 提交 | `POST /api/v1/announcements` → 201 | 弹窗关闭，提示成功 |

### 3. ResourceManagement（课件资源管理）

| # | 测试项 | 操作 | 预期 API | 预期结果 |
|---|-------|------|----------|---------|
| 3.1 | 页面加载 | 导航到 `/admin/resources` | `GET /api/v1/admin/dashboard` → 200 | 4 张统计卡片 |
| 3.2 | 学科分类加载 | 页面加载 | `GET /api/v1/admin/resources/categories` → 200 | 学科卡片网格显示 |
| 3.3 | 资源列表 | 页面加载 | `GET /api/v1/admin/resources` → 200 | 资源表格显示 |
| 3.4 | 搜索资源 | 输入关键词 → 点击搜索 | `GET /api/v1/admin/resources?keyword=xxx` | 表格刷新 |
| 3.5 | 学科筛选 | 选择学科 | `GET /api/v1/admin/resources?subjectId=X` | 表格过滤 |
| 3.6 | 类型筛选 | 选择"考试试卷" | `GET /api/v1/admin/resources?type=EXAM` | 只显示试卷 |
| 3.7 | 点击学科卡片 | 点击某个学科卡片 | `GET /api/v1/admin/resources?subject=X` | 表格切换为该学科资源 |
| 3.8 | 查看资源详情 | 点击某行"查看" | - | 弹窗显示资源完整信息 |
| 3.9 | 导出资源 | 点击"导出" | `GET /api/v1/admin/resources/{id}/download` | 文件下载 |
| 3.10 | 删除资源 | 点击"删除" → 确认 | `DELETE /api/v1/admin/resources/{id}` → 200 | 该行消失 |

### 4. SystemDashboard（大屏概览）

| # | 测试项 | 操作 | 预期 API | 预期结果 |
|---|-------|------|----------|---------|
| 4.1 | 页面加载 | 导航到 `/admin/dashboard` | `GET /api/v1/admin/dashboard` → 200 | 4 张统计卡片 |
| 4.2 | 使用统计图表 | 页面加载完成 | - | 教师/学生折线图渲染 |
| 4.3 | 教学效率指数 | 页面加载完成 | - | 4 个效率指标显示 |
| 4.4 | 课程优化建议 | 页面加载完成 | - | 表格显示课程建议 |
| 4.5 | 学生学习效果 | 页面加载完成 | - | 3 个子模块渲染 |
| 4.6 | 刷新按钮 | 点击页面顶部的刷新 | `GET /api/v1/admin/dashboard` → 200 | 数据刷新 |

### 5. ComplianceMonitor（合规监控）

| # | 测试项 | 操作 | 预期 API | 预期结果 |
|---|-------|------|----------|---------|
| 5.1 | 页面加载 | 导航到 `/admin/compliance` | - | 4 个 Tab 显示 |
| 5.2 | AI 内容审核 Tab | 点击 Tab | `GET /api/v1/admin/compliance/ai-content` → 200 | 审核列表 |
| 5.3 | 审核单条内容 | 点击"审核" → 填写 → 提交 | `PUT /api/v1/admin/compliance/ai-content/{id}` → 200 | 列表刷新 |
| 5.4 | 异常报告 Tab | 点击 Tab | `GET /api/v1/admin/compliance/anomaly-reports` → 200 | 异常列表 |
| 5.5 | 处理异常 | 点击"处理" → 确认 | `PUT /api/v1/admin/compliance/anomaly-reports/{id}/handle` → 200 | 状态变更 |
| 5.6 | 偏见检测 Tab | 点击 Tab | `GET /api/v1/admin/compliance/bias-reports` → 200 | 偏见报告列表 |
| 5.7 | 偏见报告详情 | 点击某条"查看详情" | `GET /api/v1/admin/compliance/bias-reports/{id}` → 200 | 详情弹窗 |
| 5.8 | 政策文档 Tab | 点击 Tab | `GET /api/v1/admin/compliance/policy-documents` → 200 | 文档列表 |
| 5.9 | 上传政策文档 | 上传文件 | `POST /api/v1/admin/compliance/policy-documents/upload` → 201 | 列表刷新 |

### 6. PromptTemplates（提示词模板）

| # | 测试项 | 操作 | 预期 API | 预期结果 |
|---|-------|------|----------|---------|
| 6.1 | 页面加载 | 导航到 `/admin/prompts` | `GET /api/v1/system/model/version` + `GET /api/v1/admin/prompt-templates` → 200 | 列表 + 版本号 |
| 6.2 | 按场景筛选 | 点击场景 Tab | `GET /api/v1/admin/prompt-templates?sceneCode=X` | 表格过滤 |
| 6.3 | 打开编辑器 | 点击"新增模板" | - | 编辑器弹窗 |
| 6.4 | 创建模板 | 填表单 → 提交 | `POST /api/v1/admin/prompt-templates` → 201 | 弹窗关闭，列表刷新 |
| 6.5 | 编辑模板 | 点击"编辑" → 修改 → 提交 | `PUT /api/v1/admin/prompt-templates/{id}` → 200 | 弹窗关闭，列表更新 |
| 6.6 | 版本历史 | 点击"版本历史" | `GET /api/v1/admin/prompt-templates/{id}/versions` → 200 | 版本列表弹窗 |
| 6.7 | 回滚版本 | 选择版本 → 确认回滚 | `POST /api/v1/admin/prompt-templates/{id}/rollback` → 200 | 版本列表更新 |
| 6.8 | 评估模板 | 点击"评估" | `POST /api/v1/admin/prompt-templates/{id}/evaluate` → 200 | 评估结果显示 |

## 自动化测试判定标准

每个测试用例的通过条件：

```
✅ API 请求发送成功（状态码 2xx）
✅ 前端 UI 正确更新（弹窗关闭 / 表格刷新 / 提示消息）
✅ 无控制台错误（console.error / uncaught exception）
✅ 无网络错误（4xx/5xx 响应码）
```

## 已知的限制

1. 后端缺失的 API 会导致对应测试失败 → 测试结果同时反映后端完成度
2. 图表（echarts）只验证渲染不验证数据准确性
3. 文件上传测试需要准备测试文件
