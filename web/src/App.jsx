/*
Copyright (C) 2025 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/

import React, { lazy, Suspense, useContext, useMemo } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import Loading from './components/common/ui/Loading';
import User from './pages/User';
import { AuthRedirect, PrivateRoute, AdminRoute, RootRoute } from './helpers';
import RegisterForm from './components/auth/RegisterForm';
import LoginForm from './components/auth/LoginForm';
import NotFound from './pages/NotFound';
import Forbidden from './pages/Forbidden';
import Setting from './pages/Setting';
import { StatusContext } from './context/Status';

import PasswordResetForm from './components/auth/PasswordResetForm';
import PasswordResetConfirm from './components/auth/PasswordResetConfirm';
import Channel from './pages/Channel';
import Token from './pages/Token';
import Redemption from './pages/Redemption';
import TopUp from './pages/TopUp';
import Log from './pages/Log';
import Chat from './pages/Chat';
import Chat2Link from './pages/Chat2Link';
import Midjourney from './pages/Midjourney';
import Pricing from './pages/Pricing';
import Task from './pages/Task';
import ModelPage from './pages/Model';
import ModelDeploymentPage from './pages/ModelDeployment';
import Playground from './pages/Playground';
import Subscription from './pages/Subscription';
import OAuth2Callback from './components/auth/OAuth2Callback';
import PersonalSetting from './components/settings/PersonalSetting';
import Setup from './pages/Setup';
import SetupCheck from './components/layout/SetupCheck';

const Home = lazy(() => import('./pages/Home'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const About = lazy(() => import('./pages/About'));
const UserAgreement = lazy(() => import('./pages/UserAgreement'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));

function DynamicOAuth2Callback() {
  const { provider } = useParams();
  return <OAuth2Callback type={provider} />;
}

function App() {
  const location = useLocation();
  const [statusState] = useContext(StatusContext);

  // 获取模型广场权限配置
  const pricingRequireAuth = useMemo(() => {
    const headerNavModulesConfig = statusState?.status?.HeaderNavModules;
    if (headerNavModulesConfig) {
      try {
        const modules = JSON.parse(headerNavModulesConfig);

        // 处理向后兼容性：如果pricing是boolean，默认不需要登录
        if (typeof modules.pricing === 'boolean') {
          return false; // 默认不需要登录鉴权
        }

        // 如果是对象格式，使用requireAuth配置
        return modules.pricing?.requireAuth === true;
      } catch (error) {
        console.error('解析顶栏模块配置失败:', error);
        return false; // 默认不需要登录
      }
    }
    return false; // 默认不需要登录
  }, [statusState?.status?.HeaderNavModules]);

  return (
    <SetupCheck>
      <Routes>
        <Route
          path='/'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/setup'
          element={
            <Suspense fallback={<Loading></Loading>} key={location.pathname}>
              <Setup />
            </Suspense>
          }
        />
        <Route path='/forbidden' element={<Forbidden />} />
        <Route
          path='/console/models'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/console/deployment'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/console/subscription'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/console/channel'
          element={
            <AdminRoute>
              <Channel />
            </AdminRoute>
          }
        />
        <Route
          path='/console/token'
          element={
            <AdminRoute>
              <Token />
            </AdminRoute>
          }
        />
        <Route
          path='/console/playground'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/console/redemption'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/console/user'
          element={
            <AdminRoute>
              <User />
            </AdminRoute>
          }
        />
        <Route
          path='/user/reset'
          element={<Navigate to='/login' replace />}
        />
        <Route
          path='/login'
          element={
            <Suspense fallback={<Loading></Loading>} key={location.pathname}>
              <AuthRedirect>
                <LoginForm />
              </AuthRedirect>
            </Suspense>
          }
        />
        <Route
          path='/register'
          element={<Navigate to='/login' replace />}
        />
        <Route
          path='/reset'
          element={<Navigate to='/login' replace />}
        />
        <Route
          path='/oauth/github'
          element={<Navigate to='/login' replace />}
        />
        <Route
          path='/oauth/discord'
          element={<Navigate to='/login' replace />}
        />
        <Route
          path='/oauth/oidc'
          element={<Navigate to='/login' replace />}
        />
        <Route
          path='/oauth/linuxdo'
          element={<Navigate to='/login' replace />}
        />
        <Route
          path='/oauth/:provider'
          element={<Navigate to='/login' replace />}
        />
        <Route
          path='/console/setting'
          element={
            <RootRoute>
              <Setting />
            </RootRoute>
          }
        />
        <Route
          path='/setting'
          element={<Navigate to='/console/setting' replace />}
        />
        <Route
          path='/console/personal'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/console/topup'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/console/log'
          element={
            <AdminRoute>
              <Log />
            </AdminRoute>
          }
        />
        <Route
          path='/console'
          element={
            <AdminRoute>
              <Suspense fallback={<Loading></Loading>} key={location.pathname}>
                <Dashboard />
              </Suspense>
            </AdminRoute>
          }
        />
        <Route
          path='/console/midjourney'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/console/task'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/pricing'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/about'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/user-agreement'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/privacy-policy'
          element={<Navigate to='/console' replace />}
        />
        <Route
          path='/console/chat/:id?'
          element={<Navigate to='/console' replace />}
        />
        {/* 方便使用chat2link直接跳转聊天... */}
        <Route
          path='/chat2link'
          element={<Navigate to='/console' replace />}
        />
        <Route path='*' element={<NotFound />} />
      </Routes>
    </SetupCheck>
  );
}

export default App;
