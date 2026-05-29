import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import { ROLES } from './utils/constants';
import { useAuth } from './hooks/useAuth';

// Lazy load all pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));

// Teacher pages
const TeacherDashboard = lazy(() => import('./pages/teacher/Dashboard'));
const TeacherAnnouncements = lazy(() => import('./pages/teacher/Announcements'));
const TeacherKnowledgeBase = lazy(() => import('./pages/teacher/KnowledgeBase'));
const TeacherSyllabusGeneration = lazy(() => import('./pages/teacher/SyllabusGeneration'));
const TeacherExamGeneration = lazy(() => import('./pages/teacher/ExamGeneration'));
const TeacherGrading = lazy(() => import('./pages/teacher/Grading'));
const TeacherLearningAnalytics = lazy(() => import('./pages/teacher/LearningAnalytics'));
const TeacherMessages = lazy(() => import('./pages/teacher/Messages'));
const TeacherCourses = lazy(() => import('./pages/teacher/TeacherCourses'));
const CourseEdit = lazy(() => import('./pages/teacher/CourseEdit'));
const ExamManagement = lazy(() => import('./pages/teacher/ExamManagement'));
const TeachingSuggestions = lazy(() => import('./pages/teacher/TeachingSuggestions'));
const NewConversation = lazy(() => import('./pages/teacher/NewConversation'));

// Student pages
const StudentDashboard = lazy(() => import('./pages/student/Dashboard'));
const StudentCourseCenter = lazy(() => import('./pages/student/CourseCenter'));
const StudentCourseDetail = lazy(() => import('./pages/student/CourseDetail'));
const StudentKnowledgeGraph = lazy(() => import('./pages/student/KnowledgeGraph'));
const StudentAIAssistant = lazy(() => import('./pages/student/AIAssistant'));
const StudentPracticeAssistant = lazy(() => import('./pages/student/PracticeAssistant'));
const StudentExamHall = lazy(() => import('./pages/student/ExamHall'));
const StudentExamTaking = lazy(() => import('./pages/student/ExamTaking'));
const StudentGrades = lazy(() => import('./pages/student/Grades'));
const StudentGradeDetail = lazy(() => import('./pages/student/GradeDetail'));
const StudentWrongQuestions = lazy(() => import('./pages/student/WrongQuestions'));
const StudentMessages = lazy(() => import('./pages/student/Messages'));

// Admin pages — new standalone admin panel
const AdminLayoutComponent = lazy(() => import('./pages/admin/AdminLayout'));
const UserManagement = lazy(() => import('./pages/admin/UserManagement'));
const ResourceManagement = lazy(() => import('./pages/admin/ResourceManagement'));
const SystemDashboard = lazy(() => import('./pages/admin/SystemDashboard'));
const ComplianceMonitor = lazy(() => import('./pages/admin/ComplianceMonitor'));
const PromptTemplates = lazy(() => import('./pages/admin/PromptTemplates'));

function LoadingFallback() {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '60vh',
      width: '100%',
    }}>
      <Spin size="large" tip="页面加载中..." />
    </div>
  );
}

function SuspenseWrapper({ children }) {
  return <Suspense fallback={<LoadingFallback />}>{children}</Suspense>;
}

// Root redirect based on role
function RootRedirect() {
  const { isAuthenticated, user, initializing } = useAuth();

  if (initializing) return <LoadingFallback />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  switch (user?.role) {
    case ROLES.TEACHER:
      return <Navigate to="/teacher" replace />;
    case ROLES.STUDENT:
      return <Navigate to="/student" replace />;
    case ROLES.ADMIN:
      return <Navigate to="/admin" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}

export default function App() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<SuspenseWrapper><LoginPage /></SuspenseWrapper>} />
        <Route path="/register" element={<SuspenseWrapper><RegisterPage /></SuspenseWrapper>} />

        {/* Admin routes — standalone layout with own sidebar */}
        <Route path="/admin" element={
          <ProtectedRoute roles={[ROLES.ADMIN]}>
            <SuspenseWrapper><AdminLayoutComponent /></SuspenseWrapper>
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="/admin/users" replace />} />
          <Route path="users" element={<SuspenseWrapper><UserManagement /></SuspenseWrapper>} />
          <Route path="resources" element={<SuspenseWrapper><ResourceManagement /></SuspenseWrapper>} />
          <Route path="dashboard" element={<SuspenseWrapper><SystemDashboard /></SuspenseWrapper>} />
          <Route path="compliance" element={<SuspenseWrapper><ComplianceMonitor /></SuspenseWrapper>} />
          <Route path="prompts" element={<SuspenseWrapper><PromptTemplates /></SuspenseWrapper>} />
        </Route>

        {/* Protected routes with role-based access */}
        <Route
          element={
            <ProtectedRoute roles={[ROLES.TEACHER, ROLES.STUDENT, ROLES.ADMIN]}>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          {/* Teacher routes */}
          <Route
            path="/teacher"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><TeacherDashboard /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/courses"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><TeacherCourses /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/courses/create"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><CourseEdit /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/courses/:courseId/edit"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><CourseEdit /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/knowledge-base"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><TeacherKnowledgeBase /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/syllabus"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><TeacherSyllabusGeneration /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/exams"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><TeacherExamGeneration /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/grading"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><TeacherGrading /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/analytics"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><TeacherLearningAnalytics /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/announcements"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><TeacherAnnouncements /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/exam-management"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><ExamManagement /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/teaching-suggestions"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><TeachingSuggestions /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/messages/new"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><NewConversation /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/messages"
            element={
              <ProtectedRoute roles={[ROLES.TEACHER]}>
                <SuspenseWrapper><TeacherMessages /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />

          {/* Student routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentDashboard /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/courses"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentCourseCenter /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/courses/:courseId"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentCourseDetail /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/courses/:courseId/knowledge-graph"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentKnowledgeGraph /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/ai-assistant"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentAIAssistant /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/practice-assistant"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentPracticeAssistant /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/exams"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentExamHall /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/exams/:examId/take"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentExamTaking /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/grades"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentGrades /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/grades/:examId"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentGradeDetail /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/wrong-questions"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentWrongQuestions /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/messages"
            element={
              <ProtectedRoute roles={[ROLES.STUDENT]}>
                <SuspenseWrapper><StudentMessages /></SuspenseWrapper>
              </ProtectedRoute>
            }
          />

        </Route>

        {/* Root redirect */}
        <Route path="/" element={<RootRedirect />} />

        {/* 404 */}
        <Route
          path="*"
          element={
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100vh',
            }}>
              <h1 style={{ fontSize: 72, color: '#1677ff', margin: 0 }}>404</h1>
              <p style={{ fontSize: 18, color: '#666' }}>页面不存在</p>
              <a href="/" style={{ marginTop: 16 }}>返回首页</a>
            </div>
          }
        />
      </Routes>
    </Suspense>
  );
}
// hmr-test Fri May 29 02:30:43 CST 2026
