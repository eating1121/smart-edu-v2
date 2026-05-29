# SmartEDU v2 — 学生端页面文字与交互清单

> 生成日期: 2026-05-29
> 覆盖文件: 12 个学生端页面组件

---

## 目录

1. [Dashboard — 学习仪表盘](#1-dashboard---学习仪表盘)
2. [CourseCenter — 课程中心](#2-coursecenter---课程中心)
3. [CourseDetail — 课程详情](#3-coursedetail---课程详情)
4. [KnowledgeGraph — 知识图谱](#4-knowledgegraph---知识图谱)
5. [AIAssistant — AI 学习助手](#5-aiassistant---ai-学习助手)
6. [PracticeAssistant — 练习助手](#6-practiceassistant---练习助手)
7. [ExamHall — 考试中心](#7-examhall---考试中心)
8. [ExamTaking — 考试作答](#8-examtaking---考试作答)
9. [Grades — 成绩中心](#9-grades---成绩中心)
10. [GradeDetail — 成绩详情](#10-gradedetail---成绩详情)
11. [WrongQuestions — 错题本](#11-wrongquestions---错题本)
12. [Messages — 消息中心](#12-messages---消息中心)

---

## 1. Dashboard — 学习仪表盘

**文件**: `/frontend/src/pages/student/Dashboard.jsx`
**路由**: `/student/dashboard`

### Display Texts (所有带字的)

1. `"学习仪表盘"` — PageHeader title
2. `"Overview of your learning progress"` — PageHeader subtitle
3. `"我的课程"` — StatCard title
4. `"门"` — StatCard suffix (课程数单位)
5. `"总考试数"` — StatCard title
6. `"场"` — StatCard suffix (总考试数单位)
7. `"待进行考试"` — StatCard title
8. `"场"` — StatCard suffix (待进行考试单位)
9. `"平均成绩"` — StatCard title
10. `"分"` — StatCard suffix (平均成绩单位)
11. `"较上次"` — StatCard trendValue
12. `"最近课程"` — Card title
13. `"暂无课程"` — EmptyState description (最近课程为空)
14. `"浏览课程"` — EmptyState actionText (最近课程为空)
15. `"课程名称"` — Table column title (最近课程表)
16. `"进度"` — Table column title (最近课程表)
17. `"教师"` — Table column title (最近课程表)
18. `"操作"` — Table column title (最近课程表)
19. `"开始学习"` — Tag text + icon (最近课程操作列)
20. `"成绩分布"` — Card title
21. `"暂无成绩数据"` — EmptyState description (成绩分布为空)
22. `"待办事项"` — Card title (含 BellOutlined icon)
23. `"考试"` — Tag text (type === 'exam' 的通知)
24. `"通知"` — Tag text (type !== 'exam' 的通知)
25. `"暂无待办事项"` — EmptyState description (通知和待考均为空)
26. `"考试名称"` — Table column title (待考试表)
27. `"课程"` — Table column title (待考试表)
28. `"截止时间"` — Table column title (待考试表)
29. `"操作"` — Table column title (待考试表)
30. `"开始考试"` — Tag text (待考试操作列)
31. `"加载失败"` — error fallback message
32. `"重试"` — EmptyState actionText (加载失败时)
33. `"暂无数据"` — EmptyState description (dashboard 为 null)

**总计: 33 条文字**

### Interactive Elements (所有能点的能输入的)

1. **Tag**: `"开始学习"` — color=blue, cursor=pointer, onClick → navigate(`/student/courses/${record.courseId}`)
2. **Tag**: `"开始考试"` — color=green, cursor=pointer, onClick → navigate(`/student/exams/${record.examId}`)
3. **Button** (via EmptyState): `"浏览课程"` — onAction → navigate(`/student/courses`)
4. **Button** (via EmptyState): `"重试"` — onAction → window.location.reload()

**总计: 4 个交互**

### Tables

1. **Table: "最近课程"**
   - dataSource: dashboard.recentCourses
   - columns: 课程名称, 进度(progress bar + %), 教师, 操作(开始学习)
   - pagination: false
   - size: small

2. **Table: "待考试"**
   - dataSource: dashboard.pendingExamList
   - columns: 考试名称, 课程, 截止时间, 操作(开始考试)
   - pagination: false
   - size: small

### Conditional States

1. **Loading**: `<Loading />` 组件 (loading === true)
2. **Error**: `<EmptyState description={error} actionText="重试" onAction={reload} />` (error !== null)
3. **Empty (no data)**: `<EmptyState description="暂无数据" />` (dashboard === null)
4. **最近课程为空**: `<EmptyState description="暂无课程" actionText="浏览课程" />` (recentCourses 为空)
5. **成绩分布为空**: `<EmptyState description="暂无成绩数据" />` (gradeChartData 为空)
6. **待办为空**: `<EmptyState description="暂无待办事项" />` (notifications 和 pendingExamList 均为空)

---

## 2. CourseCenter — 课程中心

**文件**: `/frontend/src/pages/student/CourseCenter.jsx`
**路由**: `/student/courses`

### Display Texts (所有带字的)

1. `"课程中心"` — PageHeader title
2. `"Browse and join courses"` — PageHeader subtitle
3. `"浏览课程"` — Tab label (含 SearchOutlined icon)
4. `"我的课程"` — Tab label (含 BookOutlined icon)
5. `"搜索课程名称..."` — Input placeholder
6. `"按分类筛选"` — Select placeholder
7. `"按学期筛选"` — Select placeholder
8. `"共 %d 门课程"` — pagination showTotal
9. `"课程名称"` — allColumns column title
10. `"分类"` — allColumns column title
11. `"学期"` — allColumns column title
12. `"教师"` — allColumns column title
13. `"学生数"` — allColumns column title
14. `"创建时间"` — allColumns column title
15. `"操作"` — allColumns column title
16. `"已加入"` — Tag text (含 CheckOutlined icon, color=success)
17. `"加入课程"` — Button text (含 PlusOutlined icon, type=primary)
18. `"课程名称"` — myCourseColumns column title
19. `"分类"` — myCourseColumns column title
20. `"教师"` — myCourseColumns column title
21. `"进度"` — myCourseColumns column title
22. `"操作"` — myCourseColumns column title
23. `"学习"` — Tag text (含 BookOutlined icon, color=blue)
24. `"退出"` — Tag text (含 CloseOutlined icon, color=red)
25. `"还没有加入任何课程"` — EmptyState description (我的课程为空)
26. `"浏览课程"` — EmptyState actionText (我的课程为空)
27. `"加入课程成功"` — message.success
28. `"已退出课程"` — message.success
29. `"-"` — fallback for category/semester null (render)

**总计: 29 条文字**

### Interactive Elements

1. **Input**: placeholder=`"搜索课程名称..."` — prefix=SearchOutlined, value=searchText, onChange→setSearchText, allowClear
2. **Select**: placeholder=`"按分类筛选"` — value=categoryFilter, onChange=setCategoryFilter, allowClear, 动态 options 来自 categories
3. **Select**: placeholder=`"按学期筛选"` — value=semesterFilter, onChange=setSemesterFilter, allowClear, 动态 options 来自 semesters
4. **Tabs**: `["浏览课程", "我的课程"]` — activeKey=activeTab, onChange=setActiveTab
5. **a (clickable)**: 课程名称 — onClick → navigate(`/student/courses/${record.courseId}`) (两个表都有)
6. **Button**: `"加入课程"` — type=primary, size=small, icon=PlusOutlined, loading=joining, onClick=handleJoin(courseId)
7. **Tag**: `"已加入"` — display only (icon=CheckOutlined, color=success)
8. **Tag**: `"学习"` — color=blue, cursor=pointer, onClick → navigate(`/student/courses/${record.courseId}`)
9. **Tag**: `"退出"` — color=red, cursor=pointer, onClick=handleLeave(courseId)
10. **Button** (via EmptyState): `"浏览课程"` — onAction → setActiveTab('browse')

**总计: 10 个交互**

### Tables

1. **Table: 浏览课程 (allCourses)**
   - dataSource: allCourses
   - columns: 课程名称(clickable a), 分类(tag), 学期, 教师, 学生数, 创建时间, 操作(加入课程/已加入)
   - loading: loading
   - pagination: pageSize=10, showSizeChanger, showTotal=`"共 %d 门课程"`
   - rowKey: courseId

2. **Table: 我的课程 (myCourses)**
   - dataSource: myCourses
   - columns: 课程名称(clickable a), 分类(tag), 教师, 进度(progress bar + %), 操作(学习, 退出)
   - loading: myCoursesLoading
   - pagination: pageSize=10, showSizeChanger
   - rowKey: courseId
   - locale.emptyText: EmptyState `"还没有加入任何课程"` + `"浏览课程"` button

### Conditional States

1. **Loading**: 表格 loading 状态 (浏览课程 / 我的课程 各自独立)
2. **Empty (我的课程)**: EmptyState `"还没有加入任何课程"` + `"浏览课程"` button
3. **已加入 vs 未加入**: 操作列条件渲染 (Tag "已加入" vs Button "加入课程")

---

## 3. CourseDetail — 课程详情

**文件**: `/frontend/src/pages/student/CourseDetail.jsx`
**路由**: `/student/courses/:courseId`

### Display Texts (所有带字的)

1. `"课程详情"` — PageHeader title (fallback: course.courseName)
2. `"返回课程中心"` — PageHeader extra Button text
3. `"分类"` — Descriptions.Item label
4. `"学期"` — Descriptions.Item label
5. `"教师"` — Descriptions.Item label
6. `"学生数"` — Descriptions.Item label
7. `"学习进度"` — Text label before Progress bar
8. `"章节进度"` — Card title
9. `"已完成"` — Text when chapter.completed === true
10. `"课程资料 (%d)"` — Card title (动态显示资料数量)
11. `"暂无课程资料"` — EmptyState description
12. `"类型"` — Table column title (资料表的图标列)
13. `"文件名"` — Table column title
14. `"未命名文件"` — fallback 文件名
15. `"大小"` — Table column title
16. `"B"` — 文件大小单位
17. `"KB"` — 文件大小单位
18. `"MB"` — 文件大小单位
19. `"上传时间"` — Table column title
20. `"操作"` — Table column title
21. `"下载"` — Button text (type=link, icon=DownloadOutlined)
22. `"下载已开始"` — message.success
23. `"该资源暂无下载链接"` — message.warning
24. `"下载失败"` — message.error
25. `"课程不存在"` — EmptyState description
26. `"返回课程中心"` — EmptyState actionText

**总计: 26 条文字**

### Interactive Elements

1. **Button**: `"返回课程中心"` — extra, onClick → navigate(`/student/courses`)
2. **Button**: `"下载"` — type=link, icon=DownloadOutlined, loading=downloading, onClick=handleDownload(record)
3. **Button** (via EmptyState): `"返回课程中心"` — onAction → navigate(`/student/courses`)

**总计: 3 个交互**

### Tables

1. **Table: 课程资料**
   - dataSource: materials
   - columns: 类型(icon), 文件名(含 description), 大小, 上传时间, 操作(下载)
   - pagination: false
   - size: middle
   - rowKey: materialId || id

### Modals/Dialogs

无

### Conditional States

1. **Loading**: `<Loading />` 组件 (loading === true)
2. **Empty (no course)**: `<EmptyState description="课程不存在" actionText="返回课程中心" />` (course === null)
3. **Empty (no materials)**: `<EmptyState description="暂无课程资料" />` (materials.length === 0)
4. **章节进度**: 条件渲染 (course.chapters?.length > 0)

---

## 4. KnowledgeGraph — 知识图谱

**文件**: `/frontend/src/pages/student/KnowledgeGraph.jsx`
**路由**: `/student/knowledge-graph`

### Display Texts (所有带字的)

1. `"知识图谱"` — PageHeader title
2. `"Visualize knowledge structure and mastery"` — PageHeader subtitle
3. `"选择课程："` — label before Select
4. `"请选择课程"` — Select placeholder
5. `"● 已掌握 (≥80%)"` — Tag (color=#52c41a)
6. `"● 需巩固 (50%-79%)"` — Tag (color=#faad14)
7. `"● 待加强 (<50%)"` — Tag (color=#ff4d4f)
8. `"加载知识图谱..."` — Spin tip
9. `"该课程暂无知识图谱数据"` — Empty description
10. `"请先选择课程"` — Empty description
11. `"加载知识图谱失败"` — error fallback message
12. `"知识图谱"` — ECharts title
13. `"掌握度"` — tooltip label (node)
14. `"未知"` — masteryLabel (mastery 为 undefined)
15. `"已掌握"` — masteryLabel (mastery >= 80)
16. `"需巩固"` — masteryLabel (mastery >= 50)
17. `"待加强"` — masteryLabel (mastery < 50)
18. `"未知"` — tooltip mastery fallback (node)

**总计: 18 条文字**

### Interactive Elements

1. **Select**: placeholder=`"请选择课程"` — value=selectedCourseId, onChange=setSelectedCourseId, allowClear, 动态 options 来自 courses (courseName)
2. **ECharts Graph** (ReactEChartsCore): 可拖拽(draggable=true), 可缩放(roam=true), 悬停高亮(emphasis focus=adjacency)
3. **Tooltip**: ECharts tooltip — 显示节点名 + 掌握度 + 描述, 边显示 source → target

**总计: 3 个交互** (含 ECharts 交互)

### Modals/Dialogs

无

### Conditional States

1. **Loading**: `<Spin size="large" tip="加载知识图谱..." />` (loading === true)
2. **Error**: `<Empty description={error} />` (!loading && error)
3. **Empty (no graph data)**: `<Empty description="该课程暂无知识图谱数据" />` (!loading && !error && !graphData && selectedCourseId)
4. **No course selected**: `<Empty description="请先选择课程" />` (!loading && !selectedCourseId)
5. **Graph rendered**: `<ReactEChartsCore>` (!loading && graphData)

---

## 5. AIAssistant — AI 学习助手

**文件**: `/frontend/src/pages/student/AIAssistant.jsx`
**路由**: `/student/ai-assistant`

### Display Texts (所有带字的)

1. `"AI 学习助手"` — PageHeader title
2. `"Ask any question about your courses"` — PageHeader subtitle
3. `"选择课程"` — Select placeholder
4. `"清空对话"` — Button text (icon=ClearOutlined)
5. `"选择课程并向AI学习助手提问"` — Empty description (第一行)
6. `"例如：请解释第三章的内容 / 帮我总结重点 / 这道题怎么做"` — Empty description (第二行, 提示文字)
7. `"我"` — user message role label
8. `"AI 助手"` — assistant message role label
9. `"AI 思考中..."` — 流式加载提示文字 (isStreaming && !streamingText)
10. `"输入你的问题，按 Enter 发送，Shift+Enter 换行"` — TextArea placeholder
11. `"停止"` — Button text (icon=StopOutlined, danger)
12. `"发送"` — Button text (type=primary, icon=SendOutlined)
13. `"|"` — 打字光标动画字符
14. `"AI 响应中断: %s"` — message.error
15. `"[响应中断]"` — 附加在错误时部分响应的末尾
16. `"[已停止]"` — 附加在停止时部分响应的末尾
17. `"请先选择课程"` — message.warning (未选择课程时发送)
18. `"启动AI助手失败"` — message.error (获取流式URL失败)

**总计: 18 条文字**

### Interactive Elements

1. **Select**: placeholder=`"选择课程"` — value=selectedCourseId, onChange=setSelectedCourseId, allowClear, 动态 options (courseName)
2. **Button**: `"清空对话"` — icon=ClearOutlined, onClick=handleClear (仅在 messages.length > 0 时显示)
3. **TextArea**: placeholder=`"输入你的问题，按 Enter 发送，Shift+Enter 换行"` — value=inputText, onChange, onKeyDown(Enter→发送), disabled=isStreaming, rows=2, resize=none
4. **Button**: `"发送"` — type=primary, icon=SendOutlined, onClick=handleSend, disabled=(!inputText.trim() || !selectedCourseId) — 仅在 !isStreaming 时显示
5. **Button**: `"停止"` — icon=StopOutlined, danger, onClick=handleStop — 仅在 isStreaming 时显示

**总计: 5 个交互**

### Modals/Dialogs

无

### Conditional States

1. **Empty (欢迎界面)**: `<Empty>` 含引导文字 (messages.length === 0 && !isStreaming)
2. **Streaming (有文本)**: 流式消息气泡 + 打字光标 `|`
3. **Streaming (无文本/AI思考中)**: `<Spin size="small" />` + `"AI 思考中..."`
4. **User message**: 蓝色右对齐气泡, role label `"我"`
5. **AI message**: 灰色左对齐气泡, role label `"AI 助手"`
6. **Send/Stop 按钮切换**: isStreaming 条件渲染
7. **清空对话按钮**: messages.length > 0 时显示

---

## 6. PracticeAssistant — 练习助手

**文件**: `/frontend/src/pages/student/PracticeAssistant.jsx`
**路由**: `/student/practice-assistant`

### Display Texts (所有带字的)

1. `"练习助手"` — PageHeader title
2. `"AI-powered practice analysis"` — PageHeader subtitle
3. `"清空结果"` — Button text (icon=ClearOutlined, 仅在 analysis 存在时显示)
4. `"选择课程"` — label (Text type=secondary)
5. `"请选择课程"` — Select placeholder (课程选择)
6. `"选择考试"` — label (Text type=secondary)
7. `"请选择考试"` — Select placeholder (考试选择)
8. `"选择题目"` — label (Text type=secondary)
9. `"请选择题号"` — Select placeholder (题目选择)
10. `"第%d题 (%s)"` — question Select.Option text (动态: 题号 + 题型)
11. `"未知"` — question type fallback in Select.Option
12. `"AI 分析"` — Button text (type=primary, icon=RobotOutlined)
13. `"或输入自定义问题"` — Divider text
14. `"输入你想要AI分析的题目或问题..."` — TextArea placeholder
15. `"AI 分析中..."` — Spin tip
16. `"AI 分析结果"` — Title level=5 (含 RobotOutlined icon)
17. `"关键点"` — Divider text
18. `"学习建议"` — Divider text
19. `"选择题目或输入问题，点击AI分析按钮"` — Empty description (已选课程时)
20. `"请先选择课程"` — Empty description (未选课程时)
21. `"请选择题目或输入问题"` — message.warning
22. `"AI分析失败: %s"` — message.error

**总计: 22 条文字**

### Interactive Elements

1. **Select**: placeholder=`"请选择课程"` — onChange→setSelectedCourseId (同时重置 exam 和 question), allowClear, 动态 options (courseName)
2. **Select**: placeholder=`"请选择考试"` — onChange→setSelectedExamId (同时重置 question), allowClear, disabled=(!selectedCourseId), 动态 options (examName/title)
3. **Select**: placeholder=`"请选择题号"` — onChange→setSelectedQuestionId, allowClear, disabled=(!selectedExamId || !questions), 动态 options (`"第%d题 (%s)"`)
4. **Button**: `"AI 分析"` — type=primary, icon=RobotOutlined, onClick=handleAnalyze, loading=analyzing, disabled=(!selectedCourseId || (!selectedQuestionId && !customQuestion.trim()))
5. **TextArea**: placeholder=`"输入你想要AI分析的题目或问题..."` — value=customQuestion, onChange, rows=2
6. **Button**: `"清空结果"` — icon=ClearOutlined, onClick=handleClear (仅在 analysis 存在时显示)

**总计: 6 个交互**

### Modals/Dialogs

无

### Conditional States

1. **Initial/Empty (未分析)**: `<Empty>` — 提示 `"请先选择课程"` 或 `"选择题目或输入问题，点击AI分析按钮"`
2. **Analyzing**: `<Spin size="large" tip="AI 分析中..." />`
3. **Analysis result**: Card 显示 AI 分析结果, 可选的关键点(Tags), 可选的学习建议(列表)
4. **清空结果按钮**: 仅在 analysis 存在时显示

---

## 7. ExamHall — 考试中心

**文件**: `/frontend/src/pages/student/ExamHall.jsx`
**路由**: `/student/exams`

### Display Texts (所有带字的)

1. `"考试中心"` — PageHeader title
2. `"View and take exams"` — PageHeader subtitle
3. `"全部考试"` — Select.Option (filter)
4. `"未开始"` — Select.Option / STATUS_MAP.UPCOMING.label
5. `"进行中"` — Select.Option / STATUS_MAP.IN_PROGRESS.label
6. `"已提交"` — Select.Option / STATUS_MAP.COMPLETED.label
7. `"已批改"` — Select.Option / STATUS_MAP.GRADED.label
8. `"考试名称"` — Table column title
9. `"未命名考试"` — fallback text
10. `"课程"` — Table column title
11. `"状态"` — Table column title
12. `"未知"` — status fallback label
13. `"开始时间"` — Table column title
14. `"结束时间"` — Table column title
15. `"时长"` — Table column title
16. `"得分"` — Table column title
17. `"批改中"` — Tag text (status === COMPLETED)
18. `"操作"` — Table column title
19. `"开始考试"` — Button text (type=primary, icon=PlayCircleOutlined, status === IN_PROGRESS)
20. `"等待开始"` — Tag text (status === UPCOMING)
21. `"查看详情"` — Button text (status === GRADED)
22. `"共 %d 场考试"` — pagination showTotal
23. `"暂无考试"` — EmptyState description

**总计: 23 条文字**

### Interactive Elements

1. **Select**: filter 下拉 — value=filter, onChange=setFilter, 固定 options: [全部考试, 未开始, 进行中, 已提交, 已批改]
2. **a (clickable)**: 考试名称 — onClick → navigate(`/student/exams/${record.examId}`) (含 FileTextOutlined icon)
3. **Button**: `"开始考试"` — type=primary, size=small, icon=PlayCircleOutlined, onClick → navigate(`/student/exams/${record.examId}/take`) — 仅 IN_PROGRESS 状态
4. **Button**: `"查看详情"` — size=small, onClick → navigate(`/student/grades/${record.examId}`) — 仅 GRADED 状态

**总计: 4 个交互**

### Tables

1. **Table: 考试列表**
   - dataSource: exams
   - columns: 考试名称(clickable + icon), 课程, 状态(tag with icon), 开始时间, 结束时间, 时长, 得分, 操作
   - rowActions: [开始考试, 等待开始(tag), 查看详情, -]
   - loading: loading
   - pagination: pageSize=10, showSizeChanger, showTotal=`"共 %d 场考试"`
   - rowKey: examId
   - locale.emptyText: EmptyState `"暂无考试"`

### Modals/Dialogs

无

### Conditional States

1. **Loading**: 表格 loading 状态
2. **Empty**: EmptyState `"暂无考试"`
3. **操作列**: 根据 status 条件渲染 (IN_PROGRESS→开始考试按钮, UPCOMING→等待开始Tag, GRADED→查看详情按钮, COMPLETED→-, 其他→-)

---

## 8. ExamTaking — 考试作答

**文件**: `/frontend/src/pages/student/ExamTaking.jsx`
**路由**: `/student/exams/:examId/take`

### Display Texts (所有带字的)

1. `"考试"` — Title level=5 fallback (exam.examName)
2. `"已提交"` — Tag color=purple (isReadOnly 模式)
3. `"自动保存中..."` — saving 状态提示 (Text type=secondary)
4. `"已答 %d/%d 题"` — 答题进度文字
5. `"题目导航"` — Card title (左侧导航栏)
6. `"上一题"` — Button (icon=ArrowLeftOutlined)
7. `"下一题"` — Button (type=primary, icon=ArrowRightOutlined)
8. `"提交答卷"` — Button (type=primary, block, icon=SendOutlined, size=large)
9. `"查看成绩详情"` — Button (block)
10. `"暂无题目"` — EmptyState description
11. `"第%d题"` — Tag color=blue (题目编号)
12. `"选择题"` — Tag text (type === CHOICE)
13. `"判断题"` — Tag text (type === JUDGE)
14. `"填空题"` — Tag text (type === FILL_BLANK)
15. `"解答题"` — Tag text (type === ESSAY / SUBJECTIVE)
16. `"%d分"` — Text type=secondary (题目分数)
17. `"请输入答案..."` — Input placeholder (FILL_BLANK)
18. `"请输入你的解答..."` — TextArea placeholder (ESSAY / SUBJECTIVE)
19. `"正确"` — Radio text (JUDGE 选项)
20. `"错误"` — Radio text (JUDGE 选项)
21. `"正确答案: %s"` — Alert message (isReadOnly 模式)
22. `"你的答案: %s"` — Alert message (isReadOnly 模式)
23. `"(未作答)"` — fallback (isReadOnly 模式, 未作答)
24. `"得分: %d/%d"` — Text type=secondary (isReadOnly 模式)
25. `"A." / "B." / "C." / "D."` — Radio / Checkbox option 前缀
26. `"确认提交"` — Modal title
27. `"您确定要提交答卷吗？"` — Modal content text
28. `"已作答: %d / %d 题"` — Modal content text
29. `"未作答: %d 题"` — Modal content text
30. `"剩余时间: %s"` — Modal content text (条件: remainingSeconds > 0)
31. `"提交后无法修改答案！"` — Modal content text (type=warning)
32. `"确认提交"` — Modal okText
33. `"继续答题"` — Modal cancelText
34. `"提示"` — Warning Modal title
35. `"仍要提交"` — Warning Modal okText
36. `"继续答题"` — Warning Modal cancelText
37. `"还有 %d 道题未作答，确定提交吗？"` — Warning Modal content text
38. `"考试时间到，自动提交！"` — message.warning (自动交卷)
39. `"提交成功"` — message.success (交卷成功)
40. `"提交失败: %s"` — message.error (交卷失败)
41. `"您有未提交的答案，确定离开吗？"` — beforeunload 提示
42. `"加载试卷失败"` — error fallback message
43. `"返回考试中心"` — EmptyState actionText (错误)
44. `"考试不存在"` — EmptyState description
45. `"返回考试中心"` — EmptyState actionText (考试不存在)

**总计: 45 条文字**

### Interactive Elements

1. **Radio.Group**: 单选题 (CHOICE) — value=answer, onChange=handleAnswerChange, disabled=isReadOnly
2. **Radio**: `"正确"` / `"错误"` — 判断题 (JUDGE), onChange=handleAnswerChange, disabled=isReadOnly
3. **Checkbox.Group**: 多选题 (MULTIPLE_CHOICE) — value=answer[], disabled=isReadOnly
4. **Checkbox**: 每个多选题选项 — onChange=handleCheckboxToggle
5. **Input**: 填空题 (FILL_BLANK) — placeholder=`"请输入答案..."`, onChange=handleAnswerChange, disabled=isReadOnly, maxWidth=400
6. **TextArea**: 解答题 (ESSAY/SUBJECTIVE) — placeholder=`"请输入你的解答..."`, onChange=handleAnswerChange, disabled=isReadOnly, rows=6
7. **Button (导航网格)**: 题目编号按钮 — size=small, type=(current? primary : answered? default : dashed), onClick=navigateToQuestion(idx), Tooltip=`"第%d题"`
8. **Button**: `"上一题"` — icon=ArrowLeftOutlined, onClick→prev, disabled=(currentIndex === 0)
9. **Button**: `"下一题"` — type=primary, icon=ArrowRightOutlined, onClick→next, disabled=(currentIndex >= totalQuestions-1)
10. **Button**: `"提交答卷"` — type=primary, block, icon=SendOutlined, size=large, onClick=handleSubmit, loading=submitting — 仅 !isReadOnly
11. **Button**: `"查看成绩详情"` — block, onClick→navigate(`/student/grades/${examId}`) — 仅 isReadOnly
12. **Modal (确认提交)**: title=`"确认提交"`, onOk=confirmSubmit, onCancel→close, okText=`"确认提交"`, cancelText=`"继续答题"`, okButtonProps={danger:true}
13. **Modal (未答警告)**: title=`"提示"`, onOk→关闭警告+打开提交确认, onCancel→关闭, okText=`"仍要提交"`, cancelText=`"继续答题"`

**总计: 13 个交互**

### Tables

无

### Modals/Dialogs

1. **Modal: "确认提交"**
   - title: `"确认提交"`
   - okText: `"确认提交"`
   - cancelText: `"继续答题"`
   - okButtonProps: { danger: true }
   - Content: `"您确定要提交答卷吗？"`, 已作答/未作答统计, 剩余时间(条件), `"提交后无法修改答案！"`
   - onOk: confirmSubmit
   - onCancel: close

2. **Modal: "提示" (未答警告)**
   - title: `"提示"`
   - okText: `"仍要提交"`
   - cancelText: `"继续答题"`
   - Content: WarningOutlined icon + `"还有 %d 道题未作答，确定提交吗？"`
   - onOk: close warning + open submit modal
   - onCancel: close

### Conditional States

1. **Loading**: `<Loading />` 组件
2. **Error**: `<EmptyState description={error} actionText="返回考试中心" onAction>`
3. **Empty (no exam)**: `<EmptyState description="考试不存在" actionText="返回考试中心" onAction>`
4. **Read-only mode (已提交/已批改)**: isReadOnly=true, 显示正确答案/得分, 隐藏作答控件
5. **Timer warning** (< 5 min): 黄色背景 (#fffbe6) + 黄色倒计时文字
6. **Timer danger** (< 1 min): 红色背景 (#fff2f0) + 红色倒计时文字
7. **Saving indicator**: `"自动保存中..."` (saving === true)
8. **Submit/unsubmit states**: 提交答卷按钮 vs 查看成绩详情按钮

---

## 9. Grades — 成绩中心

**文件**: `/frontend/src/pages/student/Grades.jsx`
**路由**: `/student/grades`

### Display Texts (所有带字的)

1. `"成绩中心"` — PageHeader title
2. `"View your exam results and performance"` — PageHeader subtitle
3. `"已批改考试"` — Statistic title (prefix=FileTextOutlined)
4. `"平均分"` — Statistic title
5. `"分"` — Statistic suffix (平均分/最高分/最低分)
6. `"最高分"` — Statistic title
7. `"最低分"` — Statistic title
8. `"考试名称"` — Table column title (含 FileTextOutlined icon)
9. `"未命名考试"` — fallback text
10. `"课程"` — Table column title
11. `"得分"` — Table column title
12. `"批改中"` — Tag (score 为 null/undefined)
13. `"正确率"` — Table column title
14. `"提交时间"` — Table column title
15. `"批改时间"` — Table column title
16. `"操作"` — Table column title
17. `"详情"` — Button text (type=primary, size=small, icon=EyeOutlined)
18. `"共 %d 场考试"` — pagination showTotal
19. `"暂无成绩数据"` — EmptyState description

**总计: 19 条文字**

### Interactive Elements

1. **a (clickable)**: 考试名称 — onClick → navigate(`/student/grades/${record.examId}`) (含 FileTextOutlined icon)
2. **Button**: `"详情"` — type=primary, size=small, icon=EyeOutlined, onClick → navigate(`/student/grades/${record.examId}`)

**总计: 2 个交互**

### Tables

1. **Table: 成绩列表**
   - dataSource: grades
   - columns: 考试名称(clickable + icon), 课程, 得分(/总分 / 批改中 Tag), 正确率(Progress bar), 提交时间, 批改时间, 操作(详情)
   - loading: loading
   - pagination: pageSize=10, showSizeChanger, showTotal=`"共 %d 场考试"`
   - rowKey: examId || id
   - locale.emptyText: EmptyState `"暂无成绩数据"`

### Modals/Dialogs

无

### Conditional States

1. **Loading**: 表格 loading 状态
2. **Empty**: EmptyState `"暂无成绩数据"`
3. **Stats overview**: 条件渲染 (stats !== null) — 显示已批改考试数/平均分/最高分/最低分四个 Statistic Card
4. **得分列**: score 存在则显示分数/总分, 否则显示 `"批改中"` Tag

---

## 10. GradeDetail — 成绩详情

**文件**: `/frontend/src/pages/student/GradeDetail.jsx`
**路由**: `/student/grades/:examId`

### Display Texts (所有带字的)

1. `"成绩详情"` — PageHeader title fallback (gradeDetail.examName)
2. `"返回成绩中心"` — PageHeader extra Button (icon=ArrowLeftOutlined)
3. `"考试名称"` — Descriptions.Item label
4. `"课程"` — Descriptions.Item label
5. `"提交时间"` — Descriptions.Item label
6. `"批改时间"` — Descriptions.Item label
7. `"题目总数"` — Descriptions.Item label
8. `"正确/错误"` — Descriptions.Item label
9. `"主观题"` — Descriptions.Item label
10. `"%d 题"` — 主观题数量
11. `"排名"` — Descriptions.Item label
12. `"题目详情"` — Card title
13. `"#"` — Table column title (序号)
14. `"题目内容"` — Table column title
15. `"类型"` — Table column title
16. `"选择题"` — typeMap CHOICE
17. `"判断题"` — typeMap JUDGE
18. `"填空题"` — typeMap FILL_BLANK
19. `"解答题"` — typeMap ESSAY
20. `"主观题"` — typeMap SUBJECTIVE
21. `"多选题"` — typeMap MULTIPLE_CHOICE
22. `"未知"` — typeMap fallback
23. `"你的答案"` — Table column title
24. `"未作答"` — empty answer fallback
25. `"正确答案"` — Table column title
26. `"-"` — 主观题正确答案显示 / fallback
27. `"结果"` — Table column title
28. `"得分"` — Table column title
29. `"AI批注"` — Table column title
30. `"AI评分: %d"` — Tooltip title (AI批注 icon)
31. `"教师评语"` — Table column title
32. `"操作"` — Table column title
33. `"练习"` — Button text (type=link, size=small)
34. `"题目："` — expandedRowRender label (Text strong)
35. `"AI评语："` — Alert message (AI批注 Alert)
36. `"教师评语："` — Alert message (教师评语 Alert)
37. `"加载成绩详情失败"` — error fallback message
38. `"返回成绩中心"` — EmptyState actionText (error / no data)
39. `"暂无成绩数据"` — EmptyState description (no gradeDetail)
40. `"暂无题目详情"` — EmptyState description (questions 为空)

**总计: 40 条文字**

### Interactive Elements

1. **Button**: `"返回成绩中心"` — icon=ArrowLeftOutlined, onClick → navigate(`/student/grades`)
2. **Tooltip**: 题目内容列 — title=完整题目文字 (text || record.questionText || record.stem)
3. **Tooltip**: AI批注 icon (RobotOutlined) — title=record.aiComment 或 `"AI评分: %d"`
4. **Tooltip**: 教师评语 icon (MessageOutlined) — title=record.teacherComment
5. **Button**: `"练习"` — type=link, size=small, onClick → navigate(`/student/practice-assistant?examId=${examId}&questionId=${id}`)

**总计: 5 个交互**

### Tables

1. **Table: 题目详情**
   - dataSource: questions
   - columns: #(index), 题目内容(tooltip), 类型(Tag), 你的答案, 正确答案, 结果(CheckCircle/CloseCircle icon), 得分, AI批注(Tooltip+RobotOutlined), 教师评语(Tooltip+MessageOutlined), 操作(练习)
   - pagination: false
   - size: middle
   - rowKey: questionId || id
   - expandable: expandedRowRender 含 `"题目："` + AI评语 Alert(type=info) + 教师评语 Alert(type=success)
   - emptyState: EmptyState `"暂无题目详情"`

### Modals/Dialogs

无

### Conditional States

1. **Loading**: `<Loading />` 组件
2. **Error**: `<EmptyState description={error} actionText="返回成绩中心" />`
3. **Empty (no grade)**: `<EmptyState description="暂无成绩数据" actionText="返回成绩中心" />`
4. **Empty (no questions)**: `<EmptyState description="暂无题目详情" />`
5. **Score color**: pct >= 80? green : pct >= 60? yellow : red
6. **主观题**: 正确答案列显示 `"-"`, 结果列显示 `"-"`
7. **AI评语/教师评语**: 有条件显示 Alert (expanded row)

---

## 11. WrongQuestions — 错题本

**文件**: `/frontend/src/pages/student/WrongQuestions.jsx`
**路由**: `/student/wrong-questions`

### Display Texts (所有带字的)

1. `"错题本"` — PageHeader title
2. `"Review and practice wrong questions"` — PageHeader subtitle
3. `"按课程筛选"` — Select placeholder
4. `"按考试筛选"` — Select placeholder
5. `"按题型筛选"` — Select placeholder
6. `"选择题"` — Select.Option (value=CHOICE)
7. `"判断题"` — Select.Option (value=JUDGE)
8. `"填空题"` — Select.Option (value=FILL_BLANK)
9. `"解答题"` — Select.Option (value=ESSAY)
10. `"多选题"` — Select.Option (value=MULTIPLE_CHOICE)
11. `"刷新"` — Button (icon=ReloadOutlined)
12. `"题目"` — Table column title
13. `"题目内容"` — fallback
14. `"类型"` — Table column title
15. `"选择题"` — typeMap CHOICE
16. `"判断题"` — typeMap JUDGE
17. `"填空题"` — typeMap FILL_BLANK
18. `"解答题"` — typeMap ESSAY
19. `"主观题"` — typeMap SUBJECTIVE
20. `"多选题"` — typeMap MULTIPLE_CHOICE
21. `"未知"` — typeMap fallback
22. `"我的答案"` — Table column title
23. `"未作答"` — empty answer fallback
24. `"正确答案"` — Table column title
25. `"错误次数"` — Table column title
26. `"%d 次"` — errorCount Tag text
27. `"掌握状态"` — Table column title
28. `"已掌握"` — Tag (icon=CheckCircleOutlined, color=success)
29. `"需强化"` — Tag (icon=ReloadOutlined, color=warning)
30. `"需重点复习"` — Tag (color=red, errorCount >= 3)
31. `"待复习"` — Tag (color=default, 默认)
32. `"所属考试"` — Table column title
33. `"错题时间"` — Table column title
34. `"操作"` — Table column title
35. `"重做"` — Button (type=primary, size=small, icon=ReloadOutlined)
36. `"AI练习分析"` — Tooltip title (icon button)
37. `"共 %d 道错题"` — pagination showTotal
38. `"暂无错题，继续保持！"` — Empty description
39. `"错题重做"` — Modal title
40. `"题目："` — Retry modal label (Text strong)
41. `"正确"` — Radio (JUDGE 选项)
42. `"错误"` — Radio (JUDGE 选项)
43. `"请输入答案"` — Input placeholder (FILL_BLANK)
44. `"请输入你的解答"` — TextArea placeholder (ESSAY/SUBJECTIVE)
45. `"取消"` — Button
46. `"提交答案"` — Button (type=primary, loading=retrying)
47. `"回答正确！"` — Result title (success)
48. `"回答错误"` — Result title (error)
49. `"你已经掌握了这道题"` — Result subtitle (success)
50. `"正确答案: %s"` — Result subtitle (error)
51. `"关闭"` — Button
52. `"再试一次"` — Button (type=primary)
53. `"已提交重做"` — message.success
54. `"重做提交失败: %s"` — message.error

**总计: 54 条文字**

### Interactive Elements

1. **Select**: placeholder=`"按课程筛选"` — value=filterCourse, onChange=setFilterCourse, allowClear, 动态 options (courseName)
2. **Select**: placeholder=`"按考试筛选"` — value=filterExam, onChange=setFilterExam, allowClear, disabled=(!filterCourse), 动态 options (examName/title)
3. **Select**: placeholder=`"按题型筛选"` — value=filterType, onChange=setFilterType, allowClear, 固定 options: [选择题, 判断题, 填空题, 解答题, 多选题]
4. **Button**: `"刷新"` — icon=ReloadOutlined, onClick=fetchWrongQuestions
5. **Tooltip**: 题目列 — title=完整题目文字
6. **Button**: `"重做"` — type=primary, size=small, icon=ReloadOutlined, onClick=openRetryModal(record)
7. **Tooltip**: AI练习分析 icon button — title=`"AI练习分析"`
8. **Button (icon only)**: AI练习分析 — icon=RobotOutlined, size=small, onClick→navigate to practice-assistant
9. **Modal (错题重做)**: title=`"错题重做"`, open=retryModalOpen, onCancel=closeRetryModal, footer=null, width=600
   - **Radio.Group**: 单选题重做 (CHOICE)
   - **Radio**: 判断题重做 — `"正确"` / `"错误"`
   - **Input**: 填空题重做 — placeholder=`"请输入答案"`
   - **TextArea**: 解答题重做 — placeholder=`"请输入你的解答"`, rows=4
   - **Button**: `"取消"` — onClick=closeRetryModal
   - **Button**: `"提交答案"` — type=primary, onClick=handleRetry, loading=retrying
10. **Result (重做结果)**:
    - status: success / error
    - **Button**: `"关闭"` — onClick=closeRetryModal
    - **Button**: `"再试一次"` — type=primary, onClick→重置 retry (仅回答错误时显示)

**总计: 10 个交互** (含 Modal 内多个控件)

### Tables

1. **Table: 错题列表**
   - dataSource: questions
   - columns: 题目(tooltip), 类型(Tag), 我的答案, 正确答案, 错误次数(Tag color), 掌握状态(Tag), 所属考试, 错题时间, 操作(重做 + AI练习分析)
   - loading: loading
   - pagination: pageSize=10, showSizeChanger, showTotal=`"共 %d 道错题"`
   - rowKey: questionId || id
   - locale.emptyText: Empty 含 `"暂无错题，继续保持！"`

### Modals/Dialogs

1. **Modal: "错题重做"**
   - title: `"错题重做"`
   - width: 600
   - footer: null
   - onCancel: closeRetryModal
   - States:
     - 重做前: 题目展示 + 题型对应输入控件 + 取消/提交答案按钮
     - 重做后: Result 组件 (成功/失败) + 关闭/再试一次按钮

### Conditional States

1. **Loading**: 表格 loading 状态
2. **Empty**: Empty 组件 `"暂无错题，继续保持！"`
3. **Exam Select disabled**: 未选课程时禁用
4. **掌握状态 Tag**: 根据 masteryStatus / errorCount 条件渲染四种不同 Tag
5. **错误次数 Tag 颜色**: >=3 red, >=2 orange, 其他 blue
6. **Retry modal**: 两个阶段 (答题→结果)

---

## 12. Messages — 消息中心

**文件**: `/frontend/src/pages/student/Messages.jsx`
**路由**: `/student/messages`

### Display Texts (所有带字的)

1. `"消息中心"` — PageHeader title
2. `"%d 条未读"` — PageHeader subtitle (unreadCount > 0)
3. `"全部已读"` — PageHeader subtitle (unreadCount === 0)
4. `"全部"` — Tab label (含 Badge count=unreadCount)
5. `"系统公告"` — CATEGORY_CONFIG.ANNOUNCEMENT.label (icon=BellOutlined, color=blue)
6. `"考试提醒"` — CATEGORY_CONFIG.EXAM_REMINDER.label (icon=ClockCircleOutlined, color=orange)
7. `"批改反馈"` — CATEGORY_CONFIG.FEEDBACK.label (icon=FileTextOutlined, color=green)
8. `"消息"` — CATEGORY_CONFIG.CHAT.label (icon=MessageOutlined, color=purple)
9. `"其他"` — CATEGORY_CONFIG fallback label
10. `"暂无消息"` — Empty description (列表为空)
11. `"标为已读"` — Button (size=small, icon=CheckOutlined)
12. `"暂无内容"` — content/body fallback
13. `"查看附件"` — a link (target=_blank, rel=noopener noreferrer)
14. `"课程: %s"` — course name display
15. `"请选择一条消息查看"` — Empty description (右侧无选中消息)
16. `"已标记为已读"` — message.success

**总计: 16 条文字**

### Interactive Elements

1. **Tabs**: 分类筛选 — activeKey=activeCategory, onChange=setActiveCategory
   - Tab items: [全部(含Badge), 系统公告, 考试提醒, 批改反馈, 消息]
2. **List.Item (消息列表)**: 每条消息 — onClick=handleSelectMessage(item)
   - 点击后自动标记已读 (if unread)
   - 视觉反馈: 选中蓝色背景, 未读蓝色左边框, Badge dot
3. **Button**: `"标为已读"` — size=small, icon=CheckOutlined, loading=marking, onClick=handleMarkAsRead(selectedMessage) — 仅消息未读时显示
4. **a (link)**: `"查看附件"` — href=selectedMessage.attachmentUrl, target=_blank, rel=noopener noreferrer — 仅 attachmentUrl 存在时显示

**总计: 4 个交互**

### Modals/Dialogs

无

### Conditional States

1. **Loading**: `<Spin />` 居中 (loading === true)
2. **Empty (列表)**: `<Empty description="暂无消息" />` (messages.length === 0)
3. **No message selected (右侧)**: `<Empty description="请选择一条消息查看" />` (!selectedMessage)
4. **Message detail (右侧)**: Card 含 title + category tag + time + content + 附件链接(条件)
5. **未读状态**: 列表项左边框蓝色 + Badge dot + title bold
6. **选中状态**: 列表项蓝色背景 (#e6f4ff)
7. **标为已读按钮**: 仅消息未读时显示

---

## 汇总统计

| 页面 | Display Texts | Interactive Elements | Tables | Modals |
|------|:-----------:|:------------------:|:------:|:------:|
| 1. Dashboard | 33 | 4 | 2 | 0 |
| 2. CourseCenter | 29 | 10 | 2 | 0 |
| 3. CourseDetail | 26 | 3 | 1 | 0 |
| 4. KnowledgeGraph | 18 | 3 | 0 | 0 |
| 5. AIAssistant | 18 | 5 | 0 | 0 |
| 6. PracticeAssistant | 22 | 6 | 0 | 0 |
| 7. ExamHall | 23 | 4 | 1 | 0 |
| 8. ExamTaking | 45 | 13 | 0 | 2 |
| 9. Grades | 19 | 2 | 1 | 0 |
| 10. GradeDetail | 40 | 5 | 1 | 0 |
| 11. WrongQuestions | 54 | 10 | 1 | 1 |
| 12. Messages | 16 | 4 | 0 | 0 |
| **总计** | **343** | **69** | **9** | **3** |
