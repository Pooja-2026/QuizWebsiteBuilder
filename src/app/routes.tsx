import { createBrowserRouter, Navigate } from 'react-router';
import { LoginPage } from '@/app/pages/LoginPage';
import { AdminLoginPage } from '@/app/pages/AdminLoginPage';
import { RegisterPage } from '@/app/pages/RegisterPage';
import { DashboardPage } from '@/app/pages/DashboardPage';
import { QuizPage } from '@/app/pages/QuizPage';
import { ResultPage } from '@/app/pages/ResultPage';
import { ForgotPasswordPage } from '@/app/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/app/pages/ResetPasswordPage';
import { AdminDashboardPage } from '@/app/pages/AdminDashboardPage';
import { ProtectedRoute, AdminRoute } from '@/app/components/auth/AuthRoutes';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/login',
    Component: LoginPage,
  },
  {
    path: '/admin/login',
    Component: AdminLoginPage,
  },
  {
    path: '/register',
    Component: RegisterPage,
  },
  {
    path: '/forgot-password',
    Component: ForgotPasswordPage,
  },
  {
    path: '/reset-password',
    Component: ResetPasswordPage,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/dashboard',
        Component: DashboardPage,
      },
      {
        path: '/quiz/:categoryId',
        Component: QuizPage,
      },
      {
        path: '/result/:resultId',
        Component: ResultPage,
      },
    ],
  },
  {
    element: <AdminRoute />,
    children: [
      {
        path: '/admin',
        Component: AdminDashboardPage,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
]);
