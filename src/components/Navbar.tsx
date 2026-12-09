import { Link, NavLink, useNavigate } from 'react-router-dom';
import { paths, SITE } from '../lib/constants';
import { useAuth } from '../lib/auth';

const linkStyle = ({ isActive }: { isActive: boolean }) => ({
  padding: '8px 12px', borderRadius: 'var(--r-md)',
  color: isActive ? 'var(--brand)' : 'var(--fg-muted)',
  fontWeight: isActive ? 700 : 500,
  textDecoration: 'none',
});

export function Navbar() {
  const { user, signOut, isAdmin, loading } = useAuth();
  const nav = useNavigate();

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 20,
      background: 'rgba(255,255,255,.9)', backdropFilter: 'blur(8px)',
      borderBottom: '1px solid var(--border)',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-3)', height: 64 }}>
        <Link to={paths.home()} style={{ fontWeight: 800, fontSize: 'var(--fs-3)', color: 'var(--fg)', textDecoration: 'none' }}>
          {SITE.name}
        </Link>
        <nav style={{ display: 'flex', gap: 4, marginLeft: 'auto', flexWrap: 'wrap', alignItems: 'center' }}>
          <NavLink to={paths.home()}    style={linkStyle} end>Home</NavLink>
          <NavLink to={paths.services()} style={linkStyle}>Services</NavLink>
          <NavLink to={paths.support()} style={linkStyle}>Support</NavLink>
          {user ? (
            <>
              <NavLink to={paths.dashboard()} style={linkStyle}>Dashboard</NavLink>
              {isAdmin && !loading && <NavLink to={paths.admin()} style={linkStyle}>Admin</NavLink>}
              <button onClick={async () => { await signOut(); nav(paths.home()); }}
                style={{ padding: '8px 12px', borderRadius: 'var(--r-md)', border: '1px solid var(--border)', background: '#fff', cursor: 'pointer', fontFamily: 'inherit' }}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to={paths.login()} style={linkStyle}>Log in</NavLink>
              <NavLink to={paths.listBiz()} style={linkStyle}>List your business</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
