import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { 
  Leaf, 
  LayoutDashboard, 
  Trophy, 
  Sliders, 
  MessageSquare, 
  Users, 
  User as UserIcon, 
  LogOut, 
  Menu, 
  X,
  Zap
} from 'lucide-react';
import styles from './Navigation.module.css';

export const Navigation: React.FC = () => {
  const { user, logout } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = React.useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Missions', path: '/challenges', icon: Trophy },
    { name: 'Simulator', path: '/simulator', icon: Sliders },
    { name: 'Climate Coach', path: '/coach', icon: MessageSquare },
    { name: 'Community', path: '/community', icon: Users },
  ];

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  // If on landing, show sticky landing nav
  const isLanding = pathname === '/';
  const isAuthPage = pathname === '/login' || pathname === '/signup';
  const isAssessment = pathname.startsWith('/assessment') || pathname === '/results';

  if (isLanding || isAuthPage || isAssessment) {
    return (
      <header className={styles.landingHeader}>
        <div className={styles.container}>
          <Link href="/" className={styles.logo}>
            <Leaf className={styles.leafIcon} size={28} />
            <span className={styles.logoText}>EcoPilot <span className={styles.aiTag}>AI</span></span>
          </Link>
          
          <nav id="landing-nav" className={`${styles.landingNav} ${isOpen ? styles.active : ''}`}>
            {user ? (
              <>
                <Link href="/dashboard" className={styles.navLink} onClick={() => setIsOpen(false)}>
                  Go to Dashboard
                </Link>
                <button onClick={() => { handleLogout(); setIsOpen(false); }} className={styles.logoutBtn}>
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className={styles.navLink} onClick={() => setIsOpen(false)}>
                  Login
                </Link>
                <Link href="/login?tab=signup" className="btn-primary" onClick={() => setIsOpen(false)}>
                  Get Started
                </Link>
              </>
            )}
          </nav>

          <button
            className={styles.hamburger}
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={isOpen}
            aria-controls="landing-nav"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>
    );
  }

  // Authenticated App navigation layout
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarLogo}>
          <Leaf className={styles.leafIcon} size={28} />
          <span className={styles.logoText}>EcoPilot <span className={styles.aiTag}>AI</span></span>
        </div>

        {user && (
          <div className={styles.sidebarProfile}>
            <img src={user.photoURL} alt={user.name} className={styles.avatar} />
            <div className={styles.profileInfo}>
              <h4 className={styles.profileName}>{user.name}</h4>
              <div className={styles.levelBadge}>
                <Zap size={12} className={styles.zapIcon} /> Level {user.level}
              </div>
            </div>
          </div>
        )}

        <nav className={styles.sidebarNav}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
            <Link
                key={item.path}
                href={item.path}
                className={`${styles.sidebarLink} ${isActive ? styles.sidebarLinkActive : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <button onClick={handleLogout} className={styles.sidebarLogout}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className={styles.mobileHeader}>
        <Link href="/" className={styles.logo}>
          <Leaf className={styles.leafIcon} size={22} />
          <span className={styles.logoText} style={{ fontSize: '18px' }}>EcoPilot <span className={styles.aiTag}>AI</span></span>
        </Link>
        {user && (
          <div className={styles.mobileHeaderRight}>
            <div className={styles.mobileLevelBadge}>
              <Zap size={10} /> Lvl {user.level}
            </div>
            <img src={user.photoURL} alt={user.name} className={styles.mobileAvatar} />
          </div>
        )}
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className={styles.bottomBar}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`${styles.bottomBarLink} ${isActive ? styles.bottomBarActive : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={20} />
              <span className={styles.bottomBarText}>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};
export default Navigation;
