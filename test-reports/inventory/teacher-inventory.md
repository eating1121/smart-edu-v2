# Teacher Pages — Exhaustive Text & Interaction Inventory

---

## 1. Dashboard — `/teacher`

### Display Texts

1. "教学控制台" — PageHeader title
2. "欢迎回来，查看教学概况" — PageHeader subtitle
3. "活跃学生" — StatCard title (index 0)
4. "较上周" — StatCard trendValue (index 0)
5. "平均成绩" — StatCard title (index 1)
6. "分" — StatCard suffix (index 1)
7. "较上月" — StatCard trendValue (index 1)
8. "待批改" — StatCard title (index 2)
9. "待处理" — StatCard trendValue (index 2)
10. "课程数量" — StatCard title (index 3)
11. "加载仪表盘..." — Loading tip
12. "重试" — EmptyState actionText (error state)
13. "最近课程" — Card title
14. "查看全部" — Card extra link text
15. "暂无课程数据" — EmptyState description (courses empty)
16. "知识点掌握度" — Card title
17. "暂无知识点数据" — EmptyState description (knowledge mastery empty)
18. "掌握度" — GroupedBarChart series name (index 0)
19. "待强化" — GroupedBarChart series name (index 1)
20. "最新通知" — Card title
21. "暂无通知" — EmptyState description (announcements+todos empty)
22. "置顶" — Tag text (pinned announcements)
23. "待办事项" — Card title
24. "暂无待办事项" — EmptyState description (todos empty)
25. "高" — Tag text (priority HIGH)
26. "中" — Tag text (priority MEDIUM)
27. "低" — Tag text (priority LOW)

#### Table: 最近课程 (courseColumns)

| Column Header | dataIndex |
|---|---|
| "课程名称" | name |
| "学生数" | studentCount |
| "进度" | progress |
| "状态" | status |
| "更新时间" | updatedAt |

- Status cell tag values: "进行中" (ACTIVE), "待开始" (PENDING), "已结束" (otherwise)
- Progress bar label: `{val}%`
- Course name link navigates to `/teacher/courses/${record.id}`

### Interactive Elements

1. **Link**: 课程名称 → `navigate('/teacher/courses/${record.id}')` (onClick)
2. **Link**: "查看全部" → `navigate('/teacher/courses')` (onClick)
3. **Button** (via EmptyState): "重试" → `fetchDashboard` (onAction, error state)
4. **Icons only (non-interactive display)**: TeamOutlined, FileTextOutlined, CheckCircleOutlined, BookOutlined, BellOutlined, UnorderedListOutlined, CheckCircleOutlined

### Charts

- **GroupedBarChart** (知识点掌握度): xAxisData = knowledgeMastery names, series = masterySeries (掌握度/待强化), height = 240

### Conditional States

- **Loading**: `<Loading tip="加载仪表盘..." />` — shown when `loading === true`
- **Error**: `<EmptyState description={error} actionText="重试" onAction={fetchDashboard} />` — shown when `error` is truthy
- **Empty courses**: `<EmptyState description="暂无课程数据" />` — shown when `courses.length === 0`
- **Empty knowledge mastery**: `<EmptyState description="暂无知识点数据" />` — shown when `knowledgeMastery.length === 0`
- **Empty announcements AND todos**: `<EmptyState description="暂无通知" />` — shown when `announcements.length === 0 && todos.length === 0`
- **Empty todos**: `<EmptyState description="暂无待办事项" />` — shown when `todos.length === 0`

---

## 2. TeacherCourses — `/teacher/courses`

### Display Texts

1. "课程管理" — PageHeader title
2. "管理您所教授的课程" — PageHeader subtitle
3. "刷新" — Button text
4. "创建课程" — Button text
5. "暂无课程，点击上方按钮创建" — EmptyState description
6. "创建课程" — EmptyState actionText
7. "共 %d 门课程" — Table pagination showTotal
8. "编辑" — Action button text
9. "确定删除该课程？" — Popconfirm title
10. "删除后相关数据将不可恢复" — Popconfirm description
11. "删除" — Delete button text
12. "课程创建成功" — message.success (handleCreate)
13. "创建课程失败" — message.error fallback (handleCreate)
14. "获取课程列表失败" — message.error fallback (fetchCourses)
15. "删除成功" — message.success (handleDelete)
16. "删除失败" — message.error fallback (handleDelete)
17. "请输入课程名称" — Form validation message (name)
18. "请选择科目" — Form validation message (subject)

#### Modal: 创建课程

| Field | Type | Placeholder | Rules |
|---|---|---|---|
| "课程名称" | Input | "例如：高等数学（上）" | required, maxLength=100 |
| "科目" | Select | "选择科目" | required |
| "课程描述" | TextArea | "简要描述课程内容..." | rows=4, maxLength=500, showCount |

#### Table Columns

| Header | dataIndex | Width |
|---|---|---|
| "课程名称" | name | auto |
| "科目" | subject | 100 |
| "学生数" | studentCount | 80 |
| "状态" | status | 90 |
| "创建时间" | createdAt | 160 |
| "操作" | action (key) | 120 |

- Subject labels from COURSE_SUBJECTS: 数学, 语文, 英语, 物理, 化学, 生物, 历史, 地理, 政治, 音乐, 美术, 体育, 其他
- Status values via STATUS_MAP: 进行中 (ACTIVE, green), 待开始 (PENDING, orange), 已结束 (FINISHED, default)
- "未知" — fallback status label

### Interactive Elements

