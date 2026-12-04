import { Outlet } from 'react-router-dom';
import SystemBanner from '../components/SystemBanner';

export default function PublicLayout() {
  return (
    <div className="public-layout">
      <SystemBanner />
      <main className="public-center">
        <Outlet />
      </main>
    </div>
  );
}
