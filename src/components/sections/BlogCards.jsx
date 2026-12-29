import { Link } from "react-router-dom";
import SmartImage from "../SmartImage";
import { useLanguage } from "../../context/LanguageContext";
import { formatPostDate } from "../../data/blogPosts";

// Blog kartları. variant="home" -> ana sayfa (ortalı, "Detay" butonu)
// variant="list" -> blog sayfası (sola dayalı, büyük başlık, "Devamı" butonu)
function BlogCards({ posts, variant = "home" }) {
  const { t } = useLanguage();
  const s = t.sections;

  return (
    <div className={`blog-grid blog-grid-${variant}`}>
      {posts.map((post) => (
        <article className={`blog-card blog-card-${variant}`} key={post.slug}>
          <Link to={`/blog/${post.slug}`} className={variant === "home" ? "framed-image" : "blog-card-image"}>
            <SmartImage src={post.image} fallback={post.fallback} alt={post.title} />
          </Link>
          <h3>
            <Link to={`/blog/${post.slug}`}>{post.title}</Link>
          </h3>
          {variant === "list" && (
            <time className="blog-date" dateTime={post.date}>
              <i className="bi bi-calendar3"></i>
              {formatPostDate(post.date, t.dateLocale)}
            </time>
          )}
          {variant === "home" && (
            <Link to={`/blog/${post.slug}`} className="outline-pill">
              {s.blogDetail}
            </Link>
          )}
          <p>{post.excerpt}</p>
          {variant === "home" && (
            <time className="blog-date" dateTime={post.date}>
              {formatPostDate(post.date, t.dateLocale)}
            </time>
          )}
          {variant === "list" && (
            <Link to={`/blog/${post.slug}`} className="outline-pill">
              {s.blogReadMore}
            </Link>
          )}
        </article>
      ))}
    </div>
  );
}

export default BlogCards;