1. **Button**: "刷新" + ReloadOutlined → `fetchCourses` (onClick)
2. **Button**: "创建课程" + PlusOutlined (type=primary) → `setCreateModalOpen(true)` (onClick)
3. **Button(link)**: 课程名称 + BookOutlined → `navigate('/teacher/courses/${record.id}')` (onClick, per row)
4. **Button**: "编辑" + EditOutlined (type=text) → `navigate('/teacher/courses/${record.id}/edit')` (onClick, per row)
5. **Popconfirm + Button**: "删除" + DeleteOutlined (type=text, danger) → `handleDelete(record.id)` (onConfirm, per row) — title="确定删除该课程？", description="删除后相关数据将不可恢复"
6. **EmptyState Button**: "创建课程" → `setCreateModalOpen(true)` (onAction)
7. **Modal**: title="创建课程", open=createModalOpen, onCancel closes + form.resetFields, onOk=form.submit, confirmLoading=createLoading, destroyOnClose
8. **Form Input**: name="name", label="课程名称", placeholder="例如：高等数学（上）", maxLength=100
9. **Form Select**: name="subject", label="科目", placeholder="选择科目", options=COURSE_SUBJECTS (13 subjects)
10. **Form TextArea**: name="description", label="课程描述", placeholder="简要描述课程内容...", rows=4, maxLength=500, showCount
11. **Table Pagination**: showSizeChanger, showTotal="共 %d 门课程", onChange=(page, size) setPagination

### Conditional States

- **Loading**: Table prop `loading={loading}`
- **Empty + no loading**: `<EmptyState description="暂无课程，点击上方按钮创建" actionText="创建课程" onAction={...} />`
- **Modal open/close**: `createModalOpen` state
- **Create loading**: `createLoading` — Button loading state + Modal confirmLoading

---

## 3. KnowledgeBase — `/teacher/knowledge-base`

### Display Texts

1. "知识库管理" — PageHeader title
2. "上传课程资料，构建智能知识库" — PageHeader subtitle
3. "选择课程" — Select placeholder
4. "构建知识库" — Button text
5. "知识库状态：" — Status Alert text
6. "文档数：%d" — Status Alert secondary text
7. "分块数：%d" — Status Alert secondary text
8. "点击或拖拽文件到此区域上传" — Upload dragger text
9. "支持 PDF、Word、TXT、Markdown、PPT 格式" — Upload dragger hint
10. "（请先选择课程）" — Upload dragger hint suffix (conditional)
11. "文档列表" — Card title
12. "请先选择课程" — EmptyState description (no course selected)
13. "暂无文档，请上传" — EmptyState description (documents empty)
14. "上传文档" — EmptyState actionText
15. "共 %d 个文档" — Table pagination showTotal
16. "确定删除该文档？" — Popconfirm title (per row)
17. "删除后不可恢复" — Popconfirm description (per row)
18. "请先选择课程" — message.warning (handleUpload, handleBuild)
19. "%s 上传成功" — message.success (handleUpload, dynamic filename)
20. "%s 上传失败" — message.error (handleUpload, dynamic filename)
21. "删除成功" — message.success (handleDelete)
22. "删除失败" — message.error fallback (handleDelete)
23. "知识库构建任务已提交" — message.success (handleBuild)
24. "知识库构建完成" — message.success (polling READY)
25. "构建失败" — message.error fallback (handleBuild)
26. "获取文档列表失败" — message.error fallback (fetchDocuments)

#### Status Map Values (KB_STATUS_MAP)

| Key | Tag Color | Text |
|---|---|---|
| NOT_BUILT | default | "未构建" |
| BUILDING | processing | "构建中" |
| READY | success | "已就绪" |
| FAILED | error | "构建失败" |

#### Document Process Status Map

| Key | Color | Text |
|---|---|---|
| PENDING | default | "待处理" |
| PROCESSING | processing | "处理中" |
| COMPLETED | success | "已完成" |
| FAILED | error | "失败" |

#### Table Columns

| Header | dataIndex | Width |
|---|---|---|
| "文件名" | fileName | auto |
| "类型" | fileType | 100 |
| "大小" | fileSize | 100 |
| "上传时间" | createdAt | 160 |
| "状态" | processStatus | 100 |
| "操作" | action (key) | 80 |

- File size display: `{n} KB` or `{n} MB`
- Type cell tag shows value in uppercase or "未知"
- Status cell tag via processStatus map

### Interactive Elements

1. **Select** (PageHeader extra): placeholder="选择课程", style width=220, value=selectedCourse, onChange=handleCourseChange — options from courses (c.name per Option)
2. **Button**: "构建知识库" + DatabaseOutlined (type=primary), loading=building, disabled when BUILDING or building → `handleBuild` (onClick)
3. **Upload Dragger**: name="file", multiple, accept=".pdf,.doc,.docx,.txt,.md,.ppt,.pptx", beforeUpload=handleUpload, showUploadList=false, disabled when no selectedCourse
4. **Popconfirm + Button** (per row): title="确定删除该文档？", description="删除后不可恢复", onConfirm=handleDelete(record.id) — Button type=text, danger, DeleteOutlined icon
5. **EmptyState Button**: "上传文档" → triggers click on `.ant-upload-drag` element
6. **Table Pagination**: showSizeChanger, showTotal="共 %d 个文档", onChange=(page, size) setPagination

### Conditional States

- **Loading**: Table prop `loading={loading}`
- **No course selected (documents)**: `<EmptyState description="请先选择课程" />`
- **Empty documents + not loading**: `<EmptyState description="暂无文档，请上传" actionText="上传文档" onAction={...} />`
- **Status Alert**: shown when `selectedCourse && kbStatus` — type varies (success/error/info), with optional documentCount, chunkCount, and Progress circle when BUILDING
- **Upload disabled**: when `!selectedCourse` — dragger disabled + hint text appended
- **Build button disabled**: when `kbStatus?.status === 'BUILDING' || building`

