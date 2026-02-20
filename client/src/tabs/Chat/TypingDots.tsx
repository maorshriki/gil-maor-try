import { SparkleIcon } from '../../components/ui/Icons';

export default function TypingDots() {
  return (
    <div className="flex items-end gap-1 px-4 py-3">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00d4aa] to-cyan-400 flex items-center justify-center shrink-0">
        <SparkleIcon className="h-4 w-4 text-[#07090f]" />
      </div>
      <div className="ml-2 flex items-center gap-1.5 px-4 py-3 bg-[#0d1120] border border-white/[0.07] rounded-2xl rounded-tl-md">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-[#00d4aa]"
            style={{
              animation: 'typingBounce 1.2s ease-in-out infinite',
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
