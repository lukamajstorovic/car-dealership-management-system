import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { MainLayout, ErrorBoundary, ThemeProvider, AuthValidator } from '@/components';
import { ProtectedRoute } from '@/components/Auth/ProtectedRoute';
import { Dashboard, CarList, CarDetails, AddCar, EditCar, EmployeeList, DealershipList, RegionList, AdminPanel, LoginSessions, SalesDashboard, CreateSale, SalesAnalytics, SalesHistory } from '@/pages';
import { LeaveRequestList } from '@/pages/LeaveRequests/LeaveRequestList';
import { CreateLeaveRequest } from '@/pages/LeaveRequests/CreateLeaveRequest';
import { LeaveRequestDetails } from '@/pages/LeaveRequests/LeaveRequestDetails';
import { QuotaManagement } from '@/pages/Quotas/QuotaManagement';
import { PerformanceDashboard } from '@/pages/Quotas/PerformanceDashboard';
import { AuthPage } from '@/pages/Auth/AuthPage';
import { UserManagement } from '@/pages/UserManagement/UserManagement';
import { Role } from '@/types';
import { ROUTES } from '@/utils/constants';
import './App.css';

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <ErrorBoundary>
          <AuthValidator>
            <Router>
            <Routes>
              {/* Auth route - only accessible when not logged in */}
              <Route 
                path="/auth" 
                element={
                  <ProtectedRoute requireAuth={false}>
                    <AuthPage />
                  </ProtectedRoute>
                } 
              />
              
              {/* Protected routes - require authentication */}
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <MainLayout>
                      <Routes>
                        <Route path={ROUTES.HOME} element={<Dashboard />} />
                        <Route path={ROUTES.CARS} element={<CarList />} />
                        <Route path={ROUTES.CAR_DETAILS} element={<CarDetails />} />
                        <Route 
                          path={ROUTES.ADD_CAR} 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN, Role.SALESPERSON]}>
                              <AddCar />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.EDIT_CAR} 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN, Role.SALESPERSON]}>
                              <EditCar />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.EMPLOYEES} 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN, Role.REGIONAL_MANAGER, Role.DEALERSHIP_MANAGER]}>
                              <EmployeeList />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.DEALERSHIPS} 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN, Role.REGIONAL_MANAGER]}>
                              <DealershipList />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.REGIONS} 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN]}>
                              <RegionList />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.USERS} 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN]}>
                              <UserManagement />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path="/admin" 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN]}>
                              <AdminPanel />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.LOGIN_SESSIONS} 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN]}>
                              <LoginSessions />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.SALES} 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN, Role.SALESPERSON, Role.DEALERSHIP_MANAGER, Role.REGIONAL_MANAGER]}>
                              <SalesDashboard />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.CREATE_SALE} 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN, Role.SALESPERSON]}>
                              <CreateSale />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.SALES_ANALYTICS} 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN, Role.DEALERSHIP_MANAGER, Role.REGIONAL_MANAGER]}>
                              <SalesAnalytics />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.SALES_HISTORY} 
                          element={
                            <ProtectedRoute roles={[Role.ADMIN, Role.SALESPERSON, Role.DEALERSHIP_MANAGER, Role.REGIONAL_MANAGER]}>
                              <SalesHistory />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.LEAVE_REQUESTS} 
                          element={
                            <ProtectedRoute>
                              <LeaveRequestList />
                            </ProtectedRoute>
                          } 
                        />
                        <Route 
                          path={ROUTES.CREATE_LEAVE_REQUEST} 
                          element={
                            <ProtectedRoute>
                              <CreateLeaveRequest />
                            </ProtectedRoute>
                          } 
                        />
                        <Route
                          path={ROUTES.LEAVE_REQUEST_DETAILS}
                          element={
                            <ProtectedRoute>
                              <LeaveRequestDetails />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path={ROUTES.QUOTA_MANAGEMENT}
                          element={
                            <ProtectedRoute roles={[Role.ADMIN, Role.REGIONAL_MANAGER, Role.DEALERSHIP_MANAGER]}>
                              <QuotaManagement />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path={ROUTES.QUOTA_PERFORMANCE}
                          element={
                            <ProtectedRoute roles={[Role.ADMIN, Role.REGIONAL_MANAGER, Role.DEALERSHIP_MANAGER]}>
                              <PerformanceDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
                      </Routes>
                    </MainLayout>
                  </ProtectedRoute>
                }
              />
            </Routes>
            </Router>
          </AuthValidator>
        </ErrorBoundary>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
