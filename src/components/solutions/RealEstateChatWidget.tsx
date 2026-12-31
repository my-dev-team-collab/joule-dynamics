import { useState, useRef, useEffect, Fragment } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bot, X, AlertCircle, Activity, Loader2, Maximize2, Minimize2, MessageSquarePlus, ArrowUp, Download, Mail, ExternalLink, MessageSquare, FileText, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { exportMarkdownToPdf } from '@/lib/export-markdown-to-pdf';

interface Message {
  sender: 'assistant' | 'user';
  text: string;
  path?: string;
  suggested_actions?: string[];
  // FE-11: methodology section titles the backend used for this answer
  // (RAG-01 / RAG-02 sources from the SSE done event). Empty or missing
  // means the answer used no sources, so no grounding notice shows.
  sources?: string[];
  // WS5: the dashboard basis line attached when the answer arrived,
  // from the same loaded rows the market cards and the table use.
  basis?: string;
  isError?: boolean;
  retryable?: boolean;
  isStreaming?: boolean;
}

const MessageBubble = ({
  msg,
  isLastMessage,
  handleSend,
  loading,
  markdownComponents,
  id,
  index
}: {
  msg: Message;
  isLastMessage: boolean;
  handleSend: (text?: string, retryIndex?: number) => void;
  loading: boolean;
  markdownComponents: Components;
  id?: string;
  index: number;
}) => {
  const [copied, setCopied] = useState(false);
  const isComplete = !msg.isStreaming;
  const actions = msg.suggested_actions || [];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy message:', err);
    }
  };

  return (
    <div id={id} className={`group flex flex-col w-full min-w-0 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[92%] sm:max-w-[90%] p-3 rounded-xl text-sm break-words overflow-hidden ${
          msg.sender === 'user'
            ? 'bg-secondary text-secondary-foreground font-medium rounded-br-sm'
            : msg.isError
              ? 'bg-red-500/10 border border-red-500/50 text-red-500 rounded-bl-sm'
              : 'bg-card text-foreground border border-border/50 shadow-sm rounded-bl-sm'
        }`}
      >
        {msg.sender === 'assistant' ? (
          msg.isError ? (
            <div className="flex flex-col gap-2 min-w-0">
              <div className="flex items-start gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <p className="whitespace-pre-wrap break-words min-w-0">{msg.text}</p>
              </div>
              {msg.retryable && (
                <button 
                  onClick={() => handleSend(undefined, index)} 
                  disabled={loading}
                  className="self-start mt-1 text-xs px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-600 dark:text-red-400 rounded-md transition-colors font-medium disabled:opacity-50 cursor-pointer"
                >
                  Try again
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="prose dark:prose-invert prose-sm max-w-full break-words overflow-x-hidden prose-p:leading-relaxed prose-pre:bg-muted prose-pre:text-muted-foreground prose-a:text-primary">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={markdownComponents}
                >
                  {msg.text}
                </ReactMarkdown>
                {!isComplete && <span className="inline-block w-1.5 h-4 ml-1 bg-primary animate-pulse align-middle" />}
              </div>
              {/* WS5: every answer states its basis, from the dashboard
                  data the page already has. The backend does not return
                  basis or counts yet (see the done handler), so the
                  frontend line is attached there instead. */}
              {msg.basis && (
                <p className="mt-2 pt-2 border-t border-border/40 text-[11px] leading-snug text-muted-foreground">
                  Basis: {msg.basis}
                </p>
              )}
              {/* FE-11: grounding is per answer, from the backend sources.
                  An answer with sources names them; an answer with none
                  shows no grounding notice at all. */}
              {msg.sources && msg.sources.length > 0 && (
                <p className="mt-2 pt-2 border-t border-border/40 text-[11px] leading-snug text-muted-foreground">
                  Grounded in live page data: {msg.sources.join(", ")}
                </p>
              )}
            </>
          )
        ) : (
          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
        )}
      </div>

      {/* Copy button (visible on bubble hover or when copied) */}
      {!msg.isError && (
        <div
          className={`flex items-center mt-1 px-1 transition-opacity duration-150 ${
            copied ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={handleCopy}
            title={copied ? "Copied to clipboard" : "Copy markdown"}
            aria-label={copied ? "Copied to clipboard" : "Copy message"}
            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground py-0.5 px-1.5 rounded hover:bg-muted/60 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-500" />
                <span className="text-emerald-500 font-medium">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span className="text-[10px]">Copy</span>
              </>
            )}
          </button>
        </div>
      )}
      
      {/* Action pill buttons container: only rendered when suggested_actions exists and is non-empty */}
      {msg.sender === 'assistant' && actions && actions.length > 0 && isLastMessage && isComplete && (
        <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-2.5 max-w-[95%] w-full min-w-0">
          {actions.map((action, actionIdx) => (
            <button
              key={actionIdx}
              onClick={() => handleSend(action)}
              disabled={loading}
              className="inline-flex items-center max-w-full px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs font-medium text-primary dark:text-primary bg-primary/10 hover:bg-primary/20 border border-primary/30 hover:border-primary/50 rounded-none shadow-sm transition-all duration-150 active:scale-95 disabled:opacity-50 text-left whitespace-normal break-words"
            >
              <span className="break-words leading-tight">{action}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const STARTER_QUESTIONS = [
  "Which market is filling fastest?",
  "Where should I raise a rate?",
  "Are there any rate spikes above 25% today?",
];

const STATUS_LABELS: Record<string, string> = {
  PATH_A:             "Searching live market data...",
  PATH_B:             "Consulting analytics methodology...",
  BOTH:               "Analyzing market data & system logic...",
  COMMERCIAL_HANDOFF: "Connecting with Joule Dynamics team...",
  GREETING:           "Thinking...",
  OUT_OF_SCOPE:       "Checking real estate scope...",
};

const TOOL_LABELS: Record<string, string> = {
  get_market_rate_changes:       "Analyzing market rate changes...",
  get_real_estate_kpis:          "Loading portfolio KPI metrics...",
  get_dashboard_kpis:            "Loading portfolio KPI metrics...",
  get_market_averages:           "Fetching market averages...",
  get_market_snapshot:           "Building market snapshot...",
  get_market_trend:              "Analyzing pricing trends...",
  get_spike_alerts:              "Scanning for rate spikes...",
  get_rate_anomaly_report:       "Scanning for price anomalies...",
  get_most_volatile_properties:  "Detecting volatile listings...",
  get_property_snapshot:         "Loading listing profile...",
  get_property_detail:           "Loading property details...",
  get_property_rate_changes:     "Analyzing rate revisions...",
  compare_properties:            "Comparing property listings...",
  search_properties:             "Searching property listings...",
  get_availability_rate:         "Calculating market availability...",
  geocode_address:               "Locating address on map...",
  get_nearby_properties:         "Finding nearby listings...",
  get_distance_km:               "Calculating distance...",
  get_tracked_markets:           "Retrieving active markets...",
  get_recently_changed_tracking: "Checking tracking updates...",
  generate_data_export:          "Preparing downloadable export...",
  generate_contact_buttons:      "Generating contact options...",
  suggest_actions:               "Preparing suggested actions...",
};

function formatToolLabel(tool: string, args?: Record<string, string | number | boolean | null | undefined>): string {
  if (args) {
    const market = args.market || args.p_market;
    const property = args.property_name || args.name || args.p_property_name;
    const query = args.query || args.p_query;

    if (market) {
      if (tool === "get_market_rate_changes") return `Analyzing ${market} rate changes...`;
      if (tool.includes("trend") || tool === "get_market_trend") return `Checking ${market} trends...`;
      if (tool.includes("average") || tool === "get_market_averages") return `Analyzing ${market} averages...`;
      if (tool.includes("snapshot") || tool === "get_market_snapshot") return `Loading ${market} snapshot...`;
      return `Checking ${market} data...`;
    }
    if (property) {
      return `Checking ${property}...`;
    }
    if (query) {
      return `Searching "${query}"...`;
    }
  }

  return TOOL_LABELS[tool] || "Querying database...";
}

function repairBrokenMarkdownTable(text: string): string {
  // Only apply when a markdown table delimiter pattern exists (such as |---| or |:---|)
  const hasDelimiter = /\|(?:\s*:?-{2,}:?\s*\|)+/.test(text);
  if (!hasDelimiter) {
    return text;
  }

  // Detect broken formatting: collapsed rows on same line, or delimiter directly attached without newline
  const hasCollapsedRows = /\|\s*\|\s*(?=[A-Za-z0-9:_\-*₹$])/.test(text);
  const hasInlineDelimiter = /[^\n]\s*\|(?:\s*:?-{2,}:?\s*\|)+/.test(text);

  if (!hasCollapsedRows && !hasInlineDelimiter) {
    return text;
  }

  let repaired = text;

  // 1. Separate delimiter row if joined inline to header row without newline
  repaired = repaired.replace(/([^\n])\s*(\|(?:\s*:?-{2,}:?\s*\|)+)/g, '$1\n$2');

  // 2. Separate collapsed rows: '| |' or '||' followed by cell content into a newline
  repaired = repaired.replace(/\|\s*\|\s*(?=[A-Za-z0-9:_\-*₹$])/g, '|\n| ');

  // 3. Ensure a blank line before table if preceded by text
  repaired = repaired.replace(/([^\n])\n(\|[^\n]+\|[\r\n]+\s*\|(?:\s*:?-{2,}:?\s*\|)+)/g, '$1\n\n$2');

  // 4. Ensure a blank line after table if followed immediately by text
  repaired = repaired.replace(/(\|[^\n]+\|)\n([^\n|#\s])/g, '$1\n\n$2');

  return repaired;
}

const SESSION_STORAGE_KEY = 'pulse_session_id';

// FE-25: asks the server for a fresh signed session id and the one
// backend greeting. The greeting comes from the backend, so the widget
// holds no greeting of its own. Returns null when the backend cannot
// be reached or refuses.
async function requestSession(baseUrl: string): Promise<{ sessionId: string; greeting: string | null } | null> {
  try {
    const res = await fetch(`${baseUrl}/api/v1/real-estate/session`, { method: 'POST' });
    if (!res.ok) return null;
    const data = await res.json();
    if (typeof data.session_id !== 'string') return null;
    return {
      sessionId: data.session_id,
      greeting: typeof data.greeting === 'string' ? data.greeting : null,
    };
  } catch {
    return null;
  }
}

// FE-25: the opening assistant message, from the backend greeting. No
// message when the backend gave none, so nothing invented is shown.
function greetingMessage(greeting: string | null): Message[] {
  return greeting ? [{ sender: 'assistant', text: greeting }] : [];
}

// Stored user turns carry the filters the widget sent with the question,
// as "User Context Filters: {...}\n<user_query>\n<question>\n</user_query>".
// Only the question is shown, so the context payload never renders as
// a user message. The older "User Query: " marker is kept as a fallback
// for turns stored before this format.
function stripContextPrefix(text: string): string {
  const openTag = "<user_query>";
  const closeTag = "</user_query>";
  const start = text.indexOf(openTag);
  const end = text.indexOf(closeTag);
  if (start >= 0 && end > start) {
    return text.slice(start + openTag.length, end).trim();
  }
  const marker = '\nUser Query: ';
  const idx = text.indexOf(marker);
  return idx >= 0 ? text.slice(idx + marker.length) : text;
}

export default function RealEstateChatWidget({
  defaultOpen = false,
  // FE-09: the property the user picked in the chart, lifted to the page
  // so the widget can send it with the question. Null means no pick.
  selectedPropertyId = null,
  selectedPropertyName = null,
  // FE-09: how many rows the page is showing, sent with the question.
  rowCount = null,
  // WS5: the dashboard basis line, from the same loaded rows the market
  // cards and the table use. Stated under every answer.
  basisLine = null,
  // WS5: a suggested question the page holds when the widget had not
  // loaded yet, sent once on mount.
  initialQuestion = null,
}: {
  defaultOpen?: boolean;
  selectedPropertyId?: string | null;
  selectedPropertyName?: string | null;
  rowCount?: number | null;
  basisLine?: string | null;
  initialQuestion?: string | null;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  // FE-25: no hard coded greeting. The opening message is the greeting
  // the backend returns with the session (loaded on mount or on a new
  // chat), so the widget and the backend can never say hello
  // differently. It starts empty until that greeting arrives.
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null);
  const [searchParams] = useSearchParams();

  // Server issued session id (SES-01). The id is issued by POST /session,
  // stored in localStorage, and sent in every chat request. No id is made
  // on the client. The stored history for the id is fetched on mount.
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isMaximized, setIsMaximized] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // FE-03: the in-flight turn's abort control. handleCancel aborts it;
  // the 30 second timer aborts it on a hang. abortReasonRef tells the
  // error handler which of the two happened.
  const abortRef = useRef<AbortController | null>(null);
  const abortReasonRef = useRef<"timeout" | "cancel" | null>(null);
  const sentTextRef = useRef("");
  // WS5: the latest dashboard basis line, read when an answer finishes
  // so the basis stated is the one current at answer time.
  const basisRef = useRef(basisLine);
  basisRef.current = basisLine;
  // WS5: a suggested question from beside the chart, waiting to be
  // sent once the panel opens.
  const pendingQuestionRef = useRef<string | null>(null);
  // WS5: mirror of isOpen, so the open-pulse listener can tell whether
  // the panel is already open when a suggested question arrives.
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  // FE-03 fix: one id per turn. Cancel and the 30 second timeout end
  // the turn directly instead of waiting for the aborted fetch to
  // reject, so a cancel can never re-send and a hang always shows its
  // timeout message. A late rejection from a superseded turn touches
  // no state. turnSettledRef marks a turn whose outcome is already
  // shown, so cancel, timeout and the catch can never stack two
  // error bubbles for one turn.
  const turnIdRef = useRef(0);
  const turnSettledRef = useRef(false);
  // Mirrors `loading` for the send guard: a state update lands after
  // a re-render, so two sends in one tick would both pass a state
  // check and start two turns.
  const loadingRef = useRef(false);
  // FE-03 fix 2: the 30 second timer lives in a ref so handleCancel
  // can clear it directly instead of relying on the aborted fetch's
  // finally, and the token handler can clear it when content starts.
  const turnTimeoutRef = useRef<number | undefined>(undefined);
  // FE-03 fix 2: the question a user cancel ended. It sits in the
  // input for editing, but sending it unchanged must not re-send it:
  // a request goes out again only once the user has typed a (new)
  // question. Cleared when a new turn starts.
  const [cancelledText, setCancelledText] = useState<string | null>(null);
  // Send is blocked while the input still holds the cancelled
  // question unchanged, so the button that swaps in where Cancel was
  // cannot re-send it on a stray second click.
  const isResendBlocked =
    cancelledText !== null && input === cancelledText;

  // Ends the turn with an error bubble: replaces an empty streaming
  // bubble, appends the error to a partial one, or replaces an
  // existing error instead of stacking duplicates. Runs at most once
  // per turn, so the first of cancel, timeout or a late rejection
  // wins and the others do nothing.
  const failTurn = (turnId: number, errorMessage: string, isRetryable: boolean, restoreInput: boolean) => {
    if (turnId !== turnIdRef.current || turnSettledRef.current) return;
    turnSettledRef.current = true;
    if (restoreInput) setInput(sentTextRef.current);
    setMessages((prev) => {
      const newMsgs = [...prev];
      const lastIdx = newMsgs.length - 1;

      // If the last message is an empty streaming assistant message, replace it entirely
      if (newMsgs[lastIdx] && newMsgs[lastIdx].sender === 'assistant' && newMsgs[lastIdx].isStreaming && newMsgs[lastIdx].text === "") {
        newMsgs[lastIdx] = {
          sender: 'assistant',
          text: errorMessage,
          isError: true,
          retryable: isRetryable,
          isStreaming: false
        };
        return newMsgs;
      }

      // If it was already streaming text and got interrupted, append the error text
      if (newMsgs[lastIdx] && newMsgs[lastIdx].sender === 'assistant' && newMsgs[lastIdx].isStreaming) {
        newMsgs[lastIdx] = {
          ...newMsgs[lastIdx],
          text: newMsgs[lastIdx].text + `\n\n**[Error]** ${errorMessage}`,
          isError: true,
          retryable: isRetryable,
          isStreaming: false
        };
        return newMsgs;
      }

      // If the last message is already an error message, replace it instead of stacking duplicates
      if (newMsgs[lastIdx] && newMsgs[lastIdx].sender === 'assistant' && newMsgs[lastIdx].isError) {
        newMsgs[lastIdx] = {
          sender: 'assistant',
          text: errorMessage,
          isError: true,
          retryable: isRetryable,
          isStreaming: false
        };
        return newMsgs;
      }

      return [
        ...prev,
        {
          sender: 'assistant',
          text: errorMessage,
          isError: true,
          retryable: isRetryable,
          isStreaming: false
        }
      ];
    });
    loadingRef.current = false;
    setLoading(false);
    setLoadingStatus(null);
  };

  // Ends a turn that finished normally (stream done). A no-op when
  // the turn already ended with an error or was superseded.
  const endTurn = (turnId: number) => {
    if (turnId !== turnIdRef.current || turnSettledRef.current) return;
    turnSettledRef.current = true;
    loadingRef.current = false;
    setLoading(false);
    setLoadingStatus(null);
  };

  // Auto-expand textarea height as user types up to max limit (140px)
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollH = textareaRef.current.scrollHeight;
      const targetHeight = Math.min(Math.max(scrollH, 36), 140);
      textareaRef.current.style.height = `${targetHeight}px`;
    }
  }, [input]);

  const handleNewChat = async () => {
    // A new chat asks the server for a fresh id, clears the stored id and
    // clears the shown history. The opening message is the greeting that
    // comes back with the fresh id (FE-25), never a hard coded copy.
    // The greeting only lands while the chat is still empty, so a
    // question sent before the fresh id arrives is never wiped.
    setMessages([]);
    setInput('');
    const baseUrl = import.meta.env.VITE_BACKEND_URL;
    if (!baseUrl) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      setSessionId(null);
      return;
    }
    const session = await requestSession(baseUrl);
    if (session) {
      localStorage.setItem(SESSION_STORAGE_KEY, session.sessionId);
      setSessionId(session.sessionId);
      setMessages((prev) => (prev.length === 0 ? greetingMessage(session.greeting) : prev));
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      setSessionId(null);
    }
  };

  // On mount, reuse the stored server issued id and render its stored
  // history. A rejected stored id (400 or 404) gets a fresh id instead.
  useEffect(() => {
    let cancelled = false;
    const loadSession = async () => {
      const baseUrl = import.meta.env.VITE_BACKEND_URL;
      if (!baseUrl) return;
      const storedId = localStorage.getItem(SESSION_STORAGE_KEY);
      if (storedId) {
        try {
          const res = await fetch(`${baseUrl}/api/v1/real-estate/session/history?session_id=${encodeURIComponent(storedId)}`);
          if (res.ok) {
            const data = await res.json();
            if (cancelled) return;
            setSessionId(storedId);
            const turns = (data.messages || [])
              .filter((m: { role?: string }) => m.role === 'user' || m.role === 'assistant')
              .map((m: { role: 'user' | 'assistant'; content: string }) => ({
                sender: m.role,
                text: stripContextPrefix(m.content),
              }));
            // FE-25: stored turns win. With none yet, the opening
            // message is the greeting the history endpoint returns.
            // Either only lands while the chat is still empty, so a
            // question sent before the history arrives is never wiped
            // by a stale response.
            if (turns.length > 0) setMessages((prev) => (prev.length === 0 ? turns : prev));
            else setMessages((prev) => (prev.length === 0 ? greetingMessage(typeof data.greeting === 'string' ? data.greeting : null) : prev));
            return;
          }
        } catch {
          // A failed history fetch falls through to a fresh id below.
        }
      }
      const session = await requestSession(baseUrl);
      if (!cancelled && session) {
        localStorage.setItem(SESSION_STORAGE_KEY, session.sessionId);
        setSessionId(session.sessionId);
        // FE-25: the greeting only lands while the chat is still empty,
        // so a question sent before the session arrives is never wiped.
        setMessages((prev) => (prev.length === 0 ? greetingMessage(session.greeting) : prev));
      }
    };
    loadSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };



  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  const handleSend = async (queryToSend?: string, retryIndex?: number) => {
    let text = queryToSend || input;
    let targetErrorIndex = retryIndex;

    // FE-03 fix 2: an empty input never resurrects the last question.
    // Only an explicit "Try again" click (retryIndex set) may re-send
    // the question an error bubble belongs to. Enter or a form submit
    // with an empty input does nothing, matching the disabled send
    // button. Before this, any empty submit re-sent the last user
    // message on its own.
    if (!text.trim()) {
      if (retryIndex === undefined) return;
      // Detect if this is a retry invocation (no text provided or explicit retryIndex)
      if (targetErrorIndex === undefined) {
        // Find the last error message if retryIndex was not explicitly provided
        for (let i = messages.length - 1; i >= 0; i--) {
          if (messages[i].isError) {
            targetErrorIndex = i;
            break;
          }
        }
      }

      if (targetErrorIndex !== undefined && targetErrorIndex >= 0 && targetErrorIndex < messages.length) {
        // Find the user prompt that this error was responding to
        const precedingUserMsg = [...messages.slice(0, targetErrorIndex)].reverse().find(m => m.sender === 'user');
        if (precedingUserMsg) {
          text = precedingUserMsg.text;
        }
      }

      // Fallback: look for the last user message anywhere
      if (!text.trim()) {
        const lastUserMsg = [...messages].reverse().find(m => m.sender === 'user');
        if (lastUserMsg) text = lastUserMsg.text;
      }
    }

    // FE-03 fix 2: after a user cancel, the restored question must be
    // edited before it can go out again. Sending the unchanged
    // cancelled text is a no-op, so a stray second click on the send
    // button that swapped in where Cancel was cannot re-send it.
    if (
      !queryToSend &&
      retryIndex === undefined &&
      cancelledText !== null &&
      text === cancelledText
    ) {
      return;
    }

    if (!text.trim() || loadingRef.current) return;

    // If retrying an error message, remove that error bubble from history so it disappears immediately on retry
    if (targetErrorIndex !== undefined) {
      setMessages((prev) => {
        if (prev[targetErrorIndex]?.isError) {
          return prev.filter((_, idx) => idx !== targetErrorIndex);
        }
        const lastErrIdx = [...prev].map(m => !!m.isError).lastIndexOf(true);
        if (lastErrIdx !== -1) {
          return prev.filter((_, idx) => idx !== lastErrIdx);
        }
        return prev;
      });
    } else if (!queryToSend && text === input) {
      const userMsg: Message = { sender: 'user', text };
      setMessages((prev) => [...prev, userMsg]);
      sentTextRef.current = text;
      setInput('');
    } else if (queryToSend) {
      const userMsg: Message = { sender: 'user', text };
      setMessages((prev) => [...prev, userMsg]);
      sentTextRef.current = text;
    }

    // FE-03 fix 2: the sent text is recorded on every path, including
    // a retry, so a later cancel restores the question that was
    // actually sent. A new turn also lifts the cancelled-text guard.
    sentTextRef.current = text;
    setCancelledText(null);

    // FE-03 fix: this turn's id. The timeout, the catch and the
    // finally below all check it, so only this turn can end itself.
    const turnId = turnIdRef.current + 1;
    turnIdRef.current = turnId;
    turnSettledRef.current = false;
    loadingRef.current = true;
    setLoading(true);

    // DEP-04: timer for the backend waking note, cleared once the
    // fetch answers or the turn ends.
    let wakeTimer: number | undefined;

    // FE-03: 30 second timeout on the whole turn. A hang aborts the
    // fetch and the read loop and shows a timeout message (BE-02 caps
    // the server turn at 30 seconds too).
    const abortController = new AbortController();
    abortRef.current = abortController;
    abortReasonRef.current = null;
    // FE-03 fix: the timeout ends the turn itself. Waiting for the
    // aborted fetch to reject left hangs with no message when the
    // rejection never arrived, and a late rejection could overwrite
    // the timeout with a cancel.
    turnTimeoutRef.current = window.setTimeout(() => {
      if (turnId !== turnIdRef.current || turnSettledRef.current) return;
      abortReasonRef.current = "timeout";
      abortController.abort();
      failTurn(turnId, "Pulse took too long to respond (30 seconds). Please try again.", true, false);
    }, 30000);

    // Capture URL SearchParam Filters to send to backend
    const activeFilters = {
      country: searchParams.get('country') || 'all',
      market: searchParams.get('market') || 'all',
      platform: searchParams.get('platform') || 'all',
      bedrooms: searchParams.get('bedrooms') || 'all',
      start_date: searchParams.get('start') || null,
      end_date: searchParams.get('end') || null,
    };

    // FE-14: the picked property ids from the URL filter, sent with the
    // question as in FE-09.
    const pickedPropertyIds = searchParams.get('properties')
      ? searchParams.get('properties')!.split(',').filter(Boolean)
      : [];

    try {
      const baseUrl = import.meta.env.VITE_BACKEND_URL;
      if (!baseUrl) {
        throw { message: "Pulse is not configured. Please try again later.", retryable: false };
      }
      const apiUrl = `${baseUrl}/api/v1/real-estate/chat/stream`;
      
      setLoadingStatus("Connecting...");

      // DEP-04: the free Render instance sleeps when idle, so the
      // first reply can take about 20 seconds. Say so after 8 seconds
      // with no response, instead of leaving "Connecting..." on screen.
      wakeTimer = window.setTimeout(() => {
        if (turnId === turnIdRef.current && !turnSettledRef.current) {
          setLoadingStatus("Waking up the backend, this can take about 20 seconds…");
        }
      }, 8000);

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream'
        },
        signal: abortController.signal,
        body: JSON.stringify({
          message: text,
          session_id: sessionId,
          context: activeFilters,
          client_context: activeFilters,
          // FE-09: the chart pick and the row count, so the backend
          // answers for the picked property without asking which one.
          selected_property_id: selectedPropertyId ?? undefined,
          selected_property_name: selectedPropertyName ?? undefined,
          row_count: rowCount ?? undefined,
          // FE-14: the picked property ids from the URL filter.
          property_ids: pickedPropertyIds.length > 0 ? pickedPropertyIds : undefined,
        })
      });

      // Headers arrived, so the backend is awake: the note must not
      // fire later and overwrite the live status.
      window.clearTimeout(wakeTimer);

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        if (errBody.error) throw errBody.error;
        if (response.status === 429) throw { message: "Rate limit exceeded. Please wait a moment before trying again.", retryable: true };
        if (response.status === 503) throw { message: "Service temporarily unavailable. Please try again.", retryable: true };
        throw { message: `Network error: ${response.status}`, retryable: true };
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: "",
          isStreaming: true
        }
      ]);

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let receivedDoneEvent = false;

      while (true) {
        const { done, value } = await reader.read();
        // FE-03 fix: a superseded turn stops here instead of appending
        // tokens to a message the user already cancelled.
        if (turnId !== turnIdRef.current) return;
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        let currentEvent = "";
        for (const line of lines) {
          if (turnId !== turnIdRef.current) return;
          if (line.startsWith("event: ")) {
            currentEvent = line.slice(7).trim();
          } else if (line.startsWith("data: ")) {
            try {
              const payload = JSON.parse(line.slice(6));
              switch (currentEvent) {
                case "status":
                  setLoadingStatus(STATUS_LABELS[payload.classification] || "Thinking...");
                  break;
                case "tool_call":
                  setLoadingStatus(formatToolLabel(payload.tool, payload.args));
                  break;
                case "token":
                  setLoadingStatus(null);
                  // FE-03 fix 2: content is streaming, so the turn is
                  // no longer waiting. Clear the 30 second timer: it
                  // must only fire while the turn is genuinely waiting
                  // for a first response, never append an error to an
                  // answer that already streamed.
                  if (turnTimeoutRef.current !== undefined) {
                    window.clearTimeout(turnTimeoutRef.current);
                    turnTimeoutRef.current = undefined;
                  }
                  setMessages((prev) => {
                    const newMsgs = [...prev];
                    const lastIdx = newMsgs.length - 1;
                    if (newMsgs[lastIdx] && newMsgs[lastIdx].sender === 'assistant') {
                      newMsgs[lastIdx] = { ...newMsgs[lastIdx], text: newMsgs[lastIdx].text + payload.token };
                    }
                    return newMsgs;
                  });
                  break;
                case "done":
                  setMessages((prev) => {
                    const newMsgs = [...prev];
                    const lastIdx = newMsgs.length - 1;
                    if (newMsgs[lastIdx] && newMsgs[lastIdx].sender === 'assistant') {
                      newMsgs[lastIdx] = {
                        ...newMsgs[lastIdx],
                        isStreaming: false,
                        path: payload.path_used,
                        // WS5: the backend done event carries no basis
                        // or counts (only path_used, sources and
                        // suggested_actions), so no basis is invented
                        // here. The frontend basis line from the
                        // dashboard data is attached instead. A backend
                        // change is still needed for per-answer counts;
                        // see the report.
                        basis: basisRef.current ?? undefined,
                        // FE-11: sources the backend used for this
                        // answer, shown under the message.
                        sources: Array.isArray(payload.sources) ? payload.sources : [],
                        suggested_actions: Array.isArray(payload.suggested_actions) ? payload.suggested_actions : []
                      };
                    }
                    return newMsgs;
                  });
                  receivedDoneEvent = true;
                  break;
                case "error":
                  throw payload;
              }
            } catch (e: unknown) {
              if (currentEvent === "error") throw e;
            }
            currentEvent = "";
          }
        }
      }

      if (!receivedDoneEvent) {
        throw { message: "Connection to Pulse was interrupted mid-stream. Please check your network and try again.", retryable: true };
      }
    } catch (err: unknown) {
      // The stream can throw a string, an Error, or a plain object shaped
      // like { message, retryable }, so narrow from unknown instead of any.
      const errRecord = (typeof err === "object" && err !== null ? err : {}) as {
        message?: unknown;
        error?: unknown;
        name?: unknown;
        retryable?: unknown;
      };
      const rawMessage = errRecord.message || errRecord.error;
      const messageText = typeof errRecord.message === "string" ? errRecord.message : "";
      let errorMessage = typeof err === 'string'
        ? err
        : (typeof rawMessage === 'string' && rawMessage
          ? rawMessage
          : "An unexpected error occurred. Please try again later.");
      let isRetryable = typeof err === 'object' && err !== null && errRecord.retryable !== undefined
        ? Boolean(errRecord.retryable)
        : true;
      // FE-03 fix: only a user cancel restores the sent text. The
      // restore runs inside failTurn, which is a no-op when the turn
      // already ended by the cancel or timeout itself.
      let restoreInput = false;

      // Handle native network failures across all browsers (Chrome, Safari, Firefox)
      if (
        (errRecord.name === 'TypeError' && (messageText.includes('fetch') || messageText.includes('Failed to fetch') || messageText.includes('Load failed'))) ||
        messageText.toLowerCase().includes('failed to fetch') ||
        messageText.toLowerCase().includes('networkerror') ||
        messageText.toLowerCase().includes('load failed')
      ) {
        errorMessage = "Failed to connect to the server. Please check your internet connection.";
        isRetryable = true;
      } else if (errRecord.name === 'AbortError') {
        // FE-03: a timeout abort and a user cancel are different
        // outcomes. The timeout shows a timeout message; the cancel
        // restores the sent text so the user can edit and resend it.
        // Either may already have ended the turn directly; failTurn
        // below is a no-op then, so the message shown is the first
        // one, never a second bubble.
        if (abortReasonRef.current === 'timeout') {
          errorMessage = "Pulse took too long to respond (30 seconds). Please try again.";
          isRetryable = true;
        } else {
          errorMessage = "Request was cancelled.";
          isRetryable = false;
          restoreInput = true;
        }
      }

      failTurn(turnId, errorMessage, isRetryable, restoreInput);
    } finally {
      if (wakeTimer !== undefined) window.clearTimeout(wakeTimer);
      if (turnTimeoutRef.current !== undefined) {
        window.clearTimeout(turnTimeoutRef.current);
        turnTimeoutRef.current = undefined;
      }
      if (abortRef.current === abortController) abortRef.current = null;
      // Ends a turn that finished normally. A turn already ended by
      // cancel, timeout or an error is settled, and a superseded turn
      // must not clear the new turn's loading state.
      if (turnId === turnIdRef.current) endTurn(turnId);
    }
  };

  // WS5: handleSend is read through a ref by the open-pulse listener
  // and the mount effect below, so neither closes over a stale send.
  const handleSendRef = useRef(handleSend);
  handleSendRef.current = handleSend;

  // WS5: send a pending suggested question once the panel opens.
  useEffect(() => {
    if (isOpen && pendingQuestionRef.current) {
      const q = pendingQuestionRef.current;
      pendingQuestionRef.current = null;
      handleSendRef.current(q);
    }
    // Only the panel opening triggers a send; handleSend is read
    // through its ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // WS5: the open-pulse listener lives here, after handleSend, so it
  // can send a suggested question at once when the panel is already
  // open, or hold it until the panel opens. The event may also come
  // from ServiceTierSection with no question attached.
  useEffect(() => {
    const handleOpenPulse = (e: Event) => {
      const q = (e as CustomEvent<{ question?: string }>).detail?.question;
      if (typeof q === "string" && q.trim()) {
        if (isOpenRef.current) {
          handleSendRef.current(q);
        } else {
          pendingQuestionRef.current = q;
          setIsOpen(true);
        }
      } else {
        setIsOpen(true);
      }
    };
    window.addEventListener('open-pulse', handleOpenPulse);
    return () => window.removeEventListener('open-pulse', handleOpenPulse);
  }, []);

  // WS5: a question passed in as a prop (the page holds it when the
  // widget had not loaded yet) is sent once on mount.
  const initialQuestionRef = useRef(initialQuestion);
  useEffect(() => {
    if (initialQuestionRef.current) {
      const q = initialQuestionRef.current;
      initialQuestionRef.current = null;
      handleSendRef.current(q);
    }
    // One shot on mount; handleSend is read through its ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // FE-03 fix 2: cancel ends the turn directly (error bubble, input
  // restored, loading cleared) instead of waiting for the aborted
  // fetch to reject. The late rejection then finds a settled turn
  // and does nothing, so no re-send can follow a cancel. The turn is
  // superseded here, the timer is cleared here, and the cancelled
  // question is remembered so sending it unchanged is a no-op until
  // the user types a new question.
  const handleCancel = () => {
    const turnId = turnIdRef.current;
    if (!abortRef.current || turnSettledRef.current) return;
    abortReasonRef.current = "cancel";
    setCancelledText(sentTextRef.current);
    abortRef.current.abort();
    failTurn(turnId, "Request was cancelled.", false, true);
    if (turnTimeoutRef.current !== undefined) {
      window.clearTimeout(turnTimeoutRef.current);
      turnTimeoutRef.current = undefined;
    }
    turnIdRef.current = turnId + 1;
  };

  return (
    <>
      {/* Floating Action Button: WS5, Ask Pulse is a blue pill button. */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          // FE-28: the button clears the phone safe area at the bottom,
          // so it never sits on the home indicator or covers page copy.
          className="jd-pill-blue fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] sm:right-6 z-40 py-3 sm:py-4 font-medium shadow-lg flex items-center gap-2 transition-all active:scale-95"
          aria-label="Toggle Intelligence Assistant"
        >
          <Bot className="w-5 h-5 sm:w-6 sm:h-6" />
          {/* Hide text on small screens for responsiveness */}
          <span className="hidden sm:inline-block text-sm font-semibold pr-1">Ask Pulse</span>
        </button>
      )}

      {/* Slide-over Drawer Panel */}
      {isOpen && (
        <div className={`fixed inset-y-0 right-0 z-50 bg-background border-l border-border shadow-2xl flex flex-col transition-all duration-200 ${
          isMaximized 
            ? "left-0 w-full" 
            : "w-full sm:w-[420px] md:max-w-md"
        }`}>
          {/* Header */}
          <div className="p-3.5 sm:p-4 border-b border-border flex justify-between items-center bg-card shrink-0">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-foreground">Pulse - Real Estate Intelligence</h3>
                <p className="text-xs text-muted-foreground">Live Short-Term Rental Rate Intelligence</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={handleNewChat} className="text-muted-foreground hover:text-foreground p-1.5 rounded-md transition-colors" title="New Chat">
                <MessageSquarePlus className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsMaximized(!isMaximized)}
                className="hidden md:flex text-muted-foreground hover:text-foreground p-1.5 rounded-md transition-colors"
                title={isMaximized ? "Restore" : "Maximise"}
              >
                {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              {/* WS5: minimise collapses the panel back to the Ask Pulse
                  pill, so the KPI and Pipeline Health cards are never
                  stuck behind it. Shown on phones too. */}
              <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground p-1.5 rounded-md transition-colors" title="Minimise">
                <Minimize2 className="w-4 h-4" />
              </button>
              <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground p-1.5 rounded-md transition-colors" title="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Centered Content Column */}
          <div className={`flex flex-col flex-1 overflow-hidden ${isMaximized ? 'max-w-4xl mx-auto w-full' : 'w-full'}`}>
            {/* FE-11: the static grounding banner is gone. Grounding is
                shown per answer, under the message, only when the backend
                returned sources for it. */}

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 sm:p-4 space-y-4 relative assistant-scrollbar w-full min-w-0">
              {messages.map((msg, idx) => {
                const isLastMessage = idx === messages.length - 1;
              
              // Format data and dates
              let formattedText = msg.text;
              if (msg.sender === 'assistant' && !msg.isError) {
                // Auto-repair markdown table only if broken patterns exist
                formattedText = repairBrokenMarkdownTable(formattedText);

                // FE-10: ISO timestamps still render as readable dates,
                // but only strings that match a full ISO timestamp.
                // The decimal to dollar rewrite is removed entirely, so
                // "version 1.234" stays "version 1.234".
                formattedText = formattedText.replace(/\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?\b/g, (_match) => {
                  try {
                    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(_match));
                  } catch { return _match; }
                });
              }

              const markdownComponents: Components = {
                table: ({ children, ...props }) => (
                  <div className="w-full overflow-x-auto my-3 border border-border rounded-md assistant-scrollbar">
                    <table className="w-full text-left border-collapse text-xs whitespace-nowrap" {...props}>
                      {children}
                    </table>
                  </div>
                ),
                th: ({ children, ...props }) => (
                  <th className="p-2 border-b border-border bg-muted font-semibold" {...props}>{children}</th>
                ),
                td: ({ children, ...props }) => (
                  <td className="p-2 border-b border-border/50" {...props}>{children}</td>
                ),
                a: ({ children, href, ...props }: React.ComponentProps<"a">) => {
                  const isWhatsApp = href?.startsWith('https://wa.me');
                  const isEmail = href?.startsWith('mailto:');
                  
                  if (isWhatsApp || isEmail) {
                    return (
                      <a
                        href={href}
                        target={isEmail ? '_self' : '_blank'}
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 my-2 mr-2 font-medium text-primary-foreground transition-all bg-primary hover:bg-primary/90 rounded-xl shadow-md hover:shadow-lg no-underline"
                        {...props}
                      >
                        {isWhatsApp && <MessageSquare className="w-4 h-4" />}
                        {isEmail && <Mail className="w-4 h-4" />}
                        {children}
                      </a>
                    );
                  }

                  if (href?.includes('/download')) {
                    return (
                      <div className="flex flex-wrap items-center gap-2 my-2">
                        <a
                          href={href}
                          download={`Real_Estate_Report_${sessionId}.md`}
                          className="inline-flex items-center gap-2 px-3.5 py-1.5 font-medium text-primary dark:text-primary bg-primary/10 border border-primary/30 hover:bg-primary/20 rounded-lg transition-colors no-underline"
                          {...props}
                        >
                          <Download className="w-4 h-4" />
                          <span>MD</span>
                        </a>
                        <button
                          onClick={() => void exportMarkdownToPdf(`msg-${idx}`, `Real_Estate_Report_${sessionId}.pdf`)}
                          className="inline-flex items-center gap-2 px-3.5 py-1.5 font-medium text-primary dark:text-primary bg-primary/10 border border-primary/30 hover:bg-primary/20 rounded-lg transition-colors no-underline"
                        >
                          <FileText className="w-4 h-4" />
                          <span>PDF</span>
                        </button>
                      </div>
                    );
                  }

                  return (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline" {...props}>
                      {children} <ExternalLink className="inline w-3 h-3 ml-0.5" />
                    </a>
                  );
                }
              };

              const formattedMsg = { ...msg, text: formattedText };

              return (
                <Fragment key={idx}>
                  <MessageBubble
                    id={`msg-${idx}`}
                    index={idx}
                    msg={formattedMsg}
                    isLastMessage={isLastMessage}
                    handleSend={handleSend}
                    loading={loading}
                    markdownComponents={markdownComponents}
                  />
                  {/* FE-29: the suggested questions sit directly under
                      the greeting bubble, inside the message list, so
                      no large empty area sits between them. They show
                      while the chat is still just the greeting (or the
                      greeting plus a question waiting for its answer)
                      and go away once the first answer arrives. */}
                  {idx === 0 && messages.length <= 2 && (
                    <div className="pt-1">
                      <p className="text-[11px] text-muted-foreground mb-2 font-medium">Suggested questions:</p>
                      <div className="flex flex-col gap-1.5">
                        {STARTER_QUESTIONS.map((q, i) => (
                          <button
                            key={i}
                            onClick={() => handleSend(q)}
                            className="text-left text-xs text-primary hover:bg-accent hover:text-accent-foreground p-1.5 rounded transition-colors"
                          >
                            → {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </Fragment>
              );
            })}
            {loading && loadingStatus && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 bg-transparent text-primary py-1.5 px-3 border border-primary/20 bg-primary/5 rounded-none mt-2 animate-in fade-in zoom-in duration-300">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span className="text-xs font-medium tracking-wide">{loadingStatus}</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-4 pb-8 md:pb-4 border-t border-border bg-card">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className={`flex flex-col gap-2 p-3 bg-white dark:bg-zinc-900 border rounded-xl transition-all duration-150 ${
                input.length >= 1000 
                  ? "border-red-500/80 ring-1 ring-red-500/30" 
                  : input.length >= 800
                    ? "border-amber-500/50 focus-within:ring-1 focus-within:ring-amber-500/30"
                    : "border-zinc-200 dark:border-zinc-800 focus-within:ring-1 focus-within:ring-zinc-300 dark:focus-within:ring-zinc-700"
              }`}
            >
              <textarea
                ref={textareaRef}
                value={input}
                maxLength={1000}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about rates, spikes..."
                rows={1}
                className="w-full bg-transparent text-sm leading-relaxed text-foreground placeholder:text-muted-foreground resize-none focus:outline-none min-h-[36px] max-h-[140px] overflow-y-auto assistant-scrollbar py-1 px-0.5"
              />
              <div className="flex justify-between items-center mt-1">
                <div className="flex items-center gap-2">
                  {/* FE-30: the version chip is gone
                      from the input box. */}
                  {input.length > 0 && (
                    <span 
                      className={`px-1.5 py-0.5 rounded text-xs font-mono transition-all duration-150 ${
                        input.length >= 1000 
                          ? "bg-red-500/15 text-red-500 font-bold border border-red-500/30 animate-pulse" 
                          : input.length >= 800 
                            ? "bg-amber-500/15 text-amber-500 font-medium border border-amber-500/30" 
                            : "text-muted-foreground"
                      }`}
                      title={input.length >= 1000 ? "Character limit reached" : `${1000 - input.length} characters remaining`}
                    >
                      {input.length}/1,000{input.length >= 1000 ? " (Max)" : ""}
                    </span>
                  )}
                </div>
                
                {/* FE-03: while a turn is running, the send control
                    becomes a cancel button that aborts the stream and
                    restores the input. */}
                {loading ? (
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="p-1.5 rounded-none flex items-center justify-center w-8 h-8 transition-all shrink-0 bg-muted text-muted-foreground hover:bg-red-500/20 hover:text-red-500"
                    aria-label="Cancel request"
                    title="Cancel request"
                  >
                    <X className="w-4 h-4 stroke-[3]" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim() || isResendBlocked}
                    title={isResendBlocked ? "Edit the question to send it again" : "Send message"}
                    className={`p-1.5 rounded-none flex items-center justify-center w-8 h-8 transition-all shrink-0 ${
                      !input.trim() || isResendBlocked
                        ? "bg-muted text-muted-foreground cursor-not-allowed"
                        : "bg-primary text-primary-foreground hover:bg-primary/90"
                    }`}
                    aria-label="Send message"
                  >
                    <ArrowUp className="w-4 h-4 stroke-[3]" />
                  </button>
                )}
              </div>
            </form>
          </div>
          </div>
        </div>
      )}
    </>
  );
}
