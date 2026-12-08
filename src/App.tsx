import Privacy from './pages/Privacy';
import Home from './pages/Home';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import RegisterSchool from './pages/RegisterSchool';
import SchoolDetail from './pages/SchoolDetail';
import TeacherDashboard from './pages/TeacherDashboard';
import TimetablePage from './pages/TimetablePage';
import ProtectedRoute from './components/ProtectedRoute';
import StudentDashboard from './pages/StudentDashboard';
import ParentDashboard from './pages/ParentDashboard';
import ClassDetail from './pages/ClassDetail';
import ClassResults from './pages/ClassResults';
import ReportCards from './pages/ReportCards';
import TeachingToday from './pages/TeachingToday';
import Fees from './pages/Fees';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register-school" element={<RegisterSchool />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/students"
          element={
            <ProtectedRoute>
              <Students />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teachers"
          element={
            <ProtectedRoute>
              <Teachers />
            </ProtectedRoute>
          }
        />
        <Route
  path="/parent-dashboard"
  element={
    <ProtectedRoute>
      <ParentDashboard />
    </ProtectedRoute>
  }
/>
        <Route
          path="/schools/:id"
          element={
            <ProtectedRoute>
              <SchoolDetail />
            </ProtectedRoute>
          }
        />
                <Route
          path="/fees"
          element={
            <ProtectedRoute>
              <Fees />
            </ProtectedRoute>
          }
        />

                      <Route
          path="/classes/:id/report-cards"
          element={
            <ProtectedRoute>
              <ReportCards />
            </ProtectedRoute>
          }
        />  

                <Route
          path="/teaching"
          element={
            <ProtectedRoute>
              <TeachingToday />
            </ProtectedRoute>
          }
        />
                <Route
          path="/classes/:id/results"
          element={
            <ProtectedRoute>
              <ClassResults />
            </ProtectedRoute>
          }
        />
        <Route
          path="/classes/:id"
          element={
            <ProtectedRoute>
              <ClassDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher-dashboard"
          element={
            <ProtectedRoute>
              <TeacherDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/timetable"
          element={
            <ProtectedRoute>
              <TimetablePage />
            </ProtectedRoute>
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
  path="/student-dashboard"
  element={
    <ProtectedRoute>
      <StudentDashboard />
    </ProtectedRoute>
  }
/>
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/" element={<Home />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;