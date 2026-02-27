import { redirect } from 'next/navigation';

export default function UserDashboardRedirectPage() {
  redirect(`/dashboard`);
}
