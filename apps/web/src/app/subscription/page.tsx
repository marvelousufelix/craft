import { SubscriptionManagementPage } from '@/components/subscription/SubscriptionManagementPage';

export const metadata = {
  title: 'Subscription | My App',
  description: 'View and manage your subscription plan.',
};

export default function SubscriptionPage() {
  return <SubscriptionManagementPage />;
}