---

## 4. SyllabusGeneration — `/teacher/syllabus`

### Display Texts

1. "智能大纲生成" — PageHeader title
2. "AI 辅助生成课程教学大纲" — PageHeader subtitle
3. "生成配置" — Card title
4. "选择课程" — Form label
5. "请选择课程" — Form validation message
6. "请选择课程" — Select placeholder
7. "教学要求" — Form label
8. "请输入教学要求" — Form validation message
9. "描述课程目标、重点难点、参考教材等要求" — Form extra
10. "请描述课程的教学要求，例如：
   1. 课程目标与定位
   2. 重点难点内容
   3. 参考教材
   4. 特殊要求" — TextArea placeholder (newlines as `&#10;`)
11. "总课时" — Form label
12. "请输入总课时" — Form validation message
13. "请输入总课时数" — InputNumber placeholder
14. "开始生成大纲" — Button text (default state)
15. "生成中..." — Button text (loading state)
16. "生成进度" — Card title (conditional)
17. "正在生成大纲..." — Progress text fallback
18. "大纲生成完成" — Result title (completed)
19. "已成功生成教学大纲" — Result subTitle (completed)
20. "预览大纲" — Result extra Button text (completed)
21. "生成失败" — Result title (failed)
22. "请稍后重试" — Result subTitle (failed, fallback = taskMessage)
23. "重新生成" — Result extra Button text (failed)
24. "使用提示" — Card title
25. "选择课程" — Steps title (step 0)
26. "选择需要生成大纲的课程" — Steps description (step 0)
27. "填写要求" — Steps title (step 1)
28. "详细描述教学目标、重点和参考教材" — Steps description (step 1)
29. "设置课时" — Steps title (step 2)
30. "输入课程总课时数" — Steps description (step 2)
31. "生成大纲" — Steps title (step 3)
32. "AI 将根据输入自动生成完整的教学大纲" — Steps description (step 3)
33. "预览与导出" — Steps title (step 4)
34. "生成完成后可预览并导出大纲内容" — Steps description (step 4)
35. "大纲预览" — Modal title
36. "关闭" — Modal footer Button
37. "导出" — Modal footer Button (conditional, when generatedId exists)
38. "大纲内容已就绪，请复制使用" — message.success (export onClick)
39. "暂无大纲内容" — EmptyState description (renderSyllabusContent)
40. "大纲生成任务已提交，正在处理..." — message.info (handleGenerate)
41. "提交失败" — message.error fallback (handleGenerate)
42. "大纲生成失败" — message.error (useTaskPolling onError)
43. "获取课程列表失败" — message.error fallback (fetchCourses)

### Interactive Elements

1. **Select**: name="courseId", label="选择课程", placeholder="请选择课程", loading=loadingCourses, showSearch, filterOption with toLowerCase — options from courses
2. **TextArea**: name="requirements", label="教学要求", rows=6, placeholder="请描述...", maxLength=2000, showCount
3. **InputNumber**: name="totalHours", label="总课时", min=4, max=200, style width=100%, placeholder="请输入总课时数"
4. **Button**: "开始生成大纲" / "生成中..." + RobotOutlined (type=primary, size=large, block), loading=isProcessing, disabled=isProcessing → `handleGenerate` (onClick)
5. **Button**: "预览大纲" + EyeOutlined (type=primary) → `setPreviewVisible(true)` (onClick, completed state)
6. **Button**: "重新生成" + ReloadOutlined → `handleGenerate` (onClick, failed state)
7. **Modal**: title="大纲预览", open=previewVisible, onCancel=setPreviewVisible(false), width=800
8. **Modal Button**: "关闭" → `setPreviewVisible(false)` (onClick)
9. **Modal Button**: "导出" + FileTextOutlined (type=primary, conditional on generatedId) → message.success (onClick)

### Conditional States

- **Loading courses**: Select prop `loading={loadingCourses}`
- **Processing**: `isProcessing` — Button loading/disabled, Progress circle shown
- **Completed**: `isCompleted` — Result success with "预览大纲" button
- **Failed**: `isFailed` — Result error with "重新生成" button
- **Task ID exists**: Card "生成进度" shown, else hidden
- **Preview Modal open**: controlled by `previewVisible`
- **Empty syllabus content**: `<EmptyState description="暂无大纲内容" />`
- **Export button**: only shown when `generatedId` is truthy

### Initial Values

- totalHours: 32 (Form initialValues)

---

## 5. ExamGeneration — `/teacher/exam-generation`

### Display Texts

