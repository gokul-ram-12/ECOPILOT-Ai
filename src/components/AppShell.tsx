'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navigation from './Navigation';
import styles from './AppShell.module.css';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const pathname = usePathname();

  const isLanding = pathname === '/';
  const isAuthPage = pathname === '/login' || pathname === '/signup';
  const isAssessment = pathname.startsWith('/assessment');
  const isResult = pathname === '/results';

  // Determine if it needs full dashboard layout padding
  const useAppLayout = !isLanding && !isAuthPage && !isAssessment && !isResult;

  return (
    <div className={styles.shell}>
      <Navigation />
      <main
        id="main-content"
        className={`${styles.main} ${useAppLayout ? styles.appPadding : ''} ${isLanding ? styles.landingPadding : ''}`}
      >
        {children}
      </main>
    </div>
  );
};
export default AppShell;
