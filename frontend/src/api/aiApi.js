import client from './client';

const aiApi = {
  // ===== Syllabus generation =====

  /**
   * POST /api/v1/ai/syllabus/generate
   */
  generateSyllabus(data) {
    return client.post('/ai/syllabus/generate', data);
  },

  /**
   * GET /api/v1/ai/syllabus/{syllabusId}
   */
  getSyllabus(syllabusId) {
    return client.get(`/ai/syllabus/${syllabusId}`);
  },

  // ===== Exam generation =====

  /**
   * POST /api/v1/ai/exam/generate
   */
  generateExam(data) {
    return client.post('/ai/exam/generate', data);
  },

  /**
   * GET /api/v1/ai/exam/{examId}/preview
   */
  previewExam(examId) {
    return client.get(`/ai/exam/${examId}/preview`);
  },

  // ===== AI Assistant (SSE - use useSSE hook for this) =====

  /**
   * GET /api/v1/ai/assistant/stream (SSE)
   * Use the useSSE hook to connect to this endpoint
   */
  getAssistantStreamUrl(courseId, question) {
    const params = new URLSearchParams({ courseId, question });
    return `/api/v1/ai/assistant/stream?${params}`;
  },

  // ===== Practice assistant =====

  /**
   * POST /api/v1/ai/practice-assistant
   */
  getPracticeAssistant(data) {
    return client.post('/ai/practice-assistant', data);
  },

  // ===== Teaching suggestions =====

  /**
   * POST /api/v1/ai/teaching-suggestion
   */
  generateTeachingSuggestion(courseId) {
    return client.post('/ai/teaching-suggestion', { courseId });
  },

  /**
   * GET /api/v1/ai/teaching-suggestion/{courseId}
   */
  getTeachingSuggestion(courseId) {
    return client.get(`/ai/teaching-suggestion/${courseId}`);
  },
};

export default aiApi;
