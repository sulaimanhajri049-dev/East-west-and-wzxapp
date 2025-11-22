import React from 'react';
import { Brain, Cpu, Zap } from 'lucide-react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

// 1. The Hub/Login Logo (عالم نفسي)
export const HubLogo: React.FC<LogoProps> = ({ className = '', size = 'lg' }) => {
  const sizeClasses = {
    sm: 'w-12 h-12 text-xs',
    md: 'w-32 h-32 text-xl',
    lg: 'w-48 h-48 text-3xl'
  }[size];

  const iconSize = size === 'sm' ? 24 : size === 'md' ? 48 : 64;

  return (
    <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
      <div className={`relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-navy-900 to-navy-800 border-2 border-gold-500 shadow-2xl shadow-gold-500/10 ${sizeClasses}`}>
        <div className="absolute inset-0 bg-gold-500/5 rounded-2xl animate-pulse"></div>
        <Brain size={iconSize} className="text-gold-500 relative z-10" />
        
        {/* Orbital Rings */}
        <div className="absolute inset-[-10px] border border-gold-500/20 rounded-full animate-spin-slow pointer-events-none"></div>
        <div className="absolute inset-[-20px] border border-gold-500/10 rounded-full animate-spin-slow pointer-events-none" style={{ animationDirection: 'reverse' }}></div>
      </div>
      
      {size !== 'sm' && (
        <div className="text-center">
          <h1 className="font-kufi font-bold text-gold-400 text-4xl tracking-wide drop-shadow-lg">
            عالم نفسي
          </h1>
          <div className="h-1 w-24 bg-gradient-to-r from-transparent via-gold-500 to-transparent mx-auto mt-2"></div>
        </div>
      )}
    </div>
  );
};

// 2. The WZX Chat Logo (Tech/Green)
export const WZXLogo: React.FC<LogoProps> = ({ className = '', size = 'lg' }) => {
  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-24 h-24',
    lg: 'w-32 h-32'
  }[size];

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className={`relative flex items-center justify-center bg-black border-2 border-green-500 rounded-lg shadow-[0_0_15px_rgba(34,197,94,0.5)] ${sizeClasses}`}>
        {/* Glitch Effect Layers */}
        <div className="absolute inset-0 bg-green-500/10 animate-pulse"></div>
        
        <div className="flex items-center justify-center gap-1 z-10 font-mono font-bold italic tracking-tighter text-green-400">
           <span className={size === 'lg' ? 'text-5xl' : size === 'md' ? 'text-3xl' : 'text-xl'}>W</span>
           <Cpu size={size === 'lg' ? 32 : 16} className="text-green-500 animate-bounce" />
           <span className={size === 'lg' ? 'text-5xl' : size === 'md' ? 'text-3xl' : 'text-xl'}>X</span>
        </div>

        {/* Decor */}
        <div className="absolute -bottom-2 -right-2 w-4 h-4 bg-green-500"></div>
        <div className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-green-500"></div>
      </div>
    </div>
  );
};

// 3. The Game Logo (East > West)
export const GameLogo: React.FC<LogoProps> = ({ className = '', size = 'lg' }) => {
  const sizeClasses = size === 'lg' ? 'w-48 h-48 text-4xl' : 'w-16 h-16 text-lg';
  
  return (
    <div className={`relative flex items-center justify-center rounded-full bg-navy-900 border-4 border-gold-500 shadow-xl shadow-gold-500/20 ${sizeClasses} ${className}`}>
      <div className="absolute inset-0 rounded-full border border-dashed border-gold-500/30 animate-spin-slow"></div>
      <div className="flex flex-col items-center justify-center font-kufi text-gold-400 z-10">
        <span className="mb-1">شرق</span>
        <div className="h-8 w-[1px] bg-gold-500 transform rotate-12 my-1"></div>
        <span className="mt-1">غرب</span>
      </div>
    </div>
  );
};
