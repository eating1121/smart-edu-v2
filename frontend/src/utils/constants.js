export const ROLES = {
  TEACHER: 'TEACHER',
  STUDENT: 'STUDENT',
  ADMIN: 'ADMIN',
};

export const ROLE_LABELS = {
  TEACHER: '教师',
  STUDENT: '学生',
  ADMIN: '管理员',
};

export const EXAM_STATUS = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  GRADED: 'GRADED',
};

export const TASK_STATUS = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
};

export const QUESTION_TYPES = {
  CHOICE: '选择题',
  JUDGE: '判断题',
  FILL_BLANK: '填空题',
  ESSAY: '解答题',
};

export const MASTERY_STATUS = {
  MASTERED: '已掌握',
  NEED_REINFORCE: '需强化',
};

export const ERROR_REPORT_TYPES = {
  NOT_FOUND: '资源不存在',
  VALIDATION: '参数校验失败',
  UNAUTHORIZED: '未授权访问',
  FORBIDDEN: '权限不足',
  SERVER_ERROR: '服务器内部错误',
  RATE_LIMIT: '请求频率超限',
};