1. "智能组卷" — PageHeader title
2. "AI 辅助生成考试试卷" — PageHeader subtitle
3. "参数校验不通过" — Alert message (validation errors)
4. "组卷配置" — Card title
5. "选择课程" — Form label
6. "请选择课程" — Select placeholder
7. "请选择课程" — Form validation message
8. "试卷名称" — Form label
9. "请输入试卷名称" — Form validation message
10. "例如：期中考试" — Input placeholder
11. "总分" — Form label
12. "请输入总分" — Form validation message
13. "时长(分钟)" — Form label
14. "请输入时长" — Form validation message
15. "题型配置" — Divider text
16. "题型" — Select placeholder (question type row)
17. "数量" — InputNumber placeholder/validation message
18. "分值" — InputNumber placeholder/validation message
19. "题数" — InputNumber placeholder (count)
20. "每题分" — InputNumber placeholder (score)
21. "小计：%d分" — Row text display (computed)
22. "添加题型" — Dashed button
23. "难度分布" — Divider text
24. "难度" — Select placeholder (difficulty row)
25. "比例" — InputNumber placeholder/validation message
26. "百分比" — InputNumber placeholder (percent)
27. "添加难度级别" — Dashed button
28. "特殊要求（可选）" — Form label
29. "例如：侧重应用题、减少选择题数量、包含计算题..." — TextArea placeholder
30. "开始生成试卷" — Button text (default)
31. "生成中..." — Button text (loading)
32. "生成进度" — Card title (conditional)
33. "正在生成试卷..." — Progress text fallback
34. "试卷生成完成" — Result title (completed)
35. "预览试卷" — Result extra Button text (completed)
36. "生成失败" — Result title (failed)
37. "请稍后重试" — Result subTitle (failed)
38. "重新生成" — Result extra Button text (failed)
39. "组卷说明" — Card title
40. "题型配置" — Collapse Panel header (key=1)
41. "可配置多种题型，每种题型可设定题数和每题分值。系统会自动计算题型小计。" — Panel content (key=1)
42. "难度分布" — Collapse Panel header (key=2)
43. "设置简单、中等、困难题目的比例，所有难度比例之和必须为 100%。" — Panel content (key=2)
44. "校验规则" — Collapse Panel header (key=3)
45. "• 题型总分必须等于设定总分<br />• 难度比例之和必须为 100%<br />• 考试时长应在 5-360 分钟之间" — Panel content (key=3)
46. "生成后操作" — Collapse Panel header (key=4)
47. "试卷生成完成后可预览内容，确认后可在考试管理中发布。" — Panel content (key=4)
48. "试卷预览" — Modal title
49. "关闭" — Modal footer Button
50. "确认发布" — Modal footer Button (conditional on generatedExamId)
51. "考试已发布" — message.success (publish onClick)
52. "发布失败，请重试" — message.error (publish catch)
53. "请至少添加一种题型" — validation error
54. "题型总分 (%d分) 与设定总分 (%d分) 不一致" — validation error
55. "难度比例之和为 %d%，必须等于 100%" — validation error
56. "请设置考试时长" — validation error
57. "参数校验未通过，请检查表单" — message.warning (validation failed)
58. "试卷生成任务已提交，正在处理..." — message.info (handleGenerate)
59. "提交失败" — message.error fallback (handleGenerate)
60. "试卷生成失败" — message.error (useTaskPolling onError)
61. "获取课程列表失败" — message.error fallback (fetchCourses)

#### Question Type Options

| Value | Label |
|---|---|
| CHOICE | "选择题" |
| JUDGE | "判断题" |
| FILL_BLANK | "填空题" |
| ESSAY | "解答题" |

#### Difficulty Options

| Value | Label | Color |
|---|---|---|
| EASY | "简单" | green |
| MEDIUM | "中等" | orange |
| HARD | "困难" | red |

### Interactive Elements

1. **Select**: name="courseId", label="选择课程", placeholder="请选择课程", loading=loadingCourses, showSearch, filterOption — options from courses
2. **Input**: name="examName", label="试卷名称", placeholder="例如：期中考试", maxLength=100
3. **InputNumber**: name="totalScore", label="总分", min=10, max=200, style width=100%
4. **InputNumber**: name="duration", label="时长(分钟)", min=5, max=360, style width=100%
5. **Form.List (questionTypes) — per row**:
   - Select: name={type}, placeholder="题型", options=QUESTION_TYPE_OPTIONS
   - InputNumber: name={count}, min=1, max=100, placeholder="题数"
   - InputNumber: name={score}, min=1, max=50, placeholder="每题分"
   - Delete Button: type=text, danger, DeleteOutlined → `remove(name)` (hidden when only 1 row)
6. **Button** (add question type): "添加题型", type=dashed, PlusOutlined, block → `add({ type: undefined, count: 1, score: 1 })`
7. **Form.List (difficultyDistribution) — per row**:
   - Select: name={level}, placeholder="难度", options=DIFFICULTY_OPTIONS
   - InputNumber: name={percent}, min=0, max=100, placeholder="百分比", formatter=`${val}%`, parser=strip %
   - Progress bar: percent from form value, small, showInfo=false
   - Delete Button: type=text, danger, DeleteOutlined → `remove(name)` (hidden when only 1 row)
8. **Button** (add difficulty level): "添加难度级别", type=dashed, PlusOutlined, block → `add({ level: undefined, percent: 0 })`
9. **TextArea**: name="specialRequirements", label="特殊要求（可选）", rows=3, placeholder="例如：侧重应用题、减少选择题数量、包含计算题..."
10. **Button**: "开始生成试卷" / "生成中..." + RobotOutlined (type=primary, size=large, block), loading=isProcessing, disabled=isProcessing → `handleGenerate` (onClick)
11. **Alert** (validation): type=warning, showIcon, icon=WarningOutlined, message="参数校验不通过", closable — shown when validationErrors.length > 0
12. **Button** (completed Result): "预览试卷" + EyeOutlined (type=primary) → `setPreviewVisible(true)`
13. **Button** (failed Result): "重新生成" + ReloadOutlined → `handleGenerate`
14. **Modal**: title="试卷预览", open=previewVisible, onCancel=setPreviewVisible(false), width=800
15. **Modal Button**: "关闭" → `setPreviewVisible(false)`
16. **Modal Button**: "确认发布" + FileTextOutlined (type=primary, conditional on generatedExamId), loading=publishing → async publish (examApi.publishExam)
17. **Collapse Panels** (组卷说明 card): 4 panels (题型配置, 难度分布, 校验规则, 生成后操作), ghost, defaultActiveKey=['1']

