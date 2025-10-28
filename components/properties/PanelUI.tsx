import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const Property: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
    {children}
  </div>
);

export const Section: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, children, defaultOpen = true }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="border-t border-gray-700 pt-3 mt-3 first:mt-0 first:border-t-0 first:pt-0">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between font-semibold text-left"
                aria-expanded={isOpen}
            >
                <span>{title}</span>
                <ChevronDown size={18} className={`transition-transform duration-200 ${isOpen ? '' : '-rotate-90'}`} />
            </button>
            {isOpen && (
                <div className="mt-2 space-y-2">
                    {children}
                </div>
            )}
        </div>
    );
};

export const TabButton: React.FC<{label: string, icon: React.ReactNode, isActive: boolean, onClick: () => void}> = ({ label, icon, isActive, onClick }) => (
    <button 
        onClick={onClick} 
        className={`flex-1 flex items-center justify-center gap-2 text-sm py-1.5 rounded transition-colors ${
            isActive ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-gray-700 hover:text-white'
        }`}
    >
        {icon}
        {label}
    </button>
);