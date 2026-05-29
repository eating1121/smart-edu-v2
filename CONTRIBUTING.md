# 贡献指南

## 分支策略

```
main          ← 稳定版，只合入已验证的代码
dev           ← 开发主分支，日常开发在此
test/*        ← 测试分支，如 test/admin-full-scan
fix/*         ← 修复分支，如 fix/user-create-500
docs/*        ← 文档分支，如 docs/update-readme
```

## 提交规范

采用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/) 格式：

```
<type>(<scope>): <description>

[optional body]
```

### type 类型

| 类型 | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | 修复 Bug |
| `test` | 测试相关（测试报告、测试用例） |
| `docs` | 文档变更 |
| `chore` | 构建/配置/工具变更 |
| `refactor` | 重构 |
| `style` | 代码格式（不影响功能） |
| `perf` | 性能优化 |

### scope 范围

| 范围 | 说明 |
|------|------|
| `admin` | 管理端 |
| `student` | 学生端 |
| `teacher` | 教师端 |
| `auth` | 认证模块 |
| `backend` | 后端通用 |
| `frontend` | 前端通用 |
| `api` | API 接口 |
| `db` | 数据库 |
| `docs` | 文档 |

### 示例

```
feat(admin): 添加用户批量导入功能
fix(student): 修复选课按钮 500 错误
test(admin): 管理端全量测试报告
docs: 更新 README 和 CHANGELOG
chore: 配置 .gitignore 和 CONTRIBUTING.md
```

## 开发流程

### 1. 新建分支

```bash
git checkout dev
git pull
git checkout -b fix/user-create-500
```

### 2. 开发 & 提交

```bash
git add .
git commit -m "fix(admin): 修复创建用户时密码校验逻辑"
```

### 3. 提 PR 合并到 dev

```bash
git checkout dev
git merge fix/user-create-500
```

### 4. 验证后合并到 main

```bash
git checkout main
git merge dev
git tag v2.0.1
```

## 测试规范

1. 每次测试出一个独立报告，提交到 `test/*` 分支
2. 报告按格式命名：`YYYY-MM-DD_<scope>-test-report.md`
3. 报告包含：测试范围、通过/失败统计、每个问题的请求/响应详情
4. 修复完成后，重新测试验证，更新报告状态

## 代码规范

- 全部使用 **camelCase**（数据库字段、API JSON、JS 变量）
- 文件名使用 **kebab-case**（`course-list.jsx`）
- React 组件使用函数式组件 + Hooks
- API 响应格式统一：`{ code, message, data }`