### Initial Values

- totalScore: 100
- duration: 120
- questionTypes: CHOICE×10×3, JUDGE×5×2, FILL_BLANK×5×4, ESSAY×3×10
- difficultyDistribution: EASY 30%, MEDIUM 50%, HARD 20%

### Conditional States

- **Validation errors**: Alert shown when validationErrors.length > 0
- **Processing**: isProcessing — Button loading/disabled, Progress circle shown
- **Completed**: isCompleted — Result success with "预览试卷"
- **Failed**: isFailed — Result error with "重新生成"
- **Task ID exists**: Card "生成进度" shown
- **Preview Modal open**: controlled by previewVisible
- **Publishing**: publishing loading state on "确认发布" button
- **Preview content loading**: Spin spinner in modal when previewContent is falsy
- **Confirm publish button**: only shown when generatedExamId is truthy

---

## 6. Grading — `/teacher/grading`

### Display Texts

1. "智能批改" — PageHeader title
2. "多维度 AI 辅助批改学生答卷" — PageHeader subtitle
3. "返回提交列表" — Back button text (when view=grading)
4. "返回考试列表" — Back button text (when view=submissions)
5. "按课程筛选" — Select placeholder
6. "暂无考试" — EmptyState description (exams empty)
7. "共 %d 场考试" — Table pagination showTotal
8. "共 %d 份提交" — Table pagination showTotal (submissions list)
9. "暂无学生提交" — EmptyState description (submissions empty)
10. "AI 批量批改" — Button text
11. "共 %d 份提交" — Tag text (submission count)
12. "请选择一个学生" — Empty description (grading view, no submission)
13. "未知学生" — Fallback student name
14. "提交时间：%s" — Student info display
15. "加权总分" — Statistic title (student info card)
16. "/ 100" — Statistic suffix (weighted score)
17. "四维评分" — Card title (dimension scoring)
18. "正确性" — Dimension label (correctness), weight=40, color=#1677ff
19. "完整性" — Dimension label (completeness), weight=30, color=#52c41a
20. "清晰度" — Dimension label (clarity), weight=20, color=#faad14
21. "表达规范" — Dimension label (expression), weight=10, color=#722ed1
22. "%d%" — Weight tag inside dimension row
23. "%d分" — Progress format string
24. "%d分" — InputNumber formatter
25. "加权：%d分" — Weighted score text per dimension
26. "原始总分" — Statistic title (summary card)
27. "/ 400" — Statistic suffix (original total)
28. "加权得分" — Statistic title (summary card)
29. "/ 100" — Statistic suffix (weighted score)
30. "等级" — Statistic title (summary card)
31. "优秀" — Grade level (score >= 90)
32. "良好" — Grade level (score >= 75)
33. "及格" — Grade level (score >= 60)
34. "不及格" — Grade level (score < 60)
35. "取消" — Button text
36. "保存评分" — Button text
37. "评分保存成功" — message.success (handleSaveGrade)
38. "保存评分失败" — message.error fallback (handleSaveGrade)
39. "AI 批改任务已提交" — message.success (handleAIGrading)
40. "AI 批改完成" — message.success (polling completion)
41. "AI 批改触发失败" — message.error (handleAIGrading catch)
42. "获取考试列表失败" — message.error fallback (fetchExams)
43. "获取提交列表失败" — message.error fallback (fetchSubmissions)

#### Grading Status Map

| Key | Color | Text |
|---|---|---|
| UNGRADED | default | "未批改" |
| GRADING | processing | "批改中" |
| GRADED | success | "已批改" |
| PARTIAL | warning | "部分批改" |

#### Exam Status Map (inline)

| Key | Color | Text |
|---|---|---|
| PENDING | default | "待开始" |
| IN_PROGRESS | processing | "进行中" |
| COMPLETED | success | "已结束" |
| GRADED | green | "已批改" |

#### Table: 考试列表 (examColumns)

| Header | dataIndex | Width |
|---|---|---|
| "考试名称" | title | auto |
| "课程" | courseName | 140 |
| "提交人数" | submissionCount | 100 |
| "待批改" | ungradedCount | 90 |
| "状态" | status | 90 |
| "考试时间" | examDate | 160 |

#### Table: 提交列表 (submissionColumns)

| Header | dataIndex | Width |
|---|---|---|
| "学生姓名" | studentName | auto |
| "提交时间" | submittedAt | 160 |
| "批改状态" | gradingStatus | 100 |
| "得分" | totalScore | 80 |
| "操作" | action (key) | 100 |

- Action column: "查看" (if GRADED) / "批改" (if not GRADED) + FileSearchOutlined

### Interactive Elements

1. **Select** (PageHeader extra, view=exams): placeholder="按课程筛选", allowClear, style width=200, value=selectedCourse, onChange=setSelectedCourse — options from courses
2. **Button** (back): ArrowLeftOutlined — text="返回提交列表" (view=grading) / "返回考试列表" (view=submissions) → `handleBack`
3. **Table Row Link** (exam name): → `handleSelectExam(record)` (onClick)
4. **Table Row Link** (student name): UserOutlined, → `handleSelectSubmission(record)` (onClick)
5. **Table Action Button** (per submission): FileSearchOutlined, type=link, size=small, text="查看"/"批改" → `handleSelectSubmission(record)`
6. **Button**: "AI 批量批改" + RobotOutlined, type=primary, ghost, loading=aiGrading → `handleAIGrading` (onClick)
7. **InputNumber** (per dimension, 4 total): min=0, max=100, value=grades[dim.key], onChange=handleGradeChange(dim.key, val), formatter=`${val}分`, parser=strip "分"
8. **Button**: "取消" → `setView('submissions')`
9. **Button**: "保存评分" + CheckCircleOutlined (type=primary), loading=saving → `handleSaveGrade`
10. **Table Pagination** (exams): showSizeChanger, showTotal="共 %d 场考试", defaultPageSize=20
11. **Table Pagination** (submissions): showSizeChanger, showTotal="共 %d 份提交", defaultPageSize=20

