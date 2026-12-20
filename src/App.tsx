import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, ADMIN_EMAIL } from './lib/firebase';
import { useStore } from './store/useStore';
import { ErrorBoundary } from './components/ErrorBoundary';

// Layouts
import { MainLayout } from './components/layout/MainLayout';
import { AdminLayout } from './components/layout/AdminLayout';

// Public Pages
import { Home } from './pages/public/Home';
import { Classes } from './pages/public/Classes';
import { ClassDetails } from './pages/public/ClassDetails';
import { SubjectDetails } from './pages/public/SubjectDetails';
import { StudyMaterials } from './pages/public/StudyMaterials';
import { VideoCorner } from './pages/public/VideoCorner';
import { Quiz } from './pages/public/Quiz';
import { Olympiad } from './pages/public/Olympiad';

// Admin Pages
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminMaterials } from './pages/admin/AdminMaterials';
import { AddMaterial } from './pages/admin/AddMaterial';

export default function App() {
  const { setUser, setIsAdmin, setAuthReady, theme } = useStore();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const isBootstrappedAdmin = Boolean(
          currentUser.emailVerified &&
            currentUser.email?.toLowerCase() === ADMIN_EMAIL
        );
        if (isBootstrappedAdmin) {
          setIsAdmin(true);
        } else {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
            setIsAdmin(adminDoc.exists());
          } catch (error) {
            console.error('Error checking admin status', error);
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [setUser, setIsAdmin, setAuthReady]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="classes" element={<Classes />} />
            <Route path="class/:classId" element={<ClassDetails />} />
            <Route path="class/:classId/subject/:subjectId" element={<SubjectDetails />} />
            <Route path="study-materials" element={<StudyMaterials />} />
            <Route path="video-corner" element={<VideoCorner />} />
            <Route path="quiz" element={<Quiz />} />
            <Route path="olympiad" element={<Olympiad />} />
          </Route>

          <Route path="/admin/login" element={<AdminLogin />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="materials" element={<AdminMaterials />} />
            <Route path="materials/add" element={<AddMaterial />} />
            <Route path="materials/edit/:id" element={<AddMaterial />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
