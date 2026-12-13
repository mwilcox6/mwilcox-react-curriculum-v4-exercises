import { Link, useLocation } from 'react-router-dom';

export default function NotFound() {
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <section>
      <h2>404: Not Found</h2>

      <p>Sorry, the page you are looking for does not exist.</p>

      <p>
        Invalid path: <code>{pathname}</code>
      </p>

      <Link to="..">Go Home</Link>
    </section>
  );
}
