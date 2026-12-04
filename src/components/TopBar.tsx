import type { StudioMode } from '../types/studio';

interface TopBarProps {
  activeMode: StudioMode;
  onSelectMode: (mode: StudioMode) => void;
  onOpenExport: () => void;
}

const MODE_NAV: { id: StudioMode; label: string }[] = [
  { id: '2d', label: '2D Motion' },
  { id: '3d', label: '3D Stage' },
  { id: 'cartoon', label: 'Cartoon' },
  { id: 'educational', label: 'Educational' },
];

export function TopBar({ activeMode, onSelectMode, onOpenExport }: TopBarProps) {
  return (
    <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-8 border-b border-white/10 bg-[#0E1117] px-6">
      {/* Zone 1: Single wordmark */}
      <span className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-[#F3F5F8]">
        Animation Studio
      </span>

      {/* Zone 2: Clean single-line mode links */}
      <nav aria-label="Studio modes" className="flex items-center gap-6 overflow-x-auto">
        {MODE_NAV.map((item) => {
          const isActive = activeMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectMode(item.id)}
              className={`relative shrink-0 whitespace-nowrap py-4 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                isActive ? 'text-[#F3F5F8]' : 'text-[#9AA3B2] hover:text-[#F3F5F8]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 left-0 h-0.5 bg-indigo-500"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single primary action */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={onOpenExport}
          className="shrink-0 whitespace-nowrap rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          Export Video
        </button>
      </div>
    </header>
  );
}