### Conditional States

- **View state machine**: 'exams' → 'submissions' → 'grading' (three views)
- **Loading**: Table prop `loading={loading}`
- **Empty exams**: `<EmptyState description="暂无考试" />` (when exams.length===0 && !loading)
- **Empty submissions**: `<EmptyState description="暂无学生提交" />` (when submissions.length===0 && !loading)
- **No submission selected (grading view)**: `<Empty description="请选择一个学生" />`
- **AI Grading**: `aiGrading` loading state on button + polling
- **Saving**: `saving` — Button loading on "保存评分"
- **Back button visibility**: only shown when view !== 'exams'
- **Course filter visibility**: only shown when view === 'exams'

---

## 7. LearningAnalytics — `/teacher/learning-analytics`

### Display Texts

1. "学情分析" — PageHeader title
2. "多维度学习数据分析与可视化" — PageHeader subtitle
3. "选择课程" — Select placeholder (course)
4. "选择考试（可选）" — Select placeholder (exam)
5. "请先选择课程" — EmptyState description (no course selected)
6. "当前筛选：%s" — Tab bar extra Tag text (conditional)
7. "考试总数" — Statistic title (overview)
8. "平均分" — Statistic title (overview)
9. "%s分" — Statistic suffix (avgScore)
10. "最高分" — Statistic title (overview)
11. "%s分" — Statistic suffix (maxScore)
12. "及格率" — Statistic title (overview)
13. "%s%" — Statistic suffix (passRate)
14. "成绩分布" — Card title
15. "暂无成绩分布数据" — EmptyState description
16. "分数段人数分布" — BarChart title
17. "成绩趋势" — Card title
18. "暂无成绩趋势数据" — EmptyState description
19. "历次考试分数趋势" — LineChart title
20. "平均分" — LineChart series name
21. "最高分" — LineChart series name
22. "最低分" — LineChart series name
23. "错题/知识点错误率" — Card title
24. "暂无错题数据" — EmptyState description
25. "能力雷达图" — Card title
26. "暂无能力数据" — EmptyState description
27. "能力对比" — Card title
28. "本课程" — RadarChart data name
29. "年级平均" — RadarChart data name
30. "知识点掌握热力图" — Card title
31. "暂无热力图数据" — EmptyState description
32. "知识点掌握程度(%)" — HeatmapChart title
33. "总览" — Tab label
34. "错题分析" — Tab label
35. "能力雷达" — Tab label
36. "知识热力图" — Tab label
37. "获取课程分析失败" — message.error fallback (fetchCourseAnalysis)
38. "获取考试分析失败" — message.error fallback (fetchExamAnalysis)
39. "-" — Statistic fallback value (avgScore, maxScore, passRate when undefined)

#### Error Rate Table Columns

| Header | dataIndex | Width |
|---|---|---|
| "题目/知识点" | name | auto (ellipsis) |
| "错误率" | errorRate | 120 |
| "题型" | typeLabel | 100 |
| "作答人数" | answerCount | 90 |

### Interactive Elements

1. **Select** (PageHeader extra): placeholder="选择课程", style width=220, value=selectedCourse, onChange=handleCourseChange — options from courses
2. **Select** (PageHeader extra, conditional on exams.length > 0): placeholder="选择考试（可选）", style width=200, value=selectedExam, onChange=handleExamSelect, allowClear — options from exams
3. **Tabs**: activeKey=activeTab, onChange=setActiveTab — 4 tabs: overview, error, radar, heatmap
   - Tab "总览" with BarChartOutlined icon
   - Tab "错题分析" with TableOutlined icon
   - Tab "能力雷达" with RadarChartOutlined icon
   - Tab "知识热力图" with HeatMapOutlined icon
4. **Table (error rate)**: dataSource=errorRateData, columns=errorColumns, rowKey=(r) => r.id || r.name, pagination={pageSize:10, showSizeChanger}, size=middle

### Charts

- **BarChart** (成绩分布): xAxisData=distLabels, seriesData=distValues, height=280, title="分数段人数分布"
- **LineChart** (成绩趋势): xAxisData=trendXData, series=trendSeries (平均分/最高分/最低分), height=280, title="历次考试分数趋势", areaStyle
- **RadarChart** (能力雷达图): indicators=radarIndicators, data=radarData, height=360
- **RadarChart** (能力对比): indicators=radarIndicators, data=[本课程, 年级平均], height=360
- **HeatmapChart** (知识点掌握热力图): xData=heatmapXData, yData=heatmapYData, data=heatmapData, height=400, title="知识点掌握程度(%)"

### Conditional States

- **No course selected**: `<EmptyState description="请先选择课程" />` replaces entire content
- **Loading**: spinner inside course analysis fetch
- **Empty chart data**: per-card EmptyState (scoreDistribution, trendSeries, errorRateData, radarIndicators, heatmapData)
- **Exam filter tag**: shown in tabBarExtraContent when selectedExam && activeTab === 'overview'
- **Exam select visibility**: only shown when exams.length > 0

---

## 8. Announcements — `/teacher/announcements`

### Display Texts

