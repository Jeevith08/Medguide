import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAuthState } from '../utils/auth';
import { logout } from '../lib/api';

interface Message {
  id: number;
  role: 'user' | 'ai';
  text: string;
  time: string;
}

const QUICK_QUESTIONS = [
  'What is Metformin used for?',
  'What does hypertension mean?',
  'What is HbA1c and why is it tested?',
  'What are the side effects of Paracetamol?',
  'What does cholesterol level indicate?',
  'Explain what a CBC blood test shows',
];

const MEDICAL_DISCLAIMER =
  'MedGuide AI provides general medical information for educational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult your doctor.';

function formatTime(d: Date) {
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

async function askMedicalAI(question: string): Promise<string> {
  try {
    const token = localStorage.getItem('mediguide-token') || localStorage.getItem('authToken') || '';
    const res = await fetch('/api/medchat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ message: question }),
    });
    if (!res.ok) throw new Error('Server error');
    const data = await res.json();
    if (data?.reply) return data.reply;
    return generateFallbackResponse(question);
  } catch {
    return generateFallbackResponse(question);
  }
}

function generateFallbackResponse(q: string): string {
  const lower = q.toLowerCase();
  if (lower.includes('metformin')) return 'Metformin is an oral diabetes medication that helps control blood sugar levels. It is the first-line treatment for type 2 diabetes. It works by decreasing glucose production in the liver and improving insulin sensitivity. Common side effects include nausea and stomach upset, usually taken with meals.';
  if (lower.includes('hypertension') || lower.includes('blood pressure')) return 'Hypertension (high blood pressure) is when the force of blood against artery walls is consistently too high (≥130/80 mmHg). It is often called a "silent killer" because it has no symptoms but increases risk of heart disease, stroke, and kidney damage. Lifestyle changes and medication can manage it effectively.';
  if (lower.includes('hba1c') || lower.includes('hb a1c')) return 'HbA1c (Hemoglobin A1c) is a blood test that measures your average blood sugar level over the past 2-3 months. Normal: below 5.7%. Prediabetes: 5.7–6.4%. Diabetes: 6.5% or higher. It helps doctors assess long-term blood sugar control in diabetic patients.';
  if (lower.includes('paracetamol') || lower.includes('acetaminophen')) return 'Paracetamol (Acetaminophen) is a common pain reliever and fever reducer. It is generally safe at recommended doses (500mg–1g, up to 4g/day for adults). Overdose can cause serious liver damage. Avoid alcohol when taking it. It is safe for most people including pregnant women at normal doses.';
  if (lower.includes('cholesterol')) return 'Cholesterol is a fatty substance in your blood. Total cholesterol under 200 mg/dL is desirable. LDL ("bad" cholesterol) should be below 100 mg/dL. HDL ("good" cholesterol) should be above 40 mg/dL for men, 50 for women. High LDL increases risk of heart disease and stroke.';
  if (lower.includes('cbc') || lower.includes('complete blood count')) return 'A CBC (Complete Blood Count) measures several components of blood: Red Blood Cells (carry oxygen), White Blood Cells (fight infection), Hemoglobin (oxygen-carrying protein), Hematocrit (% of red cells), and Platelets (help clotting). It helps detect anemia, infections, and blood disorders.';
  if (lower.includes('diabetes')) return 'Diabetes is a chronic condition where the body cannot properly regulate blood sugar (glucose). Type 1: immune system destroys insulin-producing cells. Type 2: body becomes resistant to insulin. Symptoms include frequent urination, excessive thirst, fatigue, blurred vision. Managed with lifestyle changes, oral medications, or insulin.';
  if (lower.includes('antibiotic')) return 'Antibiotics are medicines that kill or inhibit bacterial growth. They only work against bacterial infections, NOT viral infections like cold or flu. Always complete the full course prescribed. Common ones: Amoxicillin, Azithromycin, Ciprofloxacin. Side effects may include diarrhea and nausea. Never take without prescription.';
  return `I can help explain medical terms and conditions. For "${q}", I recommend consulting your doctor or healthcare provider for personalized advice. I can explain general information about medications, conditions, lab tests, and medical terms. Please ask me a specific medical question and I will do my best to explain it clearly.`;
}

