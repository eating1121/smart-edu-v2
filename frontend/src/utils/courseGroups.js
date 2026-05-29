const GROUPS_KEY_PREFIX = 'smartedu_course_groups_';

export function loadCourseGroups(courseId) {
  try {
    const raw = localStorage.getItem(`${GROUPS_KEY_PREFIX}${courseId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCourseGroups(courseId, groups) {
  localStorage.setItem(`${GROUPS_KEY_PREFIX}${courseId}`, JSON.stringify(groups));
}

export const TEACHING_STRATEGIES = [
  { value: 'innovation', label: '创新探索 - 鼓励创新思维和深度学习' },
  { value: 'practice', label: '实践导向 - 注重动手能力和项目实践' },
  { value: 'theory', label: '理论夯实 - 强化基础概念和知识体系' },
  { value: 'collaboration', label: '协作学习 - 促进团队合作与交流' },
];