1. "通知管理" — PageHeader title
2. "发布和管理课程通知" — PageHeader subtitle
3. "选择课程筛选" — Select placeholder
4. "发布通知" — Button text (PageHeader extra)
5. "暂无通知" — EmptyState description
6. "发布第一条通知" — EmptyState actionText
7. "共 %d 条" — Table pagination showTotal
8. "发布通知" — Modal title (create mode)
9. "编辑通知" — Modal title (edit mode)
10. "通知标题" — Form label
11. "请输入通知标题" — Form validation message
12. "请输入通知标题" — Input placeholder
13. "通知内容" — Form label
14. "请输入通知内容" — Form validation message
15. "请输入通知内容，支持 Markdown 格式..." — TextArea placeholder
16. "发送范围" — Form label
17. "选择课程" — Form label (conditional, scope=COURSE)
18. "请选择课程" — Form validation message (conditional)
19. "请选择课程" — Select placeholder (conditional)
20. "置顶" — Form label (Switch)
21. "确定删除该通知？" — Popconfirm title (per row)
22. "取消置顶" — Tooltip title (when pinned)
23. "置顶" — Tooltip title (when not pinned)
24. "无法确定通知所属课程" — message.error (handleDelete, handlePin)
25. "删除成功" — message.success (handleDelete)
26. "删除失败" — message.error fallback (handleDelete)
27. "已取消置顶" — message.success (handlePin, when pinned was true)
28. "已置顶" — message.success (handlePin, when pinned was false)
29. "操作失败" — message.error fallback (handlePin)
30. "更新成功" — message.success (handleSubmit, edit mode)
31. "创建成功" — message.success (handleSubmit, create mode)
32. "请先选择课程" — message.warning (handleSubmit, no target course)
33. "提交失败" — message.error fallback (handleSubmit)
34. "获取通知列表失败" — message.error fallback (fetchAnnouncements)

#### Scope Options

| Value | Label |
|---|---|
| ALL | "全部学生" |
| COURSE | "指定课程" |
| GRADE | "指定年级" |

#### Scope Tag Colors

| Value | Color |
|---|---|
| ALL | blue |
| COURSE | green |
| GRADE | orange |

#### Table Columns

| Header | dataIndex | Width |
|---|---|---|
| "标题" | title | auto |
| "范围" | scope | 100 |
| "所属课程" | courseName | 140 (ellipsis) |
| "发布时间" | createdAt | 160 |
| "操作" | action (key) | 150 |

- Title row: pinned item shows PushpinFilled icon (red), bold text
- Scope cell: Tag with color from scope value, label from SCOPE_OPTIONS
- CourseName: "-" fallback when undefined
- Published time: Tooltip with formatDate, display fromNow

### Interactive Elements

1. **Select** (PageHeader extra): placeholder="选择课程筛选", allowClear, style width=200, value=selectedCourse, onChange=setSelectedCourse — options from courses
2. **Button**: "发布通知" + PlusOutlined (type=primary) → `handleCreate` (onClick)
3. **EmptyState Button**: "发布第一条通知" → `handleCreate` (onAction)
4. **Table Action Buttons (per row)**:
   - **Toggle Pin Button**: type=text, size=small, icon=PushpinFilled (red) / PushpinOutlined, Tooltip title="取消置顶"/"置顶" → `handlePin(record)`
   - **Edit Button**: type=text, size=small, EditOutlined → `handleEdit(record)`
   - **Popconfirm + Delete Button**: type=text, size=small, danger, DeleteOutlined — title="确定删除该通知？" → `handleDelete(record)`
5. **Modal**: title={editingItem ? '编辑通知' : '发布通知'}, open=modalOpen, onOk=handleSubmit, onCancel=setModalOpen(false), confirmLoading=submitting, width=720, destroyOnClose
6. **Form Input**: name="title", label="通知标题", placeholder="请输入通知标题", maxLength=100, showCount
7. **Form TextArea**: name="content", label="通知内容", rows=8, placeholder="请输入通知内容，支持 Markdown 格式..."
8. **Form Select**: name="scope", label="发送范围", initialValue="ALL" — options from SCOPE_OPTIONS
9. **Form Select (conditional)**: name="courseId", label="选择课程", placeholder="请选择课程" — shown only when scope === 'COURSE' via shouldUpdate
10. **Form Switch**: name="pinned", label="置顶", valuePropName="checked", initialValue=false
11. **Table Pagination**: showSizeChanger, showTotal="共 %d 条", defaultPageSize=20

### Conditional States

- **Loading**: Table prop `loading={loading}`
- **Empty + not loading**: `<EmptyState description="暂无通知" actionText="发布第一条通知" onAction={handleCreate} />`
- **Modal open/close**: controlled by modalOpen state
- **Edit vs Create mode**: editingItem determines modal title and API call
- **Conditional courseId field**: shown/hidden based on scope value === 'COURSE'

---

## 9. Messages — `/teacher/messages` ("学生沟通")

### Display Texts

1. "学生沟通" — PageHeader title
2. "与学生一对一交流" — PageHeader subtitle
3. "选择课程" — Select placeholder (PageHeader extra)
4. "学生列表" — Card title (left panel)
5. "请先选择课程" — Empty description (left panel, no course)
6. "暂无学生数据" — List locale emptyText (left panel)
7. "暂无消息" — lastMessage fallback
8. "选择学生开始对话" — Chat header placeholder (no active conversation)
9. "请从左侧列表选择一个学生" — Empty description (right panel, no active conversation)
10. "暂无消息，发送第一条消息吧" — Empty description (messages empty)
11. "输入消息内容，Enter 发送，Shift+Enter 换行" — TextArea placeholder
12. "发送" — Button text
13. "已连接到 %s" — System welcome message (fetchMessages success)
14. "开始与 %s 的对话" — System welcome message (fetchMessages catch)
15. "请先选择对话" — message.warning (handleSend, no active conversation)
16. "发送失败" — message.error fallback (handleSend)
17. "未知学生" — Student name fallback in conversation list

