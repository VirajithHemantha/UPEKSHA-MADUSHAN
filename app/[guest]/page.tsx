'use client';

import { useParams } from 'next/navigation';
import Invitation from '@/components/Invitation';
import { decodeGuestSegment } from '@/lib/wedding';

// Personalized link: /{URL-encoded guest display name}, e.g. /Mr.%20%26%20Mrs.%20Perera
export default function GuestInvitationPage() {
  const params = useParams<{ guest: string }>();
  return <Invitation guestName={decodeGuestSegment(params?.guest)} />;
}
