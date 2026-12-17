import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import ResearchCategoryPage from './pages/public/ResearchCategoryPage';
import StudentProjectsPage from './pages/public/StudentProjectsPage';
import ContactPage from './pages/public/ContactPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import TwoFactorSetupPage from './pages/admin/TwoFactorSetupPage';
import TwoFactorVerifyPage from './pages/admin/TwoFactorVerifyPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import SectionManagerPage from './pages/admin/SectionManagerPage';
import DocumentManagerPage from './pages/admin/DocumentManagerPage';
import ProfileManagerPage from './pages/admin/ProfileManagerPage';
import ContactMessagesPage from './pages/admin/ContactMessagesPage';
import EmailPipelinePage from './pages/admin/EmailPipelinePage';
import SecurityPage from './pages/admin/SecurityPage';

function NotFound() {
  return <div className="page-wrap"><div className="container empty-state"><h1>Page not found</h1><p>The page you are looking for does not exist.</p><a className="button button-dark" href="/">Back to home</a></div></div>;
}

export default function App() {
  return <Routes>
    <Route element={<PublicLayout/>}>
      <Route index element={<HomePage/>}/>
      <Route path="about" element={<AboutPage/>}/>
      <Route path="research-papers" element={<ResearchCategoryPage/>}/>
      <Route path="research-papers/:section" element={<ResearchCategoryPage/>}/>
      <Route path="student-projects" element={<StudentProjectsPage/>}/>
      <Route path="contact" element={<ContactPage/>}/>
    </Route>

    <Route path="faculty-access" element={<AdminLoginPage/>}/>
    <Route path="faculty-access/setup-2fa" element={<TwoFactorSetupPage/>}/>
    <Route path="faculty-access/verify-2fa" element={<TwoFactorVerifyPage/>}/>

    <Route element={<ProtectedRoute/>}>
      <Route path="faculty-dashboard" element={<AdminLayout/>}>
        <Route index element={<AdminDashboardPage/>}/>
        <Route path="profile" element={<ProfileManagerPage/>}/>
        <Route path="content/:section" element={<SectionManagerPage/>}/>
        <Route path="documents" element={<DocumentManagerPage/>}/>
        <Route path="certificates" element={<DocumentManagerPage certificatesOnly/>}/>
        <Route path="emails" element={<EmailPipelinePage/>}/>
        <Route path="messages" element={<ContactMessagesPage/>}/>
        <Route path="security" element={<SecurityPage/>}/>
      </Route>
    </Route>
    <Route path="*" element={<NotFound/>}/>
  </Routes>;
}
