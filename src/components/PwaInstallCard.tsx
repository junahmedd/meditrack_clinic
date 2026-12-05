import React from "react";
import { Download, Smartphone, CheckCircle2 } from "lucide-react";
import { usePwaInstall } from "../utils/mobileNative";

interface PwaInstallCardProps {
  compact?: boolean;
}

export const PwaInstallCard: React.FC<PwaInstallCardProps> = ({ compact = false }) => {
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  if (compact) {
    if (isInstalled) {
      return (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/20 text-[11px] font-bold text-emerald-300">
          <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
          <span>Installed App Mode</span>
        </div>
      );
    }
    if (!canInstall) return null;
    return (
      <button
        type="button"
        onClick={promptInstall}
        className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-xs font-extrabold shadow-lg shadow-emerald-950/30 transition-all cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <Download size={15} />
          <span>Install MediTrack App</span>
        </span>
        <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">Android</span>
      </button>
    );
  }

  if (!canInstall && !isInstalled) return null;

  return (
    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-[#064e3b] text-white flex items-center justify-center shrink-0 shadow-sm">
          <Smartphone size={20} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-black text-slate-900 truncate">
            {isInstalled ? "MediTrack App Installed" : "Install MediTrack on Android"}
          </p>
          <p className="text-[11px] text-slate-500 font-medium truncate">
            {isInstalled
              ? "Running in standalone mode with offline sync"
              : "Add to home screen for full-screen native experience"}
          </p>
        </div>
      </div>

      {isInstalled ? (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-extrabold shrink-0">
          <CheckCircle2 size={13} />
          <span>Active</span>
        </span>
      ) : (
        <button
          type="button"
          onClick={promptInstall}
          className="px-3.5 py-2 rounded-xl bg-[#064e3b] hover:bg-[#043d2e] active:scale-95 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer shrink-0"
        >
          <Download size={14} />
          <span>Install</span>
        </button>
      )}
    </div>
  );
};
