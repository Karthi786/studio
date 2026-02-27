import { redirect } from 'next/navigation';

export default function UserIssueDetailRedirectPage({ params }: { params: { id: string } }) {
  redirect(`/issue/${params.id}`);
}
