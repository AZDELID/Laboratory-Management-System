import { createBrowserRouter } from 'react-router-dom';
import { Login } from './components/Login';
import { MainDashboard } from './components/MainDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentDashboard } from './components/StudentDashboard';
import { DirectorDashboard } from './components/DirectorDashboard';
import { SupportDashboard } from './components/SupportDashboard';
import { NotFound } from './components/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Login />,
  },
  {
    path: '/dashboard',
    element: <MainDashboard />,
  },
  {
    path: '/admin',
    element: <AdminDashboard />,
  },
  {
    path: '/teacher',
    element: <TeacherDashboard />,
  },
  {
    path: '/student-reservation',
    element: <StudentDashboard />,
  },
  {
    path: '/student-notifications',
    element: <StudentDashboard />,
  },
  {
    path: '/director',
    element: <DirectorDashboard />,
  },
  {
    path: '/support',
    element: <SupportDashboard />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
]);