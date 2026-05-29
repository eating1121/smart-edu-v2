# SmartEDU v2 — Admin & Auth Pages Text-and-Interaction Inventory

> **Date:** 2026-05-29
> **Scope:** 9 component files (7 admin + 2 auth) + 1 CSS file + referenced constants/common components
> **Rule:** Every single JSX text node, attribute, placeholder, column title, option, Toast, Alert, Modal title, label, and all interactive elements are listed.

---

## 1. AdminLayout — `/admin` (Layout Wrapper)

**File:** `frontend/src/pages/admin/AdminLayout.jsx`

### Display Texts

| # | Text | Location |
|---|------|----------|
| 1 | `"智襄 SmartEdu"` | `.logo-text` span in sidebar |
| 2 | `"管理端"` | `.admin-sidebar-section` divider text |
| 3 | `"用户管理"` | menuItems[0].label → sidebar link |
| 4 | `"课件资源管理"` | menuItems[1].label → sidebar link |
| 5 | `"大屏概览"` | menuItems[2].label → sidebar link |
| 6 | `"合规监控"` | menuItems[3].label → sidebar link |
| 7 | `"提示词管理"` | menuItems[4].label → sidebar link |
| 8 | `"个人信息"` | userDropdownItems[0].label |
| 9 | `"退出登录"` | userDropdownItems[2].label |
| 10 | Dynamic: `menuItems.find(m → currentPath.startsWith(m.key))?.label \|\| '管理端'` | `.admin-topbar-left h2` (page title) |
| 11 | Dynamic: `(user?.username \|\| 'A')[0].toUpperCase()` | `.admin-avatar` (first letter of username) |
| 12 | Dynamic: `user?.username \|\| 'admin'` | `.admin-name` span |
| 13 | `"© 2025 智襄SmartEdu·教学实训智能软件 \| 基于DeepSeek大模型"` | `.admin-footer` |

### Interactive Elements

| # | Element | Identifier / Text | Event |
|---|---------|-------------------|-------|
| 1 | Sidebar nav link | `"用户管理"` (key: `/admin/users`) | `onClick → navigate('/admin/users')` |
| 2 | Sidebar nav link | `"课件资源管理"` (key: `/admin/resources`) | `onClick → navigate('/admin/resources')` |
| 3 | Sidebar nav link | `"大屏概览"` (key: `/admin/dashboard`) | `onClick → navigate('/admin/dashboard')` |
| 4 | Sidebar nav link | `"合规监控"` (key: `/admin/compliance`) | `onClick → navigate('/admin/compliance')` |
| 5 | Sidebar nav link | `"提示词管理"` (key: `/admin/prompts`) | `onClick → navigate('/admin/prompts')` |
| 6 | Dropdown toggle | `.admin-topbar-right` (avatar + username) | `placement="bottomRight"` shows dropdown |
| 7 | Dropdown item | `"个人信息"` | key: `profile` |
| 8 | Dropdown divider | `{ type: 'divider' }` | visual separator |
| 9 | Dropdown item | `"退出登录"` | key: `logout`, `onClick: handleLogout` → calls `logout()` then `navigate('/login')` |

### CSS Class Selectors (from AdminLayout.css)

| Class | Purpose |
|-------|---------|
| `.admin-layout` | Root flex container |
| `.admin-sidebar` | Fixed left sidebar (240px) |
| `.admin-sidebar-logo` | Logo container |
| `.logo-icon` | Icon box with gradient |
| `.logo-text` | Brand text |
| `.admin-sidebar-section` | Section label "管理端" |
| `.admin-sidebar-menu` | Nav list |
| `.admin-sidebar-menu a` | Nav link |
| `.admin-sidebar-menu a:hover` | Hover state |
| `.admin-sidebar-menu a.active` | Active link with left border |
| `.menu-icon` | Icon wrapper |
| `.admin-main` | Main content area (margin-left: 240px) |
| `.admin-topbar` | Sticky top bar |
| `.admin-topbar-left` | Left section with page title |
| `.admin-topbar-left h2` | Page title |
| `.admin-topbar-right` | Right section (avatar + name) |
| `.admin-avatar` | Circular avatar with gradient |
| `.admin-name` | Username text |
| `.admin-content` | Scrollable content area |
| `.admin-footer` | Centered footer |
| `.admin-stat-card` | Reusable stat card |
| `.admin-stat-card:hover` | Hover shadow |
| `.admin-stat-icon` | Icon container |
| `.admin-stat-icon.blue` | Blue variant |
| `.admin-stat-icon.green` | Green variant |
| `.admin-stat-icon.orange` | Orange variant |
| `.admin-stat-icon.purple` | Purple variant |
| `.admin-stat-info` | Text container |
| `.admin-stat-info .label` | Stat label |
| `.admin-stat-info .value` | Stat value |

### Conditional/State Behavior

- **Active nav**: `currentPath.startsWith(item.key)` → adds `active` class to `<a>`
- **Default route**: `/admin` redirects to `/admin/users`

---

## 2. UserManagement — `/admin/users`

**File:** `frontend/src/pages/admin/UserManagement.jsx`

### Display Texts

#### Page Header
1. `"用户管理"` — `<h2>` page title
2. `"管理平台所有用户账号"` — subtitle span

#### Stat Cards (STAT_CARDS array)
3. `"总用户数"` — card[0].title
4. `"活跃用户"` — card[1].title
5. `"教师用户"` — card[2].title
6. `"学生用户"` — card[3].title

#### Search & Action Bar
7. `"搜索用户名..."` — Input.Search placeholder
8. `"角色筛选"` — Select placeholder
9. `"全部"` — ROLE_OPTIONS[0].label (role filter option)
10. ROLE_LABELS.ADMIN = `"管理员"` — ROLE_OPTIONS[1].label
11. ROLE_LABELS.TEACHER = `"教师"` — ROLE_OPTIONS[2].label
12. ROLE_LABELS.STUDENT = `"学生"` — ROLE_OPTIONS[3].label
13. `"查询"` — Button text
14. `"重置"` — Button text
15. `"刷新数据"` — Button text (icon: ReloadOutlined)
16. `"发布通知"` — Button text (icon: BellOutlined, green border)
17. `"添加用户"` — Button text (icon: UserAddOutlined, teal background)

#### Batch Action Bar (visible when `selectedRowKeys.length > 0`)
18. Dynamic: `"已选 {n} 项"` — batch count text
19. `"批量删除"` — Button text (danger, icon: DeleteOutlined)
20. `"批量修改角色"` — Button text (icon: UserSwitchOutlined, pink border)
21. `"导出数据"` — Button text (icon: DownloadOutlined, primary ghost)

#### Error Alert (visible when `error != null`)
22. `"加载失败"` — error title
23. Dynamic: `{error}` — error message from `err.message \|\| '加载用户列表失败'`
24. `"重试"` — retry Button text

#### Table — Column Titles (columns array)
25. `"用户名"` — column 0 title
26. `"角色"` — column 1 title
27. `"注册时间"` — column 2 title
28. `"最后登录"` — column 3 title
29. `"状态"` — column 4 title
30. `"操作"` — column 5 title

