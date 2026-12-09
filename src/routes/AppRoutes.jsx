import { Route, Routes } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import MainLayout from '../layouts/MainLayout';
import AdminBooks from '../pages/admin/AdminBooks';
import AdminCategories from '../pages/admin/AdminCategories';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminLoans from '../pages/admin/AdminLoans';
import AdminStudents from '../pages/admin/AdminStudents';
import BookDetails from '../pages/BookDetails';
import BookQr from '../pages/BookQr';
import Catalog from '../pages/Catalog';
import Forbidden from '../pages/Forbidden';
import Home from '../pages/Home';
import InfoPage from '../pages/InfoPage';
import Notifications from '../pages/Notifications';
import Publish from '../pages/Publish';
import PublishForm from '../pages/PublishForm';
import AdminSubmissions from '../pages/admin/AdminSubmissions';
import Login from '../pages/Login';
import NotFound from '../pages/NotFound';
import Profile from '../pages/Profile';
import Reader from '../pages/Reader';
import ProtectedRoute from './ProtectedRoute';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/books" element={<Catalog />} />
        <Route path="/books/qr/:code" element={<BookQr />} />
        <Route element={<ProtectedRoute roles={['STUDENT', 'ADMIN']} />}>
          <Route path="/books/:id" element={<BookDetails />} />
          <Route path="/books/:id/read" element={<Reader />} />
        </Route>
        <Route element={<ProtectedRoute roles={['STUDENT', 'ADMIN']} />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/publish" element={<Publish />} />
          <Route path="/publish/new" element={<PublishForm />} />
        </Route>
        <Route path="/info/:slug" element={<InfoPage />} />
        <Route path="/403" element={<Forbidden />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/books" element={<AdminBooks />} />
          <Route path="/admin/submissions" element={<AdminSubmissions />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/students" element={<AdminStudents />} />
          <Route path="/admin/loans" element={<AdminLoans />} />
        </Route>
      </Route>
    </Routes>
  );
}
