import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";
import Homepage from "./pages/Homepage";
import Login from "./auth/Login";
import Register from "./auth/Register";

// Student Pages
import StudentDashboard from "./pages/student/Dashboard";
import StudentCourses from "./pages/student/Courses";
import StudentExams from "./pages/student/Exams";
import ExamRoom from "./pages/student/ExamRoom";
import StudentSettings from "./pages/student/Settings";
import StudentActivation from "./pages/student/Activation";
import AIAssistant from "./pages/AIAssistant";

// Teacher Pages
import TeacherDashboard from "./pages/teacher/Dashboard";
import TeacherCourses from "./pages/teacher/Courses";
import TeacherUsers from "./pages/teacher/Users";
import TeacherGrading from "./pages/teacher/Grading";
import TeacherExams from "./pages/teacher/Exams"; 
import TeacherSystemSettings from "./pages/teacher/SystemSettings";
import TeacherPayments from "./pages/teacher/Payments";
import AcademicHub from "./pages/AcademicHub";
import FloatingAssistant from "./components/FloatingAssistant";

import { LayoutDashboard, BookOpen, Award, Users, FileText, Settings2, CreditCard, Sparkles, Bell, CalendarDays } from 'lucide-react';

const studentNav = [
  { path: '/student', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/student/courses', label: 'My Courses', icon: BookOpen },
  { path: '/student/exams', label: 'Exams', icon: Award },
  { path: '/student/hub', label: 'Updates & Calendar', icon: Bell },
  { path: '/student/activation', label: 'Payments', icon: CreditCard },
  { path: '/student/ai', label: 'Hanna AI', icon: Sparkles },
];

const teacherNav = [
  { path: '/teacher', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/teacher/courses', label: 'Courses', icon: BookOpen },
  { path: '/teacher/exams', label: 'Exams', icon: Award },
  { path: '/teacher/hub', label: 'Classroom Hub', icon: CalendarDays },
  { path: '/teacher/users', label: 'Users', icon: Users },
  { path: '/teacher/grading', label: 'Grading', icon: FileText },
  { path: '/teacher/payments', label: 'Payments', icon: CreditCard },
  { path: '/teacher/system-settings', label: 'System Settings', icon: Settings2 },
  { path: '/teacher/ai', label: 'Hanna AI', icon: Sparkles },
];

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Routes */}
        <Route path="/student" element={<DashboardLayout role="student" navItems={studentNav} />}>
          <Route index element={<StudentDashboard />} />
          <Route path="courses" element={<StudentCourses />} />
          <Route path="exams" element={<StudentExams />} />
          <Route path="hub" element={<AcademicHub role="student" />} />
          <Route path="activation" element={<StudentActivation />} />
          <Route path="/student/exam-room" element={<ExamRoom />} />
          <Route path="settings" element={<StudentSettings />} />
          <Route path="ai" element={<AIAssistant role="student" />} />
        </Route>

        {/* Teacher Routes */}
        <Route path="/teacher" element={<DashboardLayout role="teacher" navItems={teacherNav} />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="courses" element={<TeacherCourses />} />
          <Route path="exams" element={<TeacherExams />} />
          <Route path="hub" element={<AcademicHub role="teacher" />} />
          <Route path="users" element={<TeacherUsers />} />
          <Route path="grading" element={<TeacherGrading />} />
          <Route path="payments" element={<TeacherPayments />} />
          <Route path="system-settings" element={<TeacherSystemSettings />} />
          <Route path="settings" element={<StudentSettings />} /> {/* Reusing settings */}
          <Route path="ai" element={<AIAssistant role="teacher" />} />
        </Route>
      </Routes>
      <FloatingAssistant />
    </BrowserRouter>
  );
}

export default App;