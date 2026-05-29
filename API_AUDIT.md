# 管理端前后端 API 缺口审计

> 审计日期: 2026-05-28
> 前端: /home/lusen/smart_edu_work/frontend/src/pages/admin/
> 后端: /home/lusen/smart_edu_work/backend/src/routes/

## 审计结果一览

### 后端总量

| 类型 | 数量 |
|------|------|
| 后端总路由 | 69 个 |
| 完全实现 (REAL) | 57 个 |
| 空实现 (STUB, 返回 []) | 6 个 |
| 模拟数据 (MOCK) | 3 个 |
| 部分实现 (PARTIAL) | 1 个 |

### 前端有调用但后端缺失的接口（需要立即补）

| 前端页面 | 调用的 API | 期望的 URL | 后端状态 |
|---------|-----------|-----------|---------|
| 用户管理 → 添加用户 | `userApi.createUser(data)` | `POST /api/v1/users` | ❌ 路径不匹配（后端在 `POST /api/v1/users`，admin 端的在 `POST /api/v1/admin/users`） |
| 用户管理 → 编辑用户 | `userApi.updateUser(id, data)` | `PUT /api/v1/users/{id}` | ❌ 缺失 |
| 用户管理 → 删除用户 | `userApi.deleteUser(id)` | `DELETE /api/v1/users/{id}` | ❌ 缺失 |
| 用户管理 → 批量删除 | `userApi.deleteUser(id)` | `DELETE /api/v1/users/{id}` | ❌ 缺失（同上） |
| 用户管理 → 批量改角色 | `userApi.updateUser(id, {role})` | `PUT /api/v1/users/{id}` | ❌ 缺失（同上） |
| 用户管理 → 发布通知 | `announcementApi.createAnnouncement('system', {...})` | `POST /api/v1/courses/system/announcements` | ❌ 路径不匹配（后端在 `POST /api/v1/announcements`） |
| 资源管理 → 资源列表 | `resourceApi.getResources(params)` | `GET /api/v1/admin/resources` | ❌ 缺失 |
| 资源管理 → 删除资源 | `resourceApi.deleteResource(id)` | `DELETE /api/v1/admin/resources/{id}` | ❌ 缺失 |
| 资源管理 → 学科分类 | `resourceApi.getCategories()` | `GET /api/v1/admin/resources/categories` | ⚠️ 存在但返回 `[]` |
| 提示词 → 获取单个 | `promptApi.getTemplate(id)` | `GET /api/v1/admin/prompt-templates/{id}` | ❌ 缺失 |
| 提示词 → 编辑 | `promptApi.updateTemplate(id, data)` | `PUT /api/v1/admin/prompt-templates/{id}` | ❌ 缺失 |
| 提示词 → 版本历史 | `promptApi.getTemplateVersions(id)` | `GET /api/v1/admin/prompt-templates/{id}/versions` | ❌ 缺失 |
| 提示词 → 回滚 | `promptApi.rollbackTemplate(id, ver)` | `POST /api/v1/admin/prompt-templates/{id}/rollback` | ❌ 缺失 |
| 提示词 → 评估 | `promptApi.evaluateTemplate(id)` | `POST /api/v1/admin/prompt-templates/{id}/evaluate` | ❌ 缺失 |

### 前端有调用但后端返回空数据（MOCK/STUB，需要补全）

| 前端页面 | 调用的 API | URL | 后端状态 |
|---------|-----------|-----|---------|
| 合规监控 → AI 内容 | `complianceApi.getAIContentReviews()` | `GET /api/v1/admin/compliance/ai-content` | STUB 返回 `[]` |
| 合规监控 → 异常报告 | `complianceApi.getAnomalyReports()` | `GET /api/v1/admin/compliance/anomaly-reports` | STUB 返回 `[]` |
| 合规监控 → 偏见报告 | `complianceApi.getBiasReports()` | `GET /api/v1/admin/compliance/bias-reports` | ❌ 缺失 |
| 合规监控 → 偏见详情 | `complianceApi.getBiasReportDetail(id)` | `GET /api/v1/admin/compliance/bias-reports/{id}` | ❌ 缺失 |
| 合规监控 → 政策文档 | `complianceApi.getPolicyDocuments()` | `GET /api/v1/admin/compliance/policy-documents` | STUB 返回 `[]` |
| 合规监控 → 上传政策 | `complianceApi.uploadPolicyDocument(formData)` | `POST /api/v1/admin/compliance/policy-documents/upload` | ❌ 缺失 |
| 合规监控 → 审核 AI 内容 | `complianceApi.reviewAIContent(id, data)` | `PUT /api/v1/admin/compliance/ai-content/{id}` | ❌ 缺失 |
| 合规监控 → 处理异常 | `complianceApi.handleAnomaly(id)` | `PUT /api/v1/admin/compliance/anomaly-reports/{id}/handle` | ❌ 缺失 |

## 按严重性排列

### 🔴 致命（功能完全不可点击/提交失败）

| 优先级 | 修复内容 | 影响页面 | 预估工时 |
|--------|---------|---------|---------|
| P0 | 补 `PUT /api/v1/admin/users/:id` 和 `DELETE /api/v1/admin/users/:id` | 用户管理 → 编辑/删除/批量操作 | 1h |
| P0 | 补 `GET /api/v1/admin/resources` 和 `DELETE /api/v1/admin/resources/:id` | 资源管理 → 列表/删除 | 1h |
| P0 | 补 `POST /api/v1/courses/system/announcements` 或改前端路径 | 用户管理 → 发布通知 | 0.5h |
| P0 | 补 `POST /api/v1/users` 路径一致（前端调 userApi.createUser 走到 /api/v1/users，但后端写在 /api/v1/admin/users） | 用户管理 → 添加用户 | 0.5h |

### 🟡 中等（页面能打开但数据为空）

| 优先级 | 修复内容 | 影响页面 | 预估工时 |
|--------|---------|---------|---------|
| P1 | 补 PromptTemplate 的 GET/PUT + 版本/回滚/评估 接口 | 提示词模板 → 编辑/版本/回滚 | 2h |
| P1 | 补 compliance 全部接口 | 合规监控 → 全部 4 个 Tab | 2h |
| P2 | 补 `GET /api/v1/admin/resources/categories` 实际数据 | 资源管理 → 学科卡片 | 0.5h |

## 根本原因分析

1. **路径不一致**: 前端 `userApi.js` 调用 `/api/v1/users`，但创建用户的后端代码写在 `/api/v1/admin/users`。两个团队对 base URL 的理解不一致。
2. **未实现的后端接口**: admin 页面做了 6 个功能页面（用户管理、资源管理、大屏概览、合规监控、提示词模板），但后端只完整实现了 `monitorApi.getAdminDashboard()` 这一个通用数据接口。
3. **前端多使用了未实现的功能**: ComplianceMonitor 和 PromptTemplates 两个页面虽然有代码，但它们调用的后端接口 90% 还没写。
