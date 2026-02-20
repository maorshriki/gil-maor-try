import { SparkleIcon } from '../../components/ui/Icons';

export interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  ts: Date;
}

function formatTime(d: Date) {
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export default function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex items-end gap-2.5 px-4 mb-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00d4aa] to-cyan-400 flex items-center justify-center shrink-0 mb-0.5">
          <SparkleIcon className="h-4 w-4 text-[#07090f]" />
        </div>
      )}
      <div className={`max-w-[78%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          dir="auto"
          className={`px-4 py-3 text-[13px] leading-relaxed ${
            isUser
              ? 'bg-gradient-to-br from-[#00d4aa] to-[#00b888] text-[#07090f] font-medium rounded-2xl rounded-tr-md'
              : 'bg-[#0d1120] border border-white/[0.07] text-zinc-200 rounded-2xl rounded-tl-md'
          }`}
        >
          {msg.text}
        </div>
        <span className="text-[10px] text-zinc-600 mt-1 px-1">{formatTime(msg.ts)}</span>
      </div>
    </div>
  );
}
