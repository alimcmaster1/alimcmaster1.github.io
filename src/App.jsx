import { Routes, Route, Navigate } from 'react-router-dom';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import Home from './pages/Home';
import Blog from './pages/Blog';
import Tech from './pages/Tech';
import TechPost from './pages/TechPost';
import Photos from './pages/Photos';
import CV from './pages/CV';
import Climbing from './pages/Climbing';
import styles from './App.module.css';

export default function App() {
  return (
    <div className={styles.shell}>
      <SiteHeader />
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<Navigate to="/blog" replace />} />
          <Route path="/tech" element={<Tech />} />
          <Route path="/tech/:slug" element={<TechPost />} />
          <Route path="/photos" element={<Photos />} />
          <Route path="/cv" element={<CV />} />
          <Route path="/climbing" element={<Climbing />} />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  );
}
