import { ChevronRightIcon } from '../../components/ui/Icons';

interface Props {
  label: string;
  description?: string;
  right?: React.ReactNode;
  onClick?: () => void;
}

export default function SettingRow({ label, description, right, onClick }: Props) {
  const inner = (
    <>
      <div className="text-start">
        <p className="text-[14px] text-zinc-100 font-medium">{label}</p>
        {description && <p className="text-[12px] text-zinc-500 mt-0.5">{description}</p>}
      </div>
      <div className="shrink-0 ms-3">
        {right ?? (onClick && <ChevronRightIcon className="h-4 w-4 text-zinc-600" />)}
      </div>
    </>
  );

  if (onClick && !right) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full flex items-center justify-between py-3.5 cursor-pointer hover:bg-white/[0.02] active:bg-white/[0.04] transition-colors rounded-lg px-1"
      >
        {inner}
      </button>
    );
  }

  return (
    <div className="w-full flex items-center justify-between py-3.5 px-1">
      {inner}
    </div>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <p className="text-[11px] text-zinc-500 uppercase tracking-widest font-semibold mb-2 px-1 text-start">{title}</p>
      <div className="bg-[#0e1220] rounded-2xl border border-white/[0.08] px-3 divide-y divide-white/[0.05]">
        {children}
      </div>
    </div>
  );
}
