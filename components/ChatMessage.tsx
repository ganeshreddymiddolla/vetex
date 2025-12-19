
import React from 'react';
import { Message } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isModel = message.role === 'model';

  return (
    <div className={`flex w-full mb-6 ${isModel ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] md:max-w-[70%] ${isModel ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center shadow-sm
          ${isModel ? 'bg-indigo-600 text-white mr-3' : 'bg-slate-200 text-slate-600 ml-3'}`}>
          {isModel ? (
            <i className="fas fa-robot text-sm"></i>
          ) : (
            <i className="fas fa-user text-sm"></i>
          )}
        </div>
        
        <div className={`flex flex-col ${isModel ? 'items-start' : 'items-end'}`}>
          <div className={`px-4 py-3 rounded-2xl shadow-sm text-sm leading-relaxed whitespace-pre-wrap
            ${isModel 
              ? 'bg-white text-slate-800 rounded-tl-none border border-slate-100' 
              : 'bg-indigo-600 text-white rounded-tr-none'
            }
            ${message.isError ? 'bg-red-50 text-red-600 border-red-200' : ''}
          `}>
            {message.text}
          </div>
          
          {message.sources && message.sources.length > 0 && (
            <div className="mt-3 w-full">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1 px-1">Sources</p>
              <div className="flex flex-wrap gap-2">
                {message.sources.map((source, idx) => (
                  <a 
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md text-[11px] border border-slate-200 transition-colors"
                  >
                    <i className="fas fa-link text-[9px]"></i>
                    <span className="truncate max-w-[150px]">{source.title}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <span className="text-[10px] text-slate-400 mt-1.5 px-1">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
