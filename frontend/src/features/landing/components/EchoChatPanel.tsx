import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Send } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useEcho } from '../hooks/useEcho.hook';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
}

const SUGGESTIONS = [
  'Can you introduce Ashish?',
  "What projects has Ashish built?",
  "What are Ashish's technical skills?",
];

const ECHO_STORAGE_KEY = 'echo_chat_messages';

const loadSavedMessages = (): Message[] => {
  try {
    const saved = sessionStorage.getItem(ECHO_STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Failed to load Echo chat messages:', err);
  }

  return [];
};

const ensureClickableUrls = (content: string): string => {
  return content.replace(
    /(^|[\s(])((?:[a-zA-Z0-9-]+\.)+(?:com|org|io|dev|in|net|co|app)\/[^\s)]+)/gi,
    (match, prefix, url) => {
      if (url.startsWith('http://') || url.startsWith('https://')) {
        return match;
      }

      return `${prefix}https://${url}`;
    }
  );
};

interface EchoChatPanelProps {
  theme: 'dark' | 'light';
  isOpen: boolean;
  onClose: () => void;
}

const MIN_PANEL_WIDTH = 420;
const MAX_PANEL_WIDTH = 900;

const EchoChatPanel: React.FC<EchoChatPanelProps> = ({
  theme,
  isOpen,
  onClose,
}) => {
  const isDark = theme === 'dark';

  const { handleEcho } = useEcho();

  const [messages, setMessages] = useState<Message[]>(loadSavedMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [panelWidth, setPanelWidth] = useState(MIN_PANEL_WIDTH);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const starCanvasRef = useRef<HTMLCanvasElement>(null);

  const resizeStartX = useRef(0);
  const resizeStartWidth = useRef(MIN_PANEL_WIDTH);
  const isResizing = useRef(false);

  const drawStars = useCallback(() => {
    const canvas = starCanvasRef.current;

    if (!canvas) return;

    const parent = canvas.parentElement;

    if (!parent) return;

    canvas.width = parent.offsetWidth;
    canvas.height = parent.offsetHeight;

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const starCount = Math.floor(
      (canvas.width * canvas.height) / 3500
    );

    const starColor = isDark ? '255,255,255' : '0,0,0';

    for (let i = 0; i < starCount; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const radius = Math.random() * 0.8 + 0.1;
      const opacity = Math.random() * 0.5 + 0.1;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${starColor},${opacity})`;
      ctx.fill();
    }
  }, [isDark]);

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(drawStars, 350);

    window.addEventListener('resize', drawStars);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', drawStars);
    };
  }, [isOpen, drawStars]);

  useEffect(() => {
    const handleWindowResize = () => {
      setPanelWidth((current) => {
        const maxWidth = Math.min(
          MAX_PANEL_WIDTH,
          window.innerWidth * 0.9
        );

        return Math.min(
          Math.max(current, MIN_PANEL_WIDTH),
          maxWidth
        );
      });
    };

    window.addEventListener('resize', handleWindowResize);

    return () => {
      window.removeEventListener('resize', handleWindowResize);
    };
  }, []);

  const handleResizeStart = (
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    if (window.innerWidth < 640) return;

    e.preventDefault();

    resizeStartX.current = e.clientX;
    resizeStartWidth.current = panelWidth;
    isResizing.current = true;

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleResizeMove = (
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!isResizing.current) return;

    const delta = resizeStartX.current - e.clientX;

    const maxWidth = Math.min(
      MAX_PANEL_WIDTH,
      window.innerWidth * 0.9
    );

    const newWidth = Math.min(
      Math.max(
        resizeStartWidth.current + delta,
        MIN_PANEL_WIDTH
      ),
      maxWidth
    );

    setPanelWidth(newWidth);
  };

  const handleResizeEnd = (
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    isResizing.current = false;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const borderColor = isDark
    ? 'border-white/20'
    : 'border-black/20';

  const textColor = isDark
    ? 'text-white'
    : 'text-black';

  const subTextColor = isDark
    ? 'text-neutral-400'
    : 'text-neutral-600';

  const panelBg = isDark
    ? 'bg-black/90 backdrop-blur-xl'
    : 'bg-white/90 backdrop-blur-xl';

  const userBubbleBg = isDark
    ? 'bg-white/10'
    : 'bg-black/10';

  const aiBubbleBg = isDark
    ? 'bg-white/5'
    : 'bg-black/5';

  const aiBubbleBorder = isDark
    ? 'border-white/10'
    : 'border-black/10';

  const tableBorder = isDark
    ? 'border-white/10'
    : 'border-black/10';

  const tableHeaderBg = isDark
    ? 'bg-white/10'
    : 'bg-black/5';

  const tableRowBorder = isDark
    ? 'divide-white/10'
    : 'divide-black/10';

  useEffect(() => {
    try {
      sessionStorage.setItem(
        ECHO_STORAGE_KEY,
        JSON.stringify(messages)
      );
    } catch (err) {
      console.error('Failed to save Echo chat messages:', err);
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages, isLoading]);

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: 'auto',
      });
    }, 50);

    return () => clearTimeout(timer);
  }, [isOpen]);

  const addMessage = (
    text: string,
    sender: 'user' | 'ai'
  ) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${sender}`,
        text,
        sender,
      },
    ]);
  };

  const handleSend = async (text?: string) => {
    const msg = (text || input).trim();

    if (!msg || isLoading) return;

    addMessage(msg, 'user');
    setInput('');
    setIsLoading(true);

    try {
      const aiResponse = await handleEcho(msg);

      let replyText = '';

      if (typeof aiResponse === 'string') {
        replyText = aiResponse;
      } else if (Array.isArray(aiResponse)) {
        replyText = (aiResponse as any[])
          .map((item) =>
            typeof item === 'string'
              ? item
              : item?.text || ''
          )
          .join('');
      } else if (
        aiResponse &&
        typeof aiResponse === 'object'
      ) {
        replyText = (aiResponse as any).text || '';
      }

      if (replyText) {
        addMessage(replyText, 'ai');
      } else {
        addMessage(
          "Sorry, I didn't get a response. Please try again.",
          'ai'
        );
      }
    } catch (error) {
      console.error('Echo API error:', error);

      addMessage(
        'Sorry, something went wrong while connecting to Echo. Please try again.',
        'ai'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${
          isOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        } bg-black/40`}
        onClick={onClose}
      />

      <div
        style={
          {
            '--echo-panel-width': `${panelWidth}px`,
          } as React.CSSProperties
        }
        className={`fixed top-0 right-0 z-50 h-full w-full sm:w-[var(--echo-panel-width)] sm:max-w-[90vw] flex flex-col ${panelBg} border-l ${borderColor} transition-transform duration-300 ease-out overflow-hidden ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <canvas
          ref={starCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 w-full h-full"
        />

        <div
          onPointerDown={handleResizeStart}
          onPointerMove={handleResizeMove}
          onPointerUp={handleResizeEnd}
          onPointerCancel={handleResizeEnd}
          className="hidden sm:flex absolute left-0 top-0 z-30 h-full w-2 cursor-ew-resize items-center justify-center group touch-none"
        >
          <div
            className={`h-12 w-1 rounded-full transition-colors ${
              isDark
                ? 'bg-white/20 group-hover:bg-white/70'
                : 'bg-black/20 group-hover:bg-black/70'
            }`}
          />
        </div>

        <div
          className={`relative z-10 flex items-center justify-between px-5 py-4 border-b ${borderColor} shrink-0`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg border ${
                isDark ? 'border-white' : 'border-black'
              } flex items-center justify-center`}
            >
              <img
                src="/black-hole.svg"
                alt="Echo Bot"
                className={`w-4 h-4 object-contain ${
                  isDark ? 'invert' : ''
                }`}
              />
            </div>

            <div>
              <h2
                className={`text-sm font-semibold tracking-wide ${textColor}`}
              >
                Echo
              </h2>

              <p
                className={`text-[10px] font-mono uppercase tracking-widest ${subTextColor}`}
              >
                AI Assistant
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`w-8 h-8 rounded-lg border ${borderColor} hover:border-current flex items-center justify-center ${textColor} transition-colors duration-200 cursor-pointer`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 py-5 space-y-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-5">
              <div
                className={`w-14 h-14 rounded-2xl border ${
                  isDark ? 'border-white' : 'border-black'
                } flex items-center justify-center`}
              >
                <img
                  src="/black-hole.svg"
                  alt="Echo Bot"
                  className={`w-7 h-7 object-contain ${
                    isDark ? 'invert' : ''
                  }`}
                />
              </div>

              <div className="text-center space-y-1">
                <p
                  className={`text-sm font-medium ${textColor}`}
                >
                  Hey, I'm Echo!
                </p>

                <p className={`text-xs ${subTextColor}`}>
                  Ask me anything about Ashish.
                </p>
              </div>

              <div className="w-full space-y-2 mt-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleSend(suggestion)}
                    disabled={isLoading}
                    className={`w-full text-left px-4 py-2.5 rounded-xl border ${borderColor} hover:border-current bg-transparent ${textColor} text-xs tracking-wide transition-all duration-200 cursor-pointer active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex min-w-0 ${
                    msg.sender === 'user'
                      ? 'justify-end'
                      : 'justify-start'
                  }`}
                >
                  <div
                    className={`min-w-0 ${
                      msg.sender === 'ai'
                        ? 'w-[95%] max-w-[95%]'
                        : 'max-w-[80%]'
                    } px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? `${userBubbleBg} ${textColor} rounded-br-md`
                        : `${aiBubbleBg} border ${aiBubbleBorder} ${textColor} rounded-bl-md`
                    }`}
                  >
                    {msg.sender === 'ai' && (
                      <span
                        className={`text-[10px] font-mono uppercase tracking-widest ${subTextColor} block mb-1`}
                      >
                        Echo
                      </span>
                    )}

                    {msg.sender === 'ai' ? (
                      <div className="min-w-0 max-w-full overflow-hidden break-words [overflow-wrap:anywhere] space-y-1.5 leading-relaxed text-xs">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            p: ({ children }) => (
                              <p className="mb-2 last:mb-0 leading-relaxed">
                                {children}
                              </p>
                            ),

                            ul: ({ children }) => (
                              <ul className="list-disc pl-5 space-y-1.5 my-2">
                                {children}
                              </ul>
                            ),

                            ol: ({ children }) => (
                              <ol className="list-decimal pl-5 space-y-1.5 my-2">
                                {children}
                              </ol>
                            ),

                            li: ({ children }) => (
                              <li className="leading-relaxed pl-0.5">
                                {children}
                              </li>
                            ),

                            strong: ({ children }) => (
                              <strong className="font-semibold text-current">
                                {children}
                              </strong>
                            ),

                            h1: ({ children }) => (
                              <h1 className="text-base font-semibold mt-3 mb-2">
                                {children}
                              </h1>
                            ),

                            h2: ({ children }) => (
                              <h2 className="text-sm font-semibold mt-3 mb-2">
                                {children}
                              </h2>
                            ),

                            h3: ({ children }) => (
                              <h3 className="text-xs font-semibold mt-2 mb-1">
                                {children}
                              </h3>
                            ),

                            blockquote: ({ children }) => (
                              <blockquote
                                className={`border-l-2 ${
                                  isDark
                                    ? 'border-white/30 bg-white/5'
                                    : 'border-black/30 bg-black/5'
                                } pl-3 py-1 my-2`}
                              >
                                {children}
                              </blockquote>
                            ),

                            hr: () => (
                              <hr className={`my-3 ${tableBorder}`} />
                            ),

                            table: ({ children }) => (
                              <div
                                className={`my-3 w-full max-w-full overflow-x-auto rounded-lg border ${tableBorder}`}
                              >
                                <table className="w-full min-w-[420px] border-collapse text-left text-[11px]">
                                  {children}
                                </table>
                              </div>
                            ),

                            thead: ({ children }) => (
                              <thead className={tableHeaderBg}>
                                {children}
                              </thead>
                            ),

                            tbody: ({ children }) => (
                              <tbody
                                className={`divide-y ${tableRowBorder}`}
                              >
                                {children}
                              </tbody>
                            ),

                            tr: ({ children }) => (
                              <tr className="align-top">
                                {children}
                              </tr>
                            ),

                            th: ({ children }) => (
                              <th
                                className={`px-3 py-2 text-left font-semibold border-b ${tableBorder} whitespace-nowrap`}
                              >
                                {children}
                              </th>
                            ),

                            td: ({ children }) => (
                              <td className="px-3 py-2 align-top whitespace-normal break-words">
                                {children}
                              </td>
                            ),

                            code: ({ children }) => (
                              <code
                                className={`px-1 py-0.5 rounded text-[11px] font-mono ${
                                  isDark
                                    ? 'bg-white/10 text-neutral-200'
                                    : 'bg-black/10 text-neutral-800'
                                }`}
                              >
                                {children}
                              </code>
                            ),

                            pre: ({ children }) => (
                              <pre
                                className={`my-2 max-w-full overflow-x-auto rounded-lg p-3 text-[11px] ${
                                  isDark
                                    ? 'bg-white/10'
                                    : 'bg-black/10'
                                }`}
                              >
                                {children}
                              </pre>
                            ),

                            a: ({ href, children }) => {
                              const targetHref =
                                href?.startsWith('http://') ||
                                href?.startsWith('https://')
                                  ? href
                                  : `https://${href}`;

                              return (
                                <a
                                  href={targetHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline underline-offset-2 decoration-neutral-500 hover:decoration-current transition-colors break-all cursor-pointer font-medium"
                                >
                                  {children}
                                </a>
                              );
                            },
                          }}
                        >
                          {ensureClickableUrls(
                            typeof msg.text === 'string'
                              ? msg.text
                              : JSON.stringify(msg.text)
                          )}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                        {typeof msg.text === 'string'
                          ? msg.text
                          : JSON.stringify(msg.text)}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div
                    className={`w-[95%] max-w-[95%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${aiBubbleBg} border ${aiBubbleBorder} ${textColor} rounded-bl-md animate-pulse`}
                  >
                    <span
                      className={`text-[10px] font-mono uppercase tracking-widest ${subTextColor} block mb-1`}
                    >
                      Echo
                    </span>

                    Thinking...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        <div
          className={`relative z-10 shrink-0 px-4 pb-4 pt-2 border-t ${borderColor}`}
        >
          <div
            className={`flex items-center gap-2 rounded-xl border ${borderColor} px-3 py-2 transition-colors duration-200 focus-within:border-current bg-transparent`}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              placeholder={
                isLoading
                  ? 'Echo is thinking...'
                  : 'Ask about Ashish...'
              }
              className={`flex-1 min-w-0 bg-transparent outline-none text-xs ${textColor} placeholder:${subTextColor} disabled:opacity-50`}
            />

            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className={`w-7 h-7 shrink-0 rounded-lg flex items-center justify-center ${textColor} transition-opacity duration-200 cursor-pointer ${
                input.trim() && !isLoading
                  ? 'opacity-100'
                  : 'opacity-30'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default EchoChatPanel;
