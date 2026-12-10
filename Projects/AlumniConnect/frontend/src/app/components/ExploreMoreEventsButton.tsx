import React from 'react';
import { ExternalLink, Compass } from 'lucide-react';

interface ExploreMoreEventsButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'quick-action-card' | 'quick-action-list';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function ExploreMoreEventsButton({
  variant = 'primary',
  size = 'md',
  className = '',
}: ExploreMoreEventsButtonProps) {

  const handleClick = () => {
    window.open(
      'https://www.knowafest.com/explore/events',
      '_blank',
      'noopener,noreferrer'
    );
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs font-semibold rounded-xl gap-1.5',
    md: 'px-5 py-2.5 text-sm font-semibold rounded-xl gap-2',
    lg: 'px-7 py-3.5 text-base font-semibold rounded-xl gap-2.5',
  };

  if (variant === 'quick-action-card') {
    return (
      <button
        onClick={handleClick}
        className={`flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group ${className}`}
      >
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform bg-gradient-to-br from-blue-50 to-indigo-50">
          <Compass size={22} className="text-[#2563EB]" />
        </div>
        <p className="font-semibold text-slate-700 text-sm text-center">Explore Events ↗</p>
      </button>
    );
  }

  if (variant === 'quick-action-list') {
    return (
      <button
        onClick={handleClick}
        className={`w-full flex items-center gap-3 px-4 py-3 bg-slate-50 hover:bg-blue-50 hover:text-[#2563EB] rounded-xl text-sm font-medium text-slate-600 transition-all cursor-pointer ${className}`}
      >
        <Compass size={16} className="text-[#2563EB]" />
        <span>Explore Events ↗</span>
      </button>
    );
  }

  const baseStyle = "inline-flex items-center justify-center transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2";

  const variants = {
    primary: "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-sm hover:shadow-md focus:ring-blue-500",
    secondary: "bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] focus:ring-blue-500",
    outline: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 focus:ring-blue-500",
  };

  return (
    <button
      onClick={handleClick}
      className={`${baseStyle} ${sizes[size]} ${variants[variant]} ${className}`}
    >
      <span>🚀 Explore More Events</span>
      <ExternalLink size={size === 'sm' ? 14 : size === 'md' ? 16 : 18} />
    </button>
  );
}
