import React from 'react';
import { HubLogo, GameLogo, WZXLogo } from './Logo';
import { MessageSquare, Gamepad2, LogOut } from 'lucide-react';

interface AppSelectorProps {
  onSelectApp: (app: 'GAME' | 'WZX') => void;
  onLogout: () => void;
  t: any;
}

export const AppSelector: React.FC<AppSelectorProps> = ({ onSelectApp, onLogout, t }) => {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 animate-fade-in bg-navy-900">
      <div className="absolute top-6 right-6">
        <button
           onClick={onLogout}
           className="bg-red-900/50 hover:bg-red-800 text-red-200 px-4 py-2 rounded-full text-sm border border-red-700/50 transition-colors flex items-center gap-2"
        >
           <LogOut size={16} /> {t.back}
        </button>
      </div>

      <HubLogo className="mb-12" size="lg" />
      
      <h2 className="text-3xl font-bold text-white mb-8">{t.selectApp}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        
        {/* Game Card */}
        <button
            onClick={() => onSelectApp('GAME')}
            className="group relative h-80 bg-navy-800 border-2 border-gold-500 rounded-3xl p-8 flex flex-col items-center justify-center gap-6 transition-all hover:-translate-y-2 hover:shadow-[0_0_40px_rgba(197,160,89,0.3)]"
        >
            <div className="transform group-hover:scale-110 transition-transform duration-300">
               <GameLogo size="sm" />
            </div>
            <div className="text-center">
                <h3 className="text-3xl font-bold text-gold-400 mb-2">{t.gameAppTitle}</h3>
                <p className="text-gray-400">{t.gameAppDesc}</p>
            </div>
        </button>

        {/* WZX Card */}
        <button
            onClick={() => onSelectApp('WZX')}
            className="group relative h-80 bg-navy-800 border-2 border-green-500 rounded-3xl p-8 flex flex-col items-center justify-center gap-6 transition-all hover:-translate-y-2 hover:shadow-[0_0_40px_rgba(34,197,94,0.3)]"
        >
             <div className="transform group-hover:scale-110 transition-transform duration-300">
                <WZXLogo size="md" />
             </div>
            <div className="text-center">
                <h3 className="text-3xl font-bold text-green-400 mb-2">{t.wzxAppTitle}</h3>
                <p className="text-gray-400">{t.wzxAppDesc}</p>
            </div>
        </button>

      </div>
    </div>
  );
};