const CW_STYLES = `
  .cw-bubble-fab {
    position: fixed; bottom: 28px; right: 28px; z-index: 9999;
    width: 56px; height: 56px; border-radius: 50%;
    background: linear-gradient(135deg, #0050aa, #0070eb);
    box-shadow: 0 4px 20px rgba(0,88,188,0.35);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; border: none;
    transition: transform 0.2s, box-shadow 0.2s;
  }
  .cw-bubble-fab:hover { transform: scale(1.08); box-shadow: 0 6px 28px rgba(0,88,188,0.45); }

  .cw-panel-widget {
    position: fixed; bottom: 28px; right: 28px; z-index: 9999;
    width: 370px; height: 520px; border-radius: 20px;
    background: #fff; box-shadow: 0 12px 48px rgba(0,88,188,0.18);
    border: 1px solid #e0eaff;
    display: flex; flex-direction: column; overflow: hidden;
    font-family: 'Inter', sans-serif;
    animation: cw-pop 0.22s cubic-bezier(.34,1.56,.64,1) both;
  }
  .cw-panel-fullscreen {
    position: fixed; inset: 0; z-index: 9999;
    background: #f8f9ff;
    display: flex; flex-direction: column; overflow: hidden;
    font-family: 'Inter', sans-serif; color: #0d1c2e;
  }
  @keyframes cw-pop {
    from { transform: scale(0.85) translateY(20px); opacity: 0; }
    to   { transform: scale(1) translateY(0); opacity: 1; }
  }

  .cw-hdr {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 16px; flex-shrink: 0;
    background: linear-gradient(135deg, #0050aa, #0070eb); color: #fff;
  }
  .cw-hdr-left { display: flex; align-items: center; gap: 10px; }
  .cw-hdr-avatar {
    width: 36px; height: 36px; border-radius: 10px;
    background: rgba(255,255,255,0.2);
    display: flex; align-items: center; justify-content: center;
  }
  .cw-hdr-title { font-size: 15px; font-weight: 700; }
  .cw-hdr-sub { font-size: 11px; opacity: 0.8; }
  .cw-hdr-actions { display: flex; align-items: center; gap: 6px; }
  .cw-hdr-nav { display: flex; align-items: center; gap: 14px; margin-right: 8px; }
  .cw-hdr-nav a, .cw-hdr-nav button {
    color: rgba(255,255,255,0.85); text-decoration: none;
    font-size: 13px; font-weight: 500; background: none; border: none;
    cursor: pointer; transition: color 0.15s; padding: 0;
  }
  .cw-hdr-nav a:hover, .cw-hdr-nav button:hover { color: #fff; }
  .cw-icon-btn {
    background: rgba(255,255,255,0.15); border: none; border-radius: 8px;
    width: 30px; height: 30px; display: flex; align-items: center; justify-content: center;
    cursor: pointer; color: #fff; transition: background 0.15s;
  }
  .cw-icon-btn:hover { background: rgba(255,255,255,0.28); }
  .cw-icon-btn.cw-close:hover { background: rgba(220,38,38,0.5); }

  .cw-quick { padding: 10px 16px 6px; flex-shrink: 0; background: #f8f9ff; }
  .cw-quick-lbl { font-size: 10px; font-weight: 700; color: #717786; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 6px; }
  .cw-quick-wrap { display: flex; gap: 6px; flex-wrap: wrap; }
  .cw-chip {
    background: #e8f0fe; border: 1px solid #c5d8fb; color: #0058bc;
    font-size: 11px; font-weight: 500; padding: 5px 11px;
    border-radius: 100px; cursor: pointer; transition: background 0.15s; white-space: nowrap;
  }
  .cw-chip:hover { background: #d0e3fc; }

  .cw-msgs {
    flex: 1; overflow-y: auto; padding: 14px 14px 4px;
    display: flex; flex-direction: column; gap: 2px; background: #f4f7ff;
  }
  .cw-msgs::-webkit-scrollbar { width: 4px; }
  .cw-msgs::-webkit-scrollbar-thumb { background: #c5d8fb; border-radius: 4px; }
  .cw-msg-row { display: flex; padding: 4px 0; }
  .cw-msg-row.user { justify-content: flex-end; }
  .cw-msg-row.ai { justify-content: flex-start; align-items: flex-end; gap: 8px; }
  .cw-ai-av {
    width: 28px; height: 28px; border-radius: 50%;
    background: linear-gradient(135deg, #0050aa, #0070eb);
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .cw-msg-bub {
    max-width: 78%; padding: 10px 14px; border-radius: 16px;
    font-size: 13px; line-height: 1.55;
  }
  .cw-msg-bub.user { background: #0058bc; color: #fff; border-bottom-right-radius: 4px; }
  .cw-msg-bub.ai {
    background: #fff; color: #0d1c2e; border: 1px solid #e6eeff;
    border-bottom-left-radius: 4px; box-shadow: 0 1px 4px rgba(0,88,188,0.06);
  }
  .cw-meta { font-size: 10px; opacity: 0.5; margin-top: 3px; padding: 0 4px; }
  .cw-msg-row.user .cw-meta { text-align: right; }

  .cw-typing { display: flex; gap: 4px; padding: 3px 0; }
  .cw-typing span {
    width: 6px; height: 6px; border-radius: 50%; background: #c5d8fb;
    animation: cwDot 1.2s ease-in-out infinite;
  }
  .cw-typing span:nth-child(2) { animation-delay: 0.2s; }
  .cw-typing span:nth-child(3) { animation-delay: 0.4s; }
  @keyframes cwDot {
    0%,80%,100% { transform: translateY(0); opacity:.4; }
    40% { transform: translateY(-5px); opacity:1; }
  }

  .cw-disclaimer {
    background: #fffbeb; border-top: 1px solid #fde68a;
    padding: 5px 14px; font-size: 10px; color: #92400e;
    display: flex; gap: 5px; align-items: flex-start; line-height: 1.4; flex-shrink: 0;
  }
  .cw-input-area {
    background: #fff; border-top: 1px solid #e6eeff;
    padding: 10px 12px; display: flex; gap: 8px; align-items: flex-end; flex-shrink: 0;
  }
  .cw-textarea {
    flex: 1; border: 1.5px solid #e6eeff; border-radius: 12px;
    padding: 9px 13px; font-family: 'Inter', sans-serif;
    font-size: 13px; color: #0d1c2e; background: #f8f9ff;
    resize: none; min-height: 40px; max-height: 100px;
    outline: none; transition: border-color 0.15s; line-height: 1.5;
  }
  .cw-textarea:focus { border-color: #0058bc; background: #fff; }
  .cw-send-btn {
    width: 40px; height: 40px; border-radius: 10px;
    background: #0058bc; color: #fff; border: none; cursor: pointer;
    flex-shrink: 0; display: flex; align-items: center; justify-content: center;
    transition: all 0.15s; box-shadow: 0 2px 8px rgba(0,88,188,0.22);
  }
  .cw-send-btn:hover:not(:disabled) { background: #0050aa; transform: scale(1.05); }
  .cw-send-btn:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export default function ChatWidget({ defaultState = 'bubble' }: { defaultState?: 'bubble' | 'widget' | 'fullscreen' }) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0, role: 'ai',
      text: 'Hello! I am MedGuide AI — your medical information assistant. I can explain medical terms, medications, lab tests, and health conditions in simple language. How can I help you today?',
      time: formatTime(new Date()),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState<'bubble' | 'widget' | 'fullscreen'>(defaultState);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state !== 'bubble') {
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    }
  }, [messages, state]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    if (state === 'bubble') setState('widget');
    const userMsg: Message = { id: Date.now(), role: 'user', text: text.trim(), time: formatTime(new Date()) };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    const reply = await askMedicalAI(text.trim());
    const aiMsg: Message = { id: Date.now() + 1, role: 'ai', text: reply, time: formatTime(new Date()) };
    setMessages(prev => [...prev, aiMsg]);
    setLoading(false);
  };

  const handleSignOut = async () => {
    try { await logout(); } catch { /* ignore */ }
    clearAuthState();
    navigate('/login', { replace: true });
  };

  const handleClose = () => {
    // collapse back to FAB bubble
    setState('bubble');
  };

  const panelClass = state === 'fullscreen' ? 'cw-panel-fullscreen' : 'cw-panel-widget';

  return (
    <>
      <style>{CW_STYLES}</style>

      {/* FAB bubble */}
      {state === 'bubble' && (
        <button className="cw-bubble-fab" onClick={() => setState('widget')} title="Open MedGuide AI Chat">
          <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: 26, fontVariationSettings: "'FILL' 1" }}>
            smart_toy
          </span>
        </button>
      )}

      {/* Panel (widget or fullscreen) */}
      {state !== 'bubble' && (
        <div className={panelClass}>
          {/* Header */}
          <div className="cw-hdr">
            <div className="cw-hdr-left">
              <div className="cw-hdr-avatar">
                <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: 18, fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
              </div>
              <div>
                <div className="cw-hdr-title">MedGuide AI Chat</div>
                <div className="cw-hdr-sub">Medical information assistant</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              {state === 'fullscreen' && (
                <nav className="cw-hdr-nav">
                  <Link to="/dashboard">Dashboard</Link>
                  <Link to="/history">History</Link>
                  <button onClick={handleSignOut}>Sign out</button>
                </nav>
              )}
              <div className="cw-hdr-actions">
                <button
                  className="cw-icon-btn"
                  title={state === 'fullscreen' ? 'Restore' : 'Maximize'}
                  onClick={() => setState(state === 'fullscreen' ? 'widget' : 'fullscreen')}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                    {state === 'fullscreen' ? 'close_fullscreen' : 'open_in_full'}
                  </span>
                </button>
                <button className="cw-icon-btn cw-close" title="Close" onClick={handleClose}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick questions — fullscreen only */}
          {state === 'fullscreen' && (
            <div className="cw-quick">
              <div className="cw-quick-lbl">Quick Questions</div>
              <div className="cw-quick-wrap">
                {QUICK_QUESTIONS.map(q => (
                  <button key={q} className="cw-chip" onClick={() => sendMessage(q)}>{q}</button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="cw-msgs">
            {messages.map(msg => (
              <div key={msg.id} className={`cw-msg-row ${msg.role}`}>
                {msg.role === 'ai' && (
                  <div className="cw-ai-av">
                    <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: 13, fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
                  </div>
                )}
                <div>
                  <div className={`cw-msg-bub ${msg.role}`}>{msg.text}</div>
                  <div className="cw-meta">{msg.time}</div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="cw-msg-row ai">
                <div className="cw-ai-av">
                  <span className="material-symbols-outlined" style={{ color: '#fff', fontSize: 13, fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
                </div>
                <div className="cw-msg-bub ai">
                  <div className="cw-typing"><span /><span /><span /></div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Disclaimer */}
          <div className="cw-disclaimer">
            <span className="material-symbols-outlined" style={{ fontSize: 12, flexShrink: 0, marginTop: 1 }}>info</span>
            <span>{MEDICAL_DISCLAIMER}</span>
          </div>

          {/* Input */}
          <div className="cw-input-area">
            <textarea
              ref={inputRef}
              className="cw-textarea"
              placeholder="Ask about a medical term, medication, lab test…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
              }}
              rows={1}
            />
            <button className="cw-send-btn" onClick={() => sendMessage(input)} disabled={!input.trim() || loading}>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>send</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
