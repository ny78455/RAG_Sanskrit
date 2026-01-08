import React from 'react';
import { ChatMessage } from '../types';
import { User, Bot, Sparkles } from 'lucide-react';

interface Props {
  message: ChatMessage;
}

export const ChatMessageBubble: React.FC<Props> = ({ message }) => {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  if (isSystem) {
    return (
      <div className="flex justify-center my-4">
        <span className="bg-slate-100 text-slate-500 text-xs px-3 py-1 rounded-full border border-slate-200">
          {message.text}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6 group`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-sm ${isUser ? 'bg-slate-200 text-slate-600' : 'bg-saffron-100 text-saffron-600'}`}>
          {isUser ? <User size={16} /> : <Bot size={16} />}
        </div>

        {/* Content */}
        <div className={`flex flex-col gap-2`}>
          <div className={`p-4 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed whitespace-pre-wrap ${
            isUser 
              ? 'bg-slate-800 text-white rounded-tr-none' 
              : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'
          }`}>
            {message.isThinking ? (
               <div className="flex items-center gap-2 text-slate-400">
                 <Sparkles size={16} className="animate-pulse" />
                 <span className="animate-pulse">Consulting ancient texts...</span>
               </div>
            ) : (
              message.text
            )}
          </div>

          {/* Context References (Only for Assistant) */}
          {!isUser && message.contextUsed && message.contextUsed.length > 0 && (
            <div className="text-xs text-slate-400 pl-2">
              <p className="font-semibold mb-1 uppercase tracking-wider text-[10px]">Sources Used:</p>
              <div className="flex flex-wrap gap-2">
                 {message.contextUsed.map((ctx, idx) => (
                   <div key={idx} className="bg-saffron-50 text-saffron-700 px-2 py-1 rounded border border-saffron-100 max-w-full truncate" title={ctx}>
                     Excerpt {idx + 1}
                   </div>
                 ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};