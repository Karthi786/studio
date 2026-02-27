import { redirect } from 'next/navigation';

export default function AdminIssueDetailRedirectPage({ params }: { params: { id: string } }) {
  redirect(`/admin/issue/${params.id}`);
}