#### Table — Cell render texts
31. Dynamic: `ROLE_LABELS[role] \|\| role` — role tag text (教师/管理员/学生)
32. `"-"` — fallback for empty createdAt
33. `"从未登录"` — fallback for empty lastLoginAt (grey color #999)
34. `"在线"` — status === 'ONLINE' tag text (green)
35. `"离线"` — status !== 'ONLINE' tag text (default)
36. `"编辑"` — action button text (icon: EditOutlined)
37. `"确认删除该用户？"` — Popconfirm title
38. `"删除后用户将无法登录，数据将被保留。"` — Popconfirm description
39. `"删除"` — action button text (danger, icon: DeleteOutlined)

#### Table — Pagination
40. Dynamic: `"显示第 {range[0]}-{range[1]} 条，共 {total} 条记录"` — showTotal format
41. Page size options: `['10', '20', '50', '100']`

#### Add/Edit User Modal
42. `"添加用户"` — modal title when `editingUser == null`
43. `"编辑用户"` — modal title when `editingUser != null`
44. `"用户名"` — Form.Item label
45. `"请输入用户名"` — validation message
46. `"用户名至少3个字符"` — validation message
47. `"用户名最多32个字符"` — validation message
48. `"仅允许字母、数字和下划线"` — validation message (pattern)
49. `"请输入用户名"` — Input placeholder
50. `"角色"` — Form.Item label
51. `"请选择角色"` — validation message
52. `"请选择角色"` — Select placeholder
53. ROLE_LABELS.ADMIN = `"管理员"` — Select Option
54. ROLE_LABELS.TEACHER = `"教师"` — Select Option
55. ROLE_LABELS.STUDENT = `"学生"` — Select Option
56. `"新密码（留空则不修改）"` — Form.Item label when editing
57. `"密码"` — Form.Item label when creating
58. `"请输入密码"` — validation message (create: required)
59. `"密码至少8个字符"` — validation message
60. `"留空则不修改密码"` — Input.Password placeholder when editing
61. `"请输入密码"` — Input.Password placeholder when creating
62. `"确认密码"` — Form.Item label
63. `"请确认密码"` — validation message
64. `"两次输入的密码不一致"` — validation message
65. `"请再次输入密码"` — Input.Password placeholder

#### Publish Notice Modal
66. `"发布通知"` — modal title
67. `"通知标题"` — Form.Item label
68. `"请输入通知标题"` — validation message
69. `"请输入通知标题"` — Input placeholder
70. `"通知内容"` — Form.Item label
71. `"请输入通知内容"` — validation message
72. `"请输入通知内容"` — TextArea placeholder (5 rows)
73. `"通知对象"` — Form.Item label
74. `"请选择通知对象"` — validation message
75. `"请选择通知对象"` — Select placeholder
76. `"全部用户"` — NOTIFY_TARGET_OPTIONS[0].label (value: 'ALL')
77. `"教师"` — NOTIFY_TARGET_OPTIONS[1].label (value: 'TEACHER')
78. `"学生"` — NOTIFY_TARGET_OPTIONS[2].label (value: 'STUDENT')
79. `"推送时间"` — Form.Item label
80. `"选择推送时间（选填，立即推送则不填）"` — DatePicker placeholder

#### Toast/Notification Messages
81. `"两次输入的密码不一致"` — message.error (validation)
82. `"用户更新成功"` — message.success (edit save)
83. `"用户创建成功"` — message.success (create save)
84. `"用户已删除"` — message.success (single delete)
85. `"确认批量删除"` — Modal.confirm title
86. `"确定要删除选中的 {n} 个用户吗？此操作不可撤销。"` — Modal.confirm content
87. `"确认删除"` — Modal.confirm okText
88. `"取消"` — Modal.confirm cancelText
89. `"已成功删除 {n} 个用户"` — message.success (batch delete)
90. `"批量修改角色"` — Modal.confirm title
91. `"将选中的 {n} 个用户角色修改为："` — Modal.confirm content text
92. `"请选择新角色"` — Select placeholder in batch role modal
93. ROLE_LABELS.ADMIN = `"管理员"` — batch role Option
94. ROLE_LABELS.TEACHER = `"教师"` — batch role Option
95. ROLE_LABELS.STUDENT = `"学生"` — batch role Option
96. `"确认修改"` — Modal.confirm okText
97. `"请选择要修改的角色"` — message.warning (no role selected)
98. `"已成功修改 {n} 个用户的角色"` — message.success (batch role change)
99. `"数据已导出"` — message.success (export CSV)
100. `"通知发布成功"` — notification.success message
101. Dynamic: `"通知「{title}」已成功发布。"` — notification.success description
102. `"发布失败"` — notification.error message
103. `"通知发布失败，请稍后重试。"` — notification.error description (fallback)

#### CSV Export
104. `"用户名"` — CSV header
105. `"角色"` — CSV header
106. `"注册时间"` — CSV header
107. `"最后登录"` — CSV header
108. `"状态"` — CSV header
109. `"从未登录"` — CSV cell value
110. `"在线"` / `"离线"` — CSV cell values
111. `"用户数据_{YYYY-MM-DD}.csv"` — download filename

### Interactive Elements

| # | Type | Identifier / Text | Event |
|---|------|-------------------|-------|
| 1 | Input.Search | placeholder: `"搜索用户名..."` | `onSearch: handleSearch` → sets keyword & resets page=1; `onChange` sets keyword state |
| 2 | Select | placeholder: `"角色筛选"`, options: 全部/管理员/教师/学生 | `onChange` → sets roleFilter & page=1; `allowClear` |
| 3 | Button | `"查询"` (primary) | `onClick → handleSearch(keyword)` |
| 4 | Button | `"重置"` | `onClick → handleReset` clears keyword, roleFilter, page=1 |
| 5 | Button | `"刷新数据"` (icon: ReloadOutlined) | `onClick → fetchUsers()` |
| 6 | Button | `"发布通知"` (icon: BellOutlined, green border) | `onClick → openNoticeModal()` |
| 7 | Button | `"添加用户"` (icon: UserAddOutlined, primary teal) | `onClick → openCreateModal()` |
| 8 | Button | `"批量删除"` (danger, icon: DeleteOutlined) | `onClick → handleBatchDelete()` → Modal.confirm |
| 9 | Button | `"批量修改角色"` (icon: UserSwitchOutlined, pink border) | `onClick → handleBatchRoleChange()` → Modal.confirm |
| 10 | Button | `"导出数据"` (icon: DownloadOutlined, primary ghost) | `onClick → handleExport()` → CSV download |
| 11 | Table row checkbox | rowSelection | `onChange → setSelectedRowKeys(keys)` |
| 12 | Table column `"编辑"` | Button type="link" (icon: EditOutlined) | `onClick → openEditModal(record)` |
| 13 | Table column `"删除"` | Button type="link" danger (icon: DeleteOutlined) | wrapped in Popconfirm, `onConfirm → handleDelete(userId)` |
| 14 | Popconfirm | title: `"确认删除该用户？"`, description: `"删除后用户将无法登录，数据将被保留。"` | `onConfirm → handleDelete(userId)` |
| 15 | Error bar Button | `"重试"` (small) | `onClick → fetchUsers()` |
| 16 | Modal Confirm `"确认删除"` | okText: `"确认删除"`, okType: `"danger"` | `onOk` → batch delete all selected |
| 17 | Modal Confirm `"取消"` | cancelText: `"取消"` | default dismiss |
| 18 | Modal Confirm Select (batch role) | placeholder: `"请选择新角色"`, options: 管理员/教师/学生 | `onChange` saves value to `newRole` closure |
| 19 | User Modal Submit | modal `onOk: handleUserModalOk` | validates form → create or update user |
| 20 | User Modal Cancel | modal `onCancel` → `setUserModalVisible(false)` | |
| 21 | User Form Input | `"用户名"`, placeholder: `"请输入用户名"`, disabled when editing | form field |
| 22 | User Form Select | `"角色"`, placeholder: `"请选择角色"`, options: 管理员/教师/学生 | form field |
| 23 | User Form Input.Password | `"密码"` / `"新密码（留空则不修改）"`, placeholder varies | form field |
| 24 | User Form Input.Password | `"确认密码"`, placeholder: `"请再次输入密码"` | form field |
| 25 | Notice Modal Submit | modal `onOk: handleNoticeOk` | validates form → create announcement |
| 26 | Notice Modal Cancel | modal `onCancel` → `setNoticeModalVisible(false)` | |
| 27 | Notice Form Input | `"通知标题"`, placeholder: `"请输入通知标题"` | form field |
| 28 | Notice Form TextArea | `"通知内容"`, placeholder: `"请输入通知内容"`, rows=5 | form field |
| 29 | Notice Form Select | `"通知对象"`, placeholder: `"请选择通知对象"`, options: 全部用户/教师/学生 | form field |
| 30 | Notice Form DatePicker | `"推送时间"`, placeholder: `"选择推送时间（选填，立即推送则不填）"`, showTime | form field |

### Tables

| Property | Value |
|----------|-------|
| **Columns** | 用户名(140px), 角色(100px), 注册时间(180px), 最后登录(180px), 状态(80px), 操作(150px, fixed right) |
| **Row key** | `record.userId \|\| record.id` |
| **Row selection** | Checkbox, controlled via `selectedRowKeys` |
| **Row actions** | 编辑 (EditOutlined, link button), 删除 (DeleteOutlined, danger link button, Popconfirm wrapped) |
| **Pagination** | current=page, pageSize, total=totalElements, showSizeChanger, pageSizeOptions=['10','20','50','100'], showTotal format |
| **Empty state** | Ant Design Table default empty |
| **Scroll** | x: 800 |

### Modals

#### Add/Edit User Modal
| Property | Value |
|----------|-------|
| **Title** | `"编辑用户"` (edit) / `"添加用户"` (create) |
| **Width** | 520 |
| **Form fields** | 用户名 (Input, disabled when editing), 角色 (Select, 3 options), 密码/新密码 (Input.Password), 确认密码 (Input.Password) |
| **Buttons** | OK (onOk: handleUserModalOk), Cancel (onCancel: close) |
| **Destroy on close** | true |

#### Publish Notice Modal
| Property | Value |
|----------|-------|
| **Title** | `"发布通知"` |
| **Width** | 600 |
| **Form fields** | 通知标题 (Input), 通知内容 (TextArea, 5 rows), 通知对象 (Select, 3 options), 推送时间 (DatePicker with showTime) |
| **Buttons** | OK (onOk: handleNoticeOk), Cancel (onCancel: close) |
| **Destroy on close** | true |

### Conditional States

| State | Trigger | Rendering |
|-------|---------|-----------|
| **Loading** | `loading` (table) | Table shows spinner |
| **Stats loading** | `statsLoading` | Stat values show `"-"` |
| **Error** | `error != null` | Red error card with message + retry button |
| **Batch mode** | `selectedRowKeys.length > 0` | Yellow batch action bar appears above table |
| **Editing mode** | `editingUser != null` | Modal title = "编辑用户", password label changes, username disabled |
| **Create mode** | `editingUser == null` | Modal title = "添加用户", all fields required |

---

## 3. ResourceManagement — `/admin/resources`

**File:** `frontend/src/pages/admin/ResourceManagement.jsx`

### Display Texts

#### Stat Cards
1. `"总资源数"` — statCards[0].label (value: `s.totalResources ?? '-'`)
2. `"学科数量"` — statCards[1].label (value: `s.subjectCount ?? '-'`)
3. `"存储空间"` — statCards[2].label (value: `formatStorage(s.storageUsed)` e.g. `"123.4 MB"`)
4. `"活跃教师"` — statCards[3].label (value: `s.activeTeachers ?? '-'`)

#### Search & Filter Bar
5. `"搜索资源..."` — Input.Search placeholder
6. `"选择学科"` — Select placeholder (subject filter)
7. `"资源类型"` — Select placeholder (type filter)
8. `"知识库"` — Select Option value="knowledge"
9. `"考试试卷"` — Select Option value="exam"
10. `"教案"` — Select Option value="lesson_plan"
11. `"搜索"` — Button text (icon: SearchOutlined, primary)
12. `"重置"` — Button text

#### Subject Cards Grid
13. `"暂无学科数据"` — Empty description (when subjects.length === 0)
14. Dynamic: `{subj.name}` — subject card title
15. Dynamic: `{subj.resourceCount ?? 0}` — subject card resource count
16. Dynamic: `formatStorage(subj.storageSize)` — e.g. `"45.2 MB"`
17. Dynamic: `"{subj.teacherCount ?? 0} 位教师"` — teacher count

#### Resource Detail Table — Column Titles
18. `"资源名称"` — column 0 title (200px, ellipsis)
19. `"资源类型"` — column 1 title (110px)
20. `"文件大小"` — column 2 title (100px)
21. `"所属课程"` — column 3 title (130px, ellipsis)
22. `"上传教师"` — column 4 title (100px)
23. `"上传时间"` — column 5 title (170px)
24. `"资源描述"` — column 6 title (180px, ellipsis)
25. `"操作"` — column 7 title (200px, fixed right)

#### Resource Detail Table — Cell Values
26. TYPE_LABELS: `"知识库"` / `"考试试卷"` / `"教案"` — type tags (blue/orange/green)
27. `"-"` — fallback for empty fileSize / courseName / teacherName / uploadTime / description
28. `"查看"` — action button text (icon: EyeOutlined)
29. `"导出"` — action button text (icon: DownloadOutlined)
30. `"确认删除此资源？"` — Popconfirm title
31. `"删除后不可恢复，确定要继续吗？"` — Popconfirm description
32. `"确认删除"` — Popconfirm okText
33. `"取消"` — Popconfirm cancelText
34. `"删除"` — action button text (danger, icon: DeleteOutlined)

#### Table — Pagination
35. Dynamic: `"共 {total} 条资源"` — showTotal format

#### Empty States
36. `"暂无资源数据"` — Table locale.emptyText (Empty description)
37. `"请在上方选择一个学科查看资源详情"` — Empty description (when no subject selected)

#### Resource Preview Modal
38. `"资源预览"` — modal title
39. `"资源名称"` — preview field label
40. Dynamic: `{previewData.name}` — resource name value (Text strong)
41. `"资源类型"` — preview field label
42. Dynamic: TYPE_LABELS[type] — type tag
43. `"文件大小"` — preview field label
44. Dynamic: `formatFileSize(previewData.fileSize)` — e.g. `"1.5 MB"`
45. `"所属课程"` — preview field label
46. Dynamic: `{previewData.courseName \|\| '-'}` — course name
47. `"上传教师"` — preview field label
48. Dynamic: `{previewData.teacherName \|\| '-'}` — teacher name
49. `"上传时间"` — preview field label
50. Dynamic: formatted date or `"-"`
51. `"资源描述"` — preview field label (shown only if description exists)
52. Dynamic: `{previewData.description}` — Paragraph with ellipsis (3 rows, expandable)
53. `"试卷题目"` — section header for exam questions
54. Dynamic: `"{i + 1}. {q.content \|\| q.title \|\| '题目 {i+1}'}"` — question number and text
55. Dynamic: `"{q.score} 分"` — score tag (blue)
56. `"单选题"` — q.type === 'single'
57. `"多选题"` — q.type === 'multiple'
58. `"判断题"` — q.type === 'judge'
59. `"填空题"` — q.type === 'fill'
60. `"简答题"` — q.type === 'essay'
61. `"预览功能仅支持考试试卷类型的题目查看"` — non-exam placeholder text
62. `"暂无数据"` — Empty description (when previewData is null)
63. `"关闭"` — modal footer button text (icon: CloseOutlined)

#### Toast Messages
64. `"资源已删除"` — message.success
65. Dynamic: `"正在导出: {record.name}"` — message.success (export)

### Interactive Elements

| # | Type | Identifier / Text | Event |
|---|------|-------------------|-------|
| 1 | Input.Search | placeholder: `"搜索资源..."` | `onSearch: handleSearch` → page=1; `onChange` sets keyword |
| 2 | Select | placeholder: `"选择学科"`, dynamic options from API | `onChange → handleSubjectFilterChange(value)` sets subjectFilter, selectedSubject, page=1 |
| 3 | Select | placeholder: `"资源类型"`, options: 知识库/考试试卷/教案 | `onChange → setTypeFilter(val)` |
| 4 | Button | `"搜索"` (primary, icon: SearchOutlined) | `onClick → handleSearch()` → page=1 |
| 5 | Button | `"重置"` | `onClick → handleReset()` clears all filters, page=1 |
| 6 | Subject Card (hoverable) | Dynamic subject name + count + storage + teachers | `onClick → handleSubjectClick(subj.id)` sets selectedSubject, page=1 |
| 7 | Table column `"查看"` | Button type="link", icon: EyeOutlined | `onClick → showPreview(record)` opens preview modal |
| 8 | Table column `"导出"` | Button type="link", icon: DownloadOutlined | `onClick → handleExport(record)` → message.success |
| 9 | Table column `"删除"` | Button type="link" danger, icon: DeleteOutlined | wrapped in Popconfirm |
| 10 | Popconfirm | title: `"确认删除此资源？"`, description: `"删除后不可恢复，确定要继续吗？"` | `onConfirm → handleDelete(record.id)` |
| 11 | Preview Modal `"关闭"` | Button (icon: CloseOutlined) | `onClick → setPreviewVisible(false)` |
| 12 | Preview Modal backdrop | `onCancel → setPreviewVisible(false)` | clicks outside / X |

### Tables

| Property | Value |
|----------|-------|
| **Columns** | 资源名称(200px, ellipsis), 资源类型(110px), 文件大小(100px), 所属课程(130px), 上传教师(100px), 上传时间(170px), 资源描述(180px), 操作(200px, fixed right) |
| **Row key** | `"id"` |
| **Row actions** | 查看 (EyeOutlined), 导出 (DownloadOutlined), 删除 (DeleteOutlined, Popconfirm wrapped) |
| **Pagination** | current=page, pageSize, total=totalElements, showSizeChanger, showTotal format |
| **Empty text** | `"暂无资源数据"` (custom Empty component) |
| **Scroll** | x: 1100 |

### Modals

#### Resource Preview Modal
| Property | Value |
|----------|-------|
| **Title** | `"资源预览"` (with FileOutlined icon) |
| **Width** | 640 |
| **Content** | Resource metadata (name, type, size, course, teacher, time, description) + exam questions section (conditional) |
| **Buttons** | `"关闭"` (icon: CloseOutlined) |
| **Destroy on close** | true |

### Conditional States

| State | Trigger | Rendering |
|-------|---------|-----------|
| **Loading** | `loading` (table) | Table spinner |
| **Stats loading** | `statsLoading` | Not explicitly handled (stats always show value or '-') |
| **No subjects** | `subjects.length === 0` | Empty with `"暂无学科数据"` |
| **Subject selected** | `selectedSubject != null` | Resource table shown with subject detail card title |
| **No subject selected** | `selectedSubject == null` | Empty with `"请在上方选择一个学科查看资源详情"` |
| **Preview: exam type** | `previewData.type === 'exam'` | Shows questions list |
| **Preview: non-exam** | `previewData.type !== 'exam'` | Dashed placeholder with text |
| **Preview: null data** | `previewData == null` | `"暂无数据"` Empty |

---

## 4. SystemDashboard — `/admin/dashboard`

**File:** `frontend/src/pages/admin/SystemDashboard.jsx`

### Display Texts

#### Header
1. `"系统仪表盘"` — Title level 4 (also used in error state)
2. `"System Dashboard"` — Text type="secondary"
3. `"刷新数据"` — Button text (icon: ReloadOutlined, primary)

#### Stat Cards (STAT_CARDS)
4. `"总用户数"` — card[0].label (value: `displayStats.totalUsers` default 2847)
5. `"教师数量"` — card[1].label (value: `displayStats.teacherCount` default 186)
6. `"学生数量"` — card[2].label (value: `displayStats.studentCount` default 2561)
7. `"课程数量"` — card[3].label (value: `displayStats.courseCount` default 124)

#### Section 1: 使用统计
8. `"使用统计"` — Card title
9. `"教师使用统计"` — Title level 5 (left column)
10. `"学生使用统计"` — Title level 5 (right column)

##### Mock tags — 教师模块 (MOCK_TEACHER_MODULES)
11. `"教学大纲"` — Tag color: #1677ff
12. `"教案制作"` — Tag color: #52c41a
13. `"考试生成"` — Tag color: #fa8c16
14. `"智能批改"` — Tag color: #722ed1
15. `"学情分析"` — Tag color: #eb2f96

##### Mock tags — 学生模块 (MOCK_STUDENT_MODULES)
16. `"课程学习"` — Tag color: #1677ff
17. `"考试作答"` — Tag color: #52c41a
18. `"错题复习"` — Tag color: #fa8c16
19. `"AI助手"` — Tag color: #722ed1

#### ECharts — Weekday labels
20. `['周一', '周二', '周三', '周四', '周五', '周六', '周日']` — MOCK_WEEKDAYS

#### Section 2: 教学效率指数
21. `"教学效率指数"` — Card title
22. `"备课与修正耗时"` — gradient section header (icon: FileTextOutlined, blue)
23. `"平均备课时间 (分钟)"` — label under value
24. `"平均修正时间 (分钟)"` — label under value
25. `"课后练习设计"` — gradient section header (icon: ExperimentOutlined, orange)
26. `"平均设计时间 (分钟)"` — label under value
27. `"平均修正时间 (分钟)"` — label under value

Values displayed (MOCK_EFFICIENCY):
28. `45` — avgPrepTime (blue)
29. `18` — avgReviseTime (green)
30. `30` — avgDesignTime (orange)
31. `12` — avgDesignReviseTime (purple)

#### Section 3: 课程优化建议
32. `"课程优化建议"` — Card title

##### Optimization Table — Column Titles
33. `"排名"` — column (64px, centered)
34. `"课程名称"` — column
35. `"通过率"` — column (100px, centered)
36. `"优化建议"` — column

##### Optimization Table — Mock Data (MOCK_COURSE_OPTIMIZATION)
37. `"高等数学"` — rank 1, passRate 72.5
38. `"建议增加课后习题讲解视频与在线答疑时段"` — rank 1 suggestion
39. `"大学物理"` — rank 2, passRate 68.3
40. `"建议增加实验环节和案例分析，提升实践理解"` — rank 2 suggestion
41. `"数据结构"` — rank 3, passRate 65.8
42. `"建议补充基础算法可视化演示与编程练习"` — rank 3 suggestion
43. `"线性代数"` — rank 4, passRate 70.1
44. `"增加矩阵运算的几何意义讲解与可视化工具"` — rank 4 suggestion
45. `"程序设计"` — rank 5, passRate 74.6
46. `"增加代码审查环节与结对编程实践机会"` — rank 5 suggestion

Progress bar format: `"{p}%"`

#### Section 4: 学生学习效果
47. `"学生学习效果"` — Card title
48. `"平均正确率趋势"` — Title level 5 (left: accuracy chart)
49. `"知识点掌握情况"` — Title level 5 (middle: knowledge mastery)
50. `"高频错误知识点"` — Title level 5 (right: error chart)

##### ECharts — Accuracy months
51. `['1月', '2月', '3月', '4月', '5月', '6月']` — MOCK_ACCURACY_MONTHS

##### Knowledge Mastery (MOCK_KNOWLEDGE_MASTERY)
52. `"微积分基础"` — 85%
53. `"线性代数"` — 72%
54. `"数据结构"` — 68%
55. `"算法设计"` — 60%
56. `"概率统计"` — 78%

##### High-frequency Errors (MOCK_ERROR_FREQUENCY)
57. `"三角函数求导"` — 156 errors
58. `"矩阵乘法运算"` — 132 errors
59. `"链表操作"` — 118 errors
60. `"递归函数"` — 105 errors
61. `"微积分中值定理"` — 89 errors

#### Error State
62. `"加载失败"` — Alert message (type: error)
63. Dynamic: `{error}` — Alert description (from `err.message \|\| '加载仪表盘数据失败'`)
64. `"重试"` — Alert action link

#### Loading State
65. `"正在加载仪表盘数据..."` — Spin tip

### Interactive Elements

| # | Type | Identifier / Text | Event |
|---|------|-------------------|-------|
| 1 | Button | `"刷新数据"` (primary, icon: ReloadOutlined) | `onClick → fetchData()` refetches dashboard data |
| 2 | Alert action link | `"重试"` (error state) | `onClick → fetchData()` |

### Tables

| Property | Value |
|----------|-------|
| **Columns** (课程优化建议) | 排名(64px, centered), 课程名称, 通过率(100px, centered with Progress bar), 优化建议 |
| **Row key** | `"rank"` |
| **Pagination** | `false` (static mock data) |
| **Size** | `"middle"` |

### Conditional States

| State | Trigger | Rendering |
|-------|---------|-----------|
| **Loading** | `loading === true` | Full-page centered Spin with tip `"正在加载仪表盘数据..."` |
| **Error** | `error != null` | Header + Alert type="error" with message `"加载失败"`, description=error, action `"重试"` |
| **Normal** | `loading === false && !error` | Full dashboard with all 4 sections |
| **Fallback stats** | API returns null | Default mock values: 2847, 186, 2561, 124 |

---

## 5. ComplianceMonitor — `/admin/compliance`

**File:** `frontend/src/pages/admin/ComplianceMonitor.jsx`

### Main Component Display Texts

1. `"合规监控"` — PageHeader title
2. `"AI 内容审核、异常行为监控、偏见检测与政策文档管理"` — PageHeader subtitle

#### Tab Labels
3. `"AI 内容审核"` — tab key: 'ai-content'
4. `"异常行为报告"` — tab key: 'anomaly'
5. `"偏见检测报告"` — tab key: 'bias'
6. `"政策文档管理"` — tab key: 'policy'

### Interactive Elements (Main)

| # | Type | Identifier / Text | Event |
|---|------|-------------------|-------|
| 1 | Tabs | 4 tabs: AI 内容审核 / 异常行为报告 / 偏见检测报告 / 政策文档管理 | `onChange → setActiveTab(key)` |

---

### Sub-Component 1: `AIContentReviewTab`

#### Display Texts

##### Table Column Titles
1. `"内容摘要"` — column (250px, ellipsis)
2. `"置信度"` — column (100px)
3. `"来源"` — column (120px)
4. `"创建时间"` — column (170px)
5. `"状态"` — column (100px)
6. `"操作"` — column (240px, fixed right)

##### Status Tag Text Mapping
7. `"待审核"` — status='pending' (orange)
8. `"已通过"` — status='approved' (green)
9. `"已驳回"` — status='rejected' (red)
10. `"需修改"` — status='request_change' (blue)

##### Action Column Buttons
11. `"通过"` — Button primary ghost, icon: CheckCircleOutlined
12. `"驳回"` — Button danger ghost, icon: CloseCircleOutlined
13. `"要求修改"` — Button, icon: EditOutlined

##### Empty State
14. `"暂无待审核内容"` — EmptyState description

##### Table Pagination
15. Dynamic: `"共 {t} 条"` — showTotal format

##### Review Modal
16. `"审核操作"` — Modal title
17. `"操作："` — label text
18. Dynamic: `"通过"` / `"驳回"` / `"要求修改"` — Tag showing current action
19. `"审核意见："` — label text
20. `"请输入审核意见（选填）"` — TextArea placeholder (4 rows)
21. `"确认"` — Modal okText
22. `"取消"` — Modal cancelText

##### Toast Messages
23. `"已通过"` — message.success (action='approve')
24. `"已驳回"` — message.success (action='reject')
25. `"已要求修改"` — message.success (action='request_change')
26. `"操作成功"` — message.success (fallback)

##### Tooltip
27. Dynamic: `"{(val * 100).toFixed(1)}%"` — confidence progress tooltip

#### Interactive Elements

| # | Type | Identifier / Text | Event |
|---|------|-------------------|-------|
| 1 | Button | `"通过"` (primary ghost, icon: CheckCircleOutlined) | `onClick → openReview(id, 'approve')` opens review modal |
| 2 | Button | `"驳回"` (danger ghost, icon: CloseCircleOutlined) | `onClick → openReview(id, 'reject')` |
| 3 | Button | `"要求修改"` (icon: EditOutlined) | `onClick → openReview(id, 'request_change')` |
| 4 | Review Modal submit | `onOk: submitReview` | Submits review with action + comment |
| 5 | Review Modal cancel | `onCancel: close` | |
| 6 | TextArea | placeholder: `"请输入审核意见（选填）"`, 4 rows | `onChange` sets reviewComment |

#### Tables

| Property | Value |
|----------|-------|
| **Columns** | 内容摘要(250px), 置信度(100px with Progress), 来源(120px), 创建时间(170px), 状态(100px Tag), 操作(240px fixed) |
| **Row key** | `"id"` |
| **Row actions** | 通过 / 驳回 / 要求修改 |
| **Pagination** | showSizeChanger, showTotal: `"共 {t} 条"` |
| **Empty text** | `"暂无待审核内容"` (EmptyState) |
| **Scroll** | x: 880 |

#### Modals

| Property | Value |
|----------|-------|
| **Title** | `"审核操作"` |
| **Content** | Current action Tag + TextArea for review comment |
| **okText** | `"确认"` |
| **cancelText** | `"取消"` |

---

### Sub-Component 2: `AnomalyReportsTab`

#### Display Texts

##### Table Column Titles
1. `"风险等级"` — column (100px, sorterable)
2. `"事件类型"` — column (140px)
3. `"相关用户"` — column (120px)
4. `"描述"` — column (ellipsis)
5. `"发生时间"` — column (170px)
6. `"状态"` — column (100px)
7. `"操作"` — column (100px)

##### Status Tag Mapping
8. `"待处理"` — status='pending' (orange)
9. `"已处理"` — status='handled' (green)
10. `"未知"` — fallback text

##### Action Column
11. `"处理"` — Button primary small (shown when status === 'pending')
12. `"已处理"` — Text type="secondary" (shown when status !== 'pending')

##### Handle Modal
13. `"处理异常事件"` — Modal title
14. `"确认将此异常事件标记为已处理？"` — Modal content (p tag)
15. `"确认处理"` — Modal okText

##### Empty State
16. `"暂无异常报告"` — EmptyState description

##### Pagination
17. Dynamic: `"共 {t} 条"` — showTotal format

##### Toast
18. `"异常事件已处理"` — message.success

#### Interactive Elements

| # | Type | Identifier / Text | Event |
|---|------|-------------------|-------|
| 1 | Button | `"处理"` (primary, small) | `onClick → handleAction(id)` opens modal; only shown for 'pending' records |
| 2 | Handle Modal submit | `onOk: submitHandle` | Calls complianceApi.handleAnomaly |
| 3 | Handle Modal cancel | `onCancel: close` | |

#### Tables

| Property | Value |
|----------|-------|
| **Columns** | 风险等级(100px, Badge, sorterable), 事件类型(140px Tag), 相关用户(120px), 描述(ellipsis), 发生时间(170px), 状态(100px Tag), 操作(100px) |
| **Row key** | `"id"` |
| **Row actions** | `"处理"` button (pending only) / `"已处理"` text |
| **Pagination** | showSizeChanger, showTotal: `"共 {t} 条"` |
| **Empty text** | `"暂无异常报告"` (EmptyState) |
| **Scroll** | x: 800 |
| **Row class** | `.highlighted-risk-row` when `riskScore >= 80` (red background) |

#### CSS (injected `<style>`)
| Class | Purpose |
|-------|---------|
| `.highlighted-risk-row` | Background #fff2f0 for high-risk rows |
| `.highlighted-risk-row:hover td` | Background #ffd8d2 on hover |

#### Modals

| Property | Value |
|----------|-------|
| **Title** | `"处理异常事件"` |
| **Content** | `"确认将此异常事件标记为已处理？"` |
| **okText** | `"确认处理"` |

---

### Sub-Component 3: `BiasDetectionTab`

#### Display Texts

##### Table Column Titles
1. `"维度"` — column (100px)
2. `"分组项"` — column (120px)
3. `"均值差"` — column (100px)
4. `"p 值"` — column (100px, sorterable)
5. `"显著性"` — column (90px)
6. `"检测时间"` — column (170px)
7. `"操作"` — column (80px)

##### Dimension Tag Mapping
8. `"性别"` — v === 'gender' (pink)
9. `"地区"` — v === 'region' (geekblue)
10. `"专业"` — v === 'major' (purple)
11. Dynamic: `{v}` — fallback for other values

##### Significance Tags
12. `"显著"` — Tag color="red" (pValue < 0.05)
13. `"不显著"` — Tag color="default" (pValue >= 0.05)

##### Action Column
14. Tooltip: `"查看详情"` — on eye button

##### Detail Modal
15. `"偏见检测详情"` — Modal title
16. `"关闭"` — Modal footer button

##### Detail Modal — Descriptions Items Labels
17. `"维度"` — Descriptions.Item label
18. `"分组项"` — Descriptions.Item label
19. `"均值差"` — Descriptions.Item label
20. `"p 值"` — Descriptions.Item label
21. `"样本量"` — Descriptions.Item label
22. `"ANOVA F值"` — Descriptions.Item label
23. `"检测时间"` — Descriptions.Item label (span=2)
24. `"详细描述"` — Descriptions.Item label (span=2, conditional)

##### Empty State
25. `"暂无偏见检测报告"` — EmptyState description

##### Pagination
26. Dynamic: `"共 {t} 条"` — showTotal format

#### Interactive Elements

| # | Type | Identifier / Text | Event |
|---|------|-------------------|-------|
| 1 | Button (icon only) | type="link", icon: EyeOutlined | `onClick → showDetail(record.id)` fetches detail and opens modal |
| 2 | Detail Modal `"关闭"` | Button | `onClick → setDetailVisible(false)` |

#### Tables

| Property | Value |
|----------|-------|
| **Columns** | 维度(100px, colored Tag), 分组项(120px), 均值差(100px), p 值(100px, sorterable, with flag icon), 显著性(90px Tag), 检测时间(170px), 操作(80px) |
| **Row key** | `"id"` |
| **Row actions** | Eye icon button with tooltip `"查看详情"` |
| **Pagination** | showSizeChanger, showTotal: `"共 {t} 条"` |
| **Empty text** | `"暂无偏见检测报告"` (EmptyState) |
| **Scroll** | x: 700 |

#### Modals

| Property | Value |
|----------|-------|
| **Title** | `"偏见检测详情"` |
| **Width** | 640 |
| **Content** | Loading (`<Loading />`) while fetching, then Descriptions (bordered, 2 columns, small size) |
| **Buttons** | `"关闭"` |

---

### Sub-Component 4: `PolicyDocumentsTab`

#### Display Texts

##### Table Column Titles
1. `"文档名称"` — column (ellipsis)
2. `"版本"` — column (80px)
3. `"上传时间"` — column (170px)
4. `"状态"` — column (100px)
5. `"操作"` — column (100px)

##### Status Tag Mapping
6. `"生效中"` — status='active' (green)
7. `"已归档"` — status='archived' (default)
8. `"-"` — fallback

##### Action Column
9. `"下载"` — Button type="link", href=record.fileUrl, target="_blank"
10. `"-"` — fallback when no fileUrl

##### Header
11. `"上传政策文档"` — Button text (type="primary", icon: UploadOutlined)

##### Upload Modal
12. `"上传政策文档"` — Modal title
13. `"点击或拖拽文档到此区域"` — Upload.Dragger text
14. `"支持 PDF、Word、Markdown、纯文本格式"` — Upload.Dragger hint
15. Accepted file types: `".pdf,.doc,.docx,.md,.txt"`

##### Empty State
16. `"暂无政策文档"` — EmptyState description
17. `"上传文档"` — EmptyState actionText (triggers upload modal)

##### Pagination
18. Dynamic: `"共 {t} 条"` — showTotal format

##### Toast
19. `"上传成功"` — message.success

#### Interactive Elements

| # | Type | Identifier / Text | Event |
|---|------|-------------------|-------|
| 1 | Button | `"上传政策文档"` (primary, icon: UploadOutlined) | `onClick → setUploadVisible(true)` |
| 2 | Upload.Dragger | accept: .pdf,.doc,.docx,.md,.txt, single file | `beforeUpload → handleUpload(file)` returns false to prevent default |
| 3 | Table column `"下载"` | Button type="link" | href, target="_blank" (native link, not onClick) |
| 4 | EmptyState action button | `"上传文档"` (primary) | `onAction → setUploadVisible(true)` |

#### Tables

| Property | Value |
|----------|-------|
| **Columns** | 文档名称(ellipsis), 版本(80px), 上传时间(170px), 状态(100px Tag), 操作(100px) |
| **Row key** | `"id"` |
| **Row actions** | `"下载"` link button (conditional on fileUrl) or `"-"` |
| **Pagination** | showSizeChanger, showTotal: `"共 {t} 条"` |
| **Empty text** | `"暂无政策文档"` with action button `"上传文档"` |

#### Modals

| Property | Value |
|----------|-------|
| **Title** | `"上传政策文档"` |
| **Footer** | `null` (no default buttons) |
| **Content** | Upload.Dragger component |
| **Destroy on close** | true |

---

## 6. PromptTemplates — `/admin/prompts`

**File:** `frontend/src/pages/admin/PromptTemplates.jsx`

### Display Texts

#### PageHeader
1. `"提示词模板管理"` — PageHeader title
2. Dynamic: `"管理 AI 提示词模板 · 当前模型版本: {modelVersion \|\| '加载中...'}"` — PageHeader subtitle
3. `"新建模板"` — Button text (primary, icon: PlusOutlined) — PageHeader extra

#### Category Tabs
4. `"全部分类"` — tab key: 'all'
5. `"教案生成"` — CATEGORIES[0].label
6. `"试题生成"` — CATEGORIES[1].label
7. `"作业批改"` — CATEGORIES[2].label
8. `"智能问答"` — CATEGORIES[3].label
9. `"内容总结"` — CATEGORIES[4].label
10. `"其他"` — CATEGORIES[5].label

#### Table — Column Titles
11. `"模板名称"` — column (160px, with FileTextOutlined icon)
12. `"分类"` — column (100px)
13. `"版本"` — column (80px)
14. `"描述"` — column (ellipsis)
15. `"更新人"` — column (100px)
16. `"更新时间"` — column (170px)
17. `"操作"` — column (240px, fixed right)

#### Table — Cell Values
18. Dynamic: `cat.label \|\| v \|\| '-'` — category Tag
19. Dynamic: `"v{version}"` — version Tag (blue), fallback `"v1.0"`

#### Table — Action Column Tooltips & Buttons
20. `"编辑"` — Tooltip title on edit button
21. `"版本历史"` — Tooltip title on history button
22. `"评估"` — Button text (icon: ExperimentOutlined)
23. `"评估"` — Tooltip title on evaluate button

#### Table — Pagination
24. Dynamic: `"共 {total} 条"` — showTotal format

#### Table — Empty State
25. `"暂无模板数据"` — EmptyState description
26. `"新建模板"` — EmptyState actionText (triggers openCreate)

#### Editor Modal (Add/Edit Template)
27. `"新建模板"` — Modal title when creating
28. `"编辑模板"` — Modal title when editing
29. `"模板名称"` — Form.Item label
30. `"请输入模板名称"` — validation message
31. `"模板名称"` — Input placeholder
32. `"分类"` — Form.Item label
33. `"请选择分类"` — validation message
34. `"选择分类"` — Select placeholder
35. CATEGORIES labels: `"教案生成"` / `"试题生成"` / `"作业批改"` / `"智能问答"` / `"内容总结"` / `"其他"` — Select Options
36. `"描述"` — Form.Item label
37. `"简短描述模板的用途（选填）"` — Input placeholder
38. `"System Prompt"` — Form.Item label
39. `"请输入系统提示词"` — validation message
40. `"定义 AI 角色的行为规则和约束"` — Form.Item extra text
41. `"你是一个教育助手，你的职责是..."` — TextArea placeholder (6 rows)
42. `"User Prompt 模板"` — Form.Item label
43. `"请输入用户提示词模板"` — validation message
44. `"使用 {变量名} 作为占位符，如 {topic}、{grade}"` — Form.Item extra text
45. `"请为{topic}生成一份针对{grade}学生的教案..."` — TextArea placeholder (6 rows)

#### Version History Modal
46. `"版本历史"` — Modal title
47. `"关闭"` — Modal footer button

##### Version List Item
48. Dynamic: `"v{item.version}"` — version Tag (blue)
49. `"当前版本"` — Tag (green, shown only when item.current)
50. Dynamic: `{item.updatedBy \|\| '未知用户'}` — updater name
51. Dynamic: formatted date — description
52. Dynamic: `{item.changeLog}` — change description (optional)
53. `"确认回滚"` — Popconfirm title
54. Dynamic: `"回滚到版本 v{item.version}？系统将检查兼容性。"` — Popconfirm description
55. `"确认"` — Popconfirm okText
56. `"取消"` — Popconfirm cancelText
57. `"回滚到此版本"` — Tooltip title on rollback button
58. `"回滚"` — Button text (type="link", icon: RollbackOutlined)
59. `"暂无版本历史"` — EmptyState description

#### Rollback Compatibility Check Modal
60. `"版本回滚兼容性检查"` — Modal title
61. `"正在检查兼容性..."` — Spin tip
62. `"兼容性检查通过"` — Alert message (type: success)
63. `"存在不兼容变更"` — Alert message (type: error)
64. `"警告信息："` — section header
65. Dynamic: warnings list items
66. `"破坏性变更："` — section header (red, shown only if breakingChanges.length > 0)
67. `"确认回滚"` — Modal okText
68. `"即将回滚至版本"` — text before version tag
69. Dynamic: `"v{rollbackTarget?.version}"` — version Tag (blue)

#### Evaluation Result Modal
70. `"模板评估结果"` — Modal title
71. `"关闭"` — Modal footer button
72. `"正在评估模板..."` — Loading tip
73. `"评估失败"` — Alert message (type: error, conditional on evalResult.error)
74. Dynamic: `{evalResult.message}` — Alert description (fallback: `"评估失败"`)
75. `"评估完成"` — Alert message (type: success)
76. `"以下为模板在各维度的评分"` — Alert description

##### Evaluation Metrics (EVALUATION_METRICS_MAP)
77. `"相关性"` — metric name 'relevance'
78. `"流畅度"` — metric name 'fluency'
79. `"安全性"` — metric name 'safety'
80. `"准确性"` — metric name 'accuracy'
81. `"一致性"` — metric name 'consistency'
82. Dynamic: `metric.name \|\| "指标 {idx+1}"` — fallback metric name
83. Dynamic: `{score}` — metric score value (large text, color-coded)

##### Evaluation Summary
84. `"综合评语"` — Alert message (type: info)
85. Dynamic: `{evalResult.summary}` — Alert description

##### Fallback
86. `"暂无评估数据"` — Empty description

#### Toast Messages
87. `"模板更新成功"` — message.success
88. `"模板创建成功"` — message.success
89. Dynamic: `"已回滚至版本 {rollbackTarget.version}"` — message.success

### Interactive Elements

| # | Type | Identifier / Text | Event |
|---|------|-------------------|-------|
| 1 | Button (PageHeader extra) | `"新建模板"` (primary, icon: PlusOutlined) | `onClick → openCreate()` |
| 2 | Tabs | 全部分类 / 教案生成 / 试题生成 / 作业批改 / 智能问答 / 内容总结 / 其他 | `onChange → setActiveCategory(key === 'all' ? null : key)` |
| 3 | Table column template name | clickable `<a>` | `onClick → openEdit(record)` |
| 4 | Table action button | icon: EditOutlined, tooltip: `"编辑"` | `onClick → openEdit(record)` |
| 5 | Table action button | icon: HistoryOutlined, tooltip: `"版本历史"` | `onClick → showVersions(record.id)` |
| 6 | Table action button | `"评估"`, icon: ExperimentOutlined, tooltip: `"评估"` | `onClick → handleEvaluate(record.id)` |
| 7 | Editor Modal OK | `onOk: handleEditorOk` | Validates form → create or update template |
| 8 | Editor Modal Cancel | `onCancel: close` | |
| 9 | Editor Form Input | `"模板名称"`, placeholder: `"模板名称"` | form field |
| 10 | Editor Form Select | `"分类"`, placeholder: `"选择分类"`, 6 options | form field |
| 11 | Editor Form Input (description) | placeholder: `"简短描述模板的用途（选填）"` | form field |
| 12 | Editor Form TextArea | `"System Prompt"`, rows=6, placeholder: `"你是一个教育助手，你的职责是..."` | form field |
| 13 | Editor Form TextArea | `"User Prompt 模板"`, rows=6, placeholder: `"请为{topic}生成一份针对{grade}学生的教案..."` | form field |
| 14 | Version History Modal `"关闭"` | Button | `onClick → setVersionsVisible(false)` |
| 15 | Version list `"回滚"` | Button type="link", icon: RollbackOutlined, wrapped in Popconfirm | `onClick → openRollback(item)` |
| 16 | Popconfirm | title: `"确认回滚"`, description: `"回滚到版本 v{item.version}？系统将检查兼容性。"` | `onConfirm → openRollback(item)` |
| 17 | Rollback Modal OK | `onOk: confirmRollback`, okText: `"确认回滚"` | Calls promptApi.rollbackTemplate |
| 18 | Rollback Modal Cancel | `onCancel: close` | |
| 19 | Evaluation Modal `"关闭"` | Button | `onClick → clears eval state and closes` |
| 20 | EmptyState action button | `"新建模板"` (primary) | `onAction → openCreate()` |

### Tables

| Property | Value |
|----------|-------|
| **Columns** | 模板名称(160px, clickable link), 分类(100px Tag), 版本(80px, blue Tag "v{ver}"), 描述(ellipsis), 更新人(100px), 更新时间(170px), 操作(240px fixed) |
| **Row key** | `"id"` |
| **Row actions** | 编辑 (EditOutlined), 版本历史 (HistoryOutlined), 评估 (ExperimentOutlined + "评估" text) |
| **Pagination** | current=pagination.page, pageSize=pagination.size, total=pagination.totalElements, showSizeChanger, showTotal: `"共 {total} 条"` |
| **Empty text** | `"暂无模板数据"` with action `"新建模板"` (EmptyState) |
| **Scroll** | x: 850 |

### Modals

#### Editor Modal
| Property | Value |
|----------|-------|
| **Title** | `"新建模板"` / `"编辑模板"` |
| **Width** | 800 |
| **Form fields** | 模板名称 (Input), 分类 (Select, 6 options), 描述 (Input, optional), System Prompt (TextArea 6 rows), User Prompt 模板 (TextArea 6 rows) |
| **Buttons** | OK (onOk: handleEditorOk), Cancel (onCancel: close) |
| **Destroy on close** | true |

#### Version History Modal
| Property | Value |
|----------|-------|
| **Title** | `"版本历史"` |
| **Width** | 640 |
| **Content** | Loading / List (version Tag, current badge, updater, date, changelog, rollback action per item) / EmptyState |
| **Buttons** | `"关闭"` |

#### Rollback Compatibility Check Modal
| Property | Value |
|----------|-------|
| **Title** | `"版本回滚兼容性检查"` |
| **Content** | Spin checking → Alert (compatible/incompatible) + warnings + breaking changes + target version |
| **okText** | `"确认回滚"` |
| **okButtonProps** | `disabled` when `compatible === false` |

#### Evaluation Result Modal
| Property | Value |
|----------|-------|
| **Title** | `"模板评估结果"` |
| **Width** | 560 |
| **Content** | Loading / Error Alert / Success Alert + metric cards (2-col grid with score + Progress) + summary Alert / Empty |
| **Buttons** | `"关闭"` |

### Conditional States

| State | Trigger | Rendering |
|-------|---------|-----------|
| **All categories** | `activeCategory === null` | All templates shown |
| **Category filter** | `activeCategory != null` | Templates filtered by category param |
| **Editor: create** | `editingTemplate == null` | Title: "新建模板", all fields empty |
| **Editor: edit** | `editingTemplate != null` | Title: "编辑模板", fields pre-filled from API |
| **Versions loading** | `versionsLoading` | `<Loading />` component |
| **Versions empty** | `versions.length === 0` | `"暂无版本历史"` EmptyState |
| **Rollback checking** | `rollbackChecking` | Spin with tip |
| **Rollback compatible** | `rollbackCheckResult.compatible === true` | Success alert |
| **Rollback incompatible** | `rollbackCheckResult.compatible === false` | Error alert + OK button disabled |
| **Eval loading** | `evalLoading` | `<Loading tip="正在评估模板..." />` |
| **Eval error** | `evalResult?.error` | Error Alert |
| **Eval complete** | `evalResult && !evalResult.error` | Success Alert + metric cards + optional summary |
| **Eval empty** | no evalResult yet | `"暂无评估数据"` Empty |

---

## 7. LoginPage — `/login`

**File:** `frontend/src/pages/auth/LoginPage.jsx`

### Display Texts

1. `"SmartEdu"` — <h1> brand title
2. `"智能教育平台 - 登录"` — subtitle <p>
3. `"请输入用户名"` — Form validation message (username required)
4. `"用户名"` — Input placeholder
5. `"请输入密码"` — Form validation message (password required)
6. `"密码"` — Input.Password placeholder
7. `"登录"` — Button text (primary, htmlType="submit", block, height 44)
8. `"还没有账号？"` — text before register link
9. `"立即注册"` — Link to="/register"

#### Toast
10. `"登录成功！"` — message.success (on successful login)

### Interactive Elements

| # | Type | Identifier / Text | Event |
|---|------|-------------------|-------|
| 1 | Form | layout="vertical", size="large" | `onFinish: handleLogin` |
| 2 | Input | placeholder: `"用户名"`, prefix: UserOutlined | form field: username |
| 3 | Input.Password | placeholder: `"密码"`, prefix: LockOutlined | form field: password |
| 4 | Button | `"登录"` (primary, htmlType="submit", block) | `loading={loading}` during API call |
| 5 | Link | `"立即注册"` | to="/register" (react-router Link) |

### Conditional States

| State | Trigger | Rendering |
|-------|---------|-----------|
| **Loading** | `loading === true` | Button shows spinner, disabled |
| **Post-login redirect** | role-based | TEACHER → `/teacher`, STUDENT → `/student`, ADMIN → `/admin`, fallback → `from` |

---

## 8. RegisterPage — `/register`

**File:** `frontend/src/pages/auth/RegisterPage.jsx`

### Display Texts

1. `"SmartEdu"` — <h1> brand title
2. `"创建新账号"` — subtitle <p>
3. `"用户名"` — Form.Item label
4. `"请输入用户名"` — validation message (required)
5. `"用户名至少3个字符"` — validation message (min)
6. `"用户名"` — Input placeholder (prefix: UserOutlined)
7. `"姓名"` — Form.Item label
8. `"请输入姓名"` — validation message (required)
9. `"真实姓名"` — Input placeholder
10. `"角色"` — Form.Item label
11. `"请选择角色"` — validation message (required)
12. `"选择角色"` — Select placeholder
13. `"教师"` — Select.Option value=TEACHER
14. `"学生"` — Select.Option value=STUDENT
15. `"邮箱"` — Form.Item label
16. `"请输入邮箱"` — validation message (required)
17. `"请输入有效的邮箱地址"` — validation message (type: email)
18. `"邮箱"` — Input placeholder (prefix: MailOutlined)
19. `"密码"` — Form.Item label
20. `"请输入密码"` — validation message (required)
21. `"密码至少8个字符"` — validation message (min)
22. `"密码必须包含字母和数字"` — validation message (pattern)
23. `"密码"` — Input.Password placeholder (prefix: LockOutlined)
24. `"确认密码"` — Form.Item label
25. `"请确认密码"` — validation message (required)
26. `"两次输入的密码不一致"` — validation message (validator)
27. `"确认密码"` — Input.Password placeholder (prefix: LockOutlined)
28. `"注册"` — Button text (primary, htmlType="submit", block, height 44)
29. `"已有账号？"` — text before login link
30. `"立即登录"` — Link to="/login"

#### Toast
31. `"注册成功！请登录"` — message.success

### Interactive Elements

| # | Type | Identifier / Text | Event |
|---|------|-------------------|-------|
| 1 | Form | layout="vertical", size="large" | `onFinish: handleRegister` |
| 2 | Input | placeholder: `"用户名"`, prefix: UserOutlined | form field: username |
| 3 | Input | placeholder: `"真实姓名"` | form field: name |
| 4 | Select | placeholder: `"选择角色"`, options: 教师/学生 | form field: role |
| 5 | Input | placeholder: `"邮箱"`, prefix: MailOutlined | form field: email |
| 6 | Input.Password | placeholder: `"密码"`, prefix: LockOutlined | form field: password |
| 7 | Input.Password | placeholder: `"确认密码"`, prefix: LockOutlined | form field: confirmPassword |
| 8 | Button | `"注册"` (primary, htmlType="submit", block) | `loading={loading}` during API call |
| 9 | Link | `"立即登录"` | to="/login" (react-router Link) |

### Conditional States

| State | Trigger | Rendering |
|-------|---------|-----------|
| **Loading** | `loading === true` | Button shows spinner, disabled |
| **Success** | API returns | `message.success('注册成功！请登录')` → navigate('/login') |

---

## Cross-Reference: Constants & Shared Values

**Source:** `frontend/src/utils/constants.js`

| Constant | Value |
|----------|-------|
| `ROLES.ADMIN` | `'ADMIN'` |
| `ROLES.TEACHER` | `'TEACHER'` |
| `ROLES.STUDENT` | `'STUDENT'` |
| `ROLE_LABELS.ADMIN` | `'管理员'` |
| `ROLE_LABELS.TEACHER` | `'教师'` |
| `ROLE_LABELS.STUDENT` | `'学生'` |

## Cross-Reference: Common Components

### EmptyState (`/src/components/common/EmptyState.jsx`)
| Prop | Default | Used in |
|------|---------|---------|
| `description` | `'暂无数据'` | ComplianceMonitor (all 4 tabs), PromptTemplates |
| `actionText` | optional | PolicyDocumentsTab: `"上传文档"`, PromptTemplates: `"新建模板"` |
| `onAction` | optional | Opens upload modal / create modal |
| `image` | `Empty.PRESENTED_IMAGE_SIMPLE` | |

### Loading (`/src/components/common/Loading.jsx`)
| Prop | Default | Used in |
|------|---------|---------|
| `tip` | `'加载中...'` | BiasDetectionTab detail, PromptTemplates versions/evaluation |
| `fullScreen` | `false` | Not used in admin pages |

### PageHeader (`/src/components/common/PageHeader.jsx`)
| Prop | Used in |
|------|---------|
| `title` | ComplianceMonitor: `"合规监控"`, PromptTemplates: `"提示词模板管理"` |
| `subtitle` | ComplianceMonitor: `"AI 内容审核..."`, PromptTemplates: `"管理 AI 提示词模板 · 当前模型版本: ..."` |
| `extra` | PromptTemplates: `"新建模板"` button |

---

## Summary Statistics

| File | Display Texts | Interactive Elements | Tables | Modals |
|------|--------------|---------------------|--------|--------|
| AdminLayout | 13 | 9 | 0 | 0 |
| AdminLayout.css | 0 (28 CSS classes) | 0 | 0 | 0 |
| UserManagement | 111 | 30 | 1 (6 cols + selection) | 2 |
| ResourceManagement | 66 | 12 | 1 (8 cols) | 1 |
| SystemDashboard | 65 | 2 | 1 (4 cols) | 0 |
| ComplianceMonitor | 83 | 12 | 4 (one per tab) | 4 |
| PromptTemplates | 86 | 20 | 1 (7 cols) | 4 |
| LoginPage | 10 | 5 | 0 | 0 |
| RegisterPage | 31 | 9 | 0 | 0 |
| **TOTAL** | **465** | **99** | **8** | **11** |
