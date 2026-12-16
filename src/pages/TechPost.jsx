import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { site } from '../content/site';
import { tech, techPosts } from '../content/tech';
import { formatDate } from '../formatDate';
import blog from './Blog.module.css';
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

  const { Body } = post;
  return (
    <article className={`${blog.page} ${styles.post}`}>
      <header>
        <p className={blog.meta}>
          <Link to="/tech">{tech.title}</Link>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </p>
        <h1>{post.title}</h1>
      </header>
      <Body />
    </article>
  );
}
