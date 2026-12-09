import { EmptyState } from '../components/EmptyState';
import { Button } from '../components/Button';
import { SEO } from '../components/SEO';

export function NotFoundPage() {
  return (
    <>
      <SEO title="Page not found" description="The page you were looking for is gone." path="/404" noindex />
      <div className="container section">
        <EmptyState title="404 — page not found" message="The page you were looking for doesn't exist." action={<Button to="/">Back to home</Button>} />
      </div>
    </>
  );
}
