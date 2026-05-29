# 修复计划 — 12个问题逐个分析

## 致命（必须改，不改跑不起来）

### 1. ES Modules 缺少 "type": "module"
修复: 在 SPEC.md §2 的 package.json 中加入 `"type": "module"`
影响: 不改的话 npm run dev 直接报错

### 2. 内存任务队列不可靠
修复: 任务持久化到 SQLite + 启动时恢复未完成任务
方案: 在 TaskService 中，创建任务时写入数据库，轮询从数据库读，重启后自动恢复进行中的任务

### 3. Express 4.x 不捕获 async 异常
修复: 加入 `express-async-errors` 包 + 所有 handler 包裹 try/catch
方案: SPEC 技术栈和代码示例中体现

### 6. 公告已读无数据表
修复: 新增 AnnouncementRead 表 (id, announcementId, userId, readAt)
方案: SPEC 数据库章节补充

## 高严重性（不改功能有缺陷）

### 5. submit 返回分数与 AI 批改矛盾
修复: submit 返回 `{ score: 客观题得分, pendingSubjective: true }`，AI 批改完成后更新总分

### 4. SSE 心跳代码缺失
修复: 在 SSE 示例代码中加入 setInterval 心跳发送

### 7. Route 参数冲突
修复: SPEC 中明确标注路由注册顺序: /my > /teacher/:id > /:id

## 中/低严重性

### 8. scoreEarned 用 Int 丢精度 → 改 Float
### 9. 缺少索引 → 补充 @@index 定义
### 10. Milvus 集合 → 改为单一集合 + courseId 标量字段过滤
### 11. 参数命名不一致 → 统一为 :id
### 12. Python 启动命令 → 改 uvicorn main:app
