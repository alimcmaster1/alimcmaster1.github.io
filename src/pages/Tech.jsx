import { Link } from 'react-router-dom';
import { tech, techPosts } from '../content/tech';
import { formatDate } from '../formatDate';
import blog from './Blog.module.css';
import styles from './Tech.module.css';

export default function Tech() {
  return (
    <div className={blog.page}>
      <header className={blog.hero}>
        <h1>{tech.title}</h1>
        <p>{tech.description}</p>
      </header>

      <div className={blog.list}>
        {techPosts.map((post) => (
          <Link key={post.slug} to={`/tech/${post.slug}`} className={styles.item}>
            <div className={blog.body}>
              <div className={blog.meta}>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
              </div>
              <h2>{post.title}</h2>
              <p>{post.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
