import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-lg border border-[#A16207]/30 bg-[#FEFCE8] px-3.5 py-2 text-xs font-semibold text-[#A16207] shadow-sm"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      Oflayn rejim — darslar, lug‘at, o‘qish, grammatika, testlar va saqlangan ovozlar ishlamoqda
    </div>
  );
}
