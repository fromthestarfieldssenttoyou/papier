import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="no-print fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full border border-[#5D5551] bg-[#FEF3C7] px-3.5 py-1.5 text-xs font-medium text-[#5D5551] shadow-sm">
      <WifiOff className="h-3.5 w-3.5" />
      <span>Offline Mode — Notes saved locally</span>
    </div>
  );
};
