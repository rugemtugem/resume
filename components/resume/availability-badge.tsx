"use client";

// Cores pelas variáveis do tema: as variantes dark: do Tailwind seguem o sistema, não o botão de tema do site.
export function AvailabilityBadge() {
  const text = 'Disponível para Oportunidades';

  return (
    <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full
                    bg-[var(--bg-secondary)]
                    border-2 border-green-600 shadow-sm
                    hover:scale-105 transition-transform cursor-default">
      <div className="relative">
        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
        <div className="absolute inset-0 w-3 h-3 bg-green-500 rounded-full 
                        animate-ping opacity-75" />
      </div>
      <span className="text-sm font-semibold text-[var(--text-primary)]">
        {text}
      </span>
    </div>
  );
}
