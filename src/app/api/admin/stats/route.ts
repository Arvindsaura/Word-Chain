import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export async function GET() {
  const cookieStore = cookies();
  const authCookie = cookieStore.get('word_chain_admin');
  const adminPass = process.env.ADMIN_PASSWORD;

  if (!authCookie || authCookie.value !== adminPass) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3005';
    const res = await fetch(`${socketUrl}/admin/stats`, {
      headers: {
        Authorization: `Bearer ${adminPass}`,
      },
      cache: 'no-store'
    });
    
    if (!res.ok) throw new Error('Failed to fetch stats');

    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Server Unreachable' }, { status: 504 });
  }
}
