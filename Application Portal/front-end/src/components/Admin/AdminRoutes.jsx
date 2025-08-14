import { Routes, Route, Navigate } from "react-router-dom"
import AdminProtectedRoute from "./AdminProtectedRoutes"

// Import existing components
import AdminDashboard from "./AdminDashboard"
import UsersManagement from "./UsersManagement"
import AdminManagement from "./AdminManagement"
import ApplicationsManagement from "./ApplicationsManagement"
import SupportAppManagement from "./SupportDashboard"
import FormBuilder from "./FormBuilder";
import AdminSettings from "./AdminSettings"

// Import new view components
import UserView from "./UserView"
import UserEdit from "./UserEdit"
import AdminView from "./AdminView"
import AdminEdit from "./AdminEdit"
import AdminCreate from "./AdminCreate"
import ApplicationView from "./ApplicationView"
import ApplicationEdit from "./ApplicationEdit"

const AdminRoutes = () => {
  return (
    <Routes>
      {/* Protected Admin Routes */}
      <Route
        path="dashboard"
        element={
          <AdminProtectedRoute>
            <AdminDashboard />
          </AdminProtectedRoute>
        }
      />
       <Route
        path="support/applications"
        element={
          <AdminProtectedRoute>
            <SupportAppManagement />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="users"
        element={
          <AdminProtectedRoute>
            <UsersManagement />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="users/:id"
        element={
          <AdminProtectedRoute>
            <UserView />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="users/:id/edit"
        element={
          <AdminProtectedRoute>
            <UserEdit />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="applications"
        element={
          <AdminProtectedRoute>
            <ApplicationsManagement />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="applications/:id"
        element={
          <AdminProtectedRoute>
            <ApplicationView />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="applications/:id/edit"
        element={
          <AdminProtectedRoute>
            <ApplicationEdit />
          </AdminProtectedRoute>
        }
      />

      <Route
        path="form-builder"
        element={
          <AdminProtectedRoute>
            <FormBuilder />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="admins"
        element={
          <AdminProtectedRoute>
            <AdminManagement />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="admins/create"
        element={
          <AdminProtectedRoute>
            <AdminCreate />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="admins/:id"
        element={
          <AdminProtectedRoute>
            <AdminView />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="admins/:id/edit"
        element={
          <AdminProtectedRoute>
            <AdminEdit />
          </AdminProtectedRoute>
        }
      />
      <Route
        path="settings"
        element={
          <AdminProtectedRoute>
            <AdminSettings />
          </AdminProtectedRoute>
        }
      />

      {/* Default admin route - redirect to dashboard */}
      <Route path="" element={<Navigate to="dashboard" replace />} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  )
}

export default AdminRoutes