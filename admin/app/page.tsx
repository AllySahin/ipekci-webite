import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function RootPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('admin_session');
  const isAuthenticated = sessionCookie?.value === 'ipekci_admin_session_2026';

  if (!isAuthenticated) {
    redirect('/login');
  } else {
    redirect('/slider');
  }
}
