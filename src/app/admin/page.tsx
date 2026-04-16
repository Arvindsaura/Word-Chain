import { cookies } from 'next/headers';
import AdminDashboard from './AdminDashboard';
import AdminLogin from './AdminLogin';

export default async function AdminPage() {
  const cookieStore = cookies();
  const authCookie = cookieStore.get('word_chain_admin');
  const adminPass = process.env.ADMIN_PASSWORD;

  const isAuthenticated = authCookie?.value && authCookie.value === adminPass;

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  // Fetch initial stats from the socket server (server-side)
  // Ensure we pass the authorization down
  try {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3005';
    const res = await fetch(`${socketUrl}/admin/stats`, {
      headers: {
        Authorization: `Bearer ${adminPass}`,
      },
      next: { revalidate: 0 },
    });
    
    if (res.ok) {
      const data = await res.json();
      return <AdminDashboard initialData={data} />;
    }
    
    return (
      <div className="min-h-screen bg-black text-white p-10 font-bold">
        Failed to load stats from game server (Status: {res.status}).
      </div>
    );
  } catch {
    return (
      <div className="min-h-screen bg-black text-cardRed p-10 font-bold">
        Game Server Unreachable. Is it running?
      </div>
    );
  }
}
