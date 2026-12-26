import { Outlet } from 'react-router-dom';
import { NavigationBar } from './NavigationBar';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';

export const StoreLayout = () => (
  <div className="flex min-h-screen flex-col bg-surface-bg pb-16 lg:pb-0">
    <NavigationBar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
    <MobileBottomNav />
  </div>
);
