import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import EmbeddedPage from '../components/EmbeddedPage';
import { site } from '../content/site';
import { techPosts } from '../content/tech';
import styles from './TechPost.module.css';

export default function TechPost() {
  const { slug } = useParams();
  const post = techPosts.find((p) => p.slug === slug);

  useEffect(() => {
    if (!post) return undefined;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.title = `${post.title} · ${site.name}`;
    return () => {
      document.title = site.name;
    };
  }, [post]);

  if (!post) return <Navigate to="/tech" replace />;

  return (
    <div className={styles.page}>
      <EmbeddedPage
        src={post.src}
        title={post.title}
        hide=".mini"
        className={styles.frame}
      />
    </div>
  );
}