### Conversation List Items

- Avatar: UserOutlined icon, src=item.avatar
- Badge: unread count, size=small
- Name: Text strong when unread > 0
- Last message: secondary text, ellipsis, maxWidth 120, fontSize 12
- Time: secondary text, fontSize 11, flexShrink=0 — via formatDateShort

### Chat Messages

- System messages: centered, secondary text, fontSize 12
- Teacher messages: blue background (#1677ff), white text, right-aligned (row-reverse), border-radius 12px 12px 2px 12px
- Student messages: white background, dark text (#1a1a1a), left-aligned, border-radius 12px 12px 12px 2px
- Message time: fontSize 11, secondary text, aligned to sender side

### Interactive Elements

1. **Select** (PageHeader extra): placeholder="选择课程", style width=220, value=selectedCourse, onChange clears activeConversation + messages — options from courses
2. **Student List Items** (clickable per conversation): onClick=handleSelectConversation(item), cursor=pointer, highlight (backgroundColor #e6f4ff, borderLeft 3px solid #1677ff) when active
3. **TextArea**: value=inputValue, onChange=setInputValue, onKeyDown=handleKeyDown (Enter sends, Shift+Enter newline), placeholder="输入消息内容，Enter 发送，Shift+Enter 换行", rows=2, style resize=none, maxLength=2000
4. **Button**: "发送" + SendOutlined (type=primary), loading=sending, disabled when !inputValue.trim() → `handleSend` (onClick), style height=auto
5. **Space.Compact**: wraps TextArea + Button, style width=100%

### Conditional States

- **No course selected (left panel)**: `<Empty description="请先选择课程" />`
- **No active conversation (right panel)**: `<Empty description="请从左侧列表选择一个学生" image={Empty.PRESENTED_IMAGE_SIMPLE} />`
- **Loading conversations**: List prop `loading={loadingConversations}`
- **Loading messages**: Spin prop `spinning={loadingMessages}`
- **Empty messages**: `<Empty description="暂无消息，发送第一条消息吧" />`
- **Sending**: `sending` — Button loading state
- **Input disabled**: Button disabled when inputValue is empty/whitespace only
- **Scroll to bottom**: auto-scroll on messages change via ref

---

## Cross-Cutting Patterns

### Common Components Used Across Pages

| Component | Usage |
|---|---|
| PageHeader | All 9 pages |
| EmptyState | Dashboard, TeacherCourses, KnowledgeBase, Grading, LearningAnalytics, Announcements |
| Loading | Dashboard |
| StatCard | Dashboard |
| GroupedBarChart | Dashboard |
| BarChart | LearningAnalytics |
| LineChart | LearningAnalytics |
| RadarChart | LearningAnalytics |
| HeatmapChart | LearningAnalytics |
| PieChart | LearningAnalytics (imported, usage not found in file) |

### APIs Consumed

| API | Pages |
|---|---|
| courseApi.getMyCourses | TeacherCourses, KnowledgeBase, SyllabusGeneration, ExamGeneration, Grading, LearningAnalytics, Announcements, Messages |
| courseApi.getTeacherDashboard | Dashboard |
| courseApi.getCourse | Messages |
| courseApi.createCourse | TeacherCourses |
| courseApi.deleteCourse | TeacherCourses |
| knowledgeApi.getKnowledgeDocuments | KnowledgeBase |
| knowledgeApi.getKnowledgeBaseStatus | KnowledgeBase |
| knowledgeApi.uploadKnowledgeFiles | KnowledgeBase |
| knowledgeApi.deleteKnowledgeDocument | KnowledgeBase |
| knowledgeApi.buildKnowledgeBase | KnowledgeBase |
| aiApi.generateSyllabus | SyllabusGeneration |
| aiApi.getSyllabus | SyllabusGeneration |
| aiApi.generateExam | ExamGeneration |
| aiApi.previewExam | ExamGeneration |
| examApi.getExams | Grading |
| examApi.getSubmissions | Grading |
| examApi.gradeSubmission | Grading |
| examApi.triggerAIGrading | Grading |
| examApi.getCourseExamAnalysis | LearningAnalytics |
| examApi.getExamAnalysis | LearningAnalytics |
| examApi.publishExam | ExamGeneration |
| announcementApi.getMyAnnouncements | Announcements |
| announcementApi.getAnnouncements | Announcements |
| announcementApi.createAnnouncement | Announcements |
| announcementApi.updateAnnouncement | Announcements |
| announcementApi.deleteAnnouncement | Announcements |
| messageApi.sendMessage | Messages |

### Routing Patterns

| Pattern | Page |
|---|---|
| `/teacher` | Dashboard |
| `/teacher/courses` | TeacherCourses |
| `/teacher/courses/:id` | TeacherCourses (navigate link) |
| `/teacher/courses/:id/edit` | TeacherCourses (navigate link) |
| `/teacher/knowledge-base` | KnowledgeBase |
| `/teacher/syllabus` | SyllabusGeneration |
| `/teacher/exam-generation` | ExamGeneration |
| `/teacher/grading` | Grading |
| `/teacher/learning-analytics` | LearningAnalytics |
| `/teacher/announcements` | Announcements |
| `/teacher/messages` | Messages |
