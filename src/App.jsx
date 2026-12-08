import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, MessageCircle, Plus, RotateCcw, Sparkles, UserRound } from 'lucide-react';

const STORAGE_KEY = 'nova-chat-v2';
const now = () => new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

function makeReply(text) {
  const value = text.toLowerCase();
  if (/привет|здравств|доброе утро|добрый вечер/.test(value)) return 'Привет! Рада знакомству. О чём поговорим?';
  if (/кто ты|расскажи о себе/.test(value)) return 'Я NOVA — цифровой собеседник. Могу обсуждать идеи, помогать разбираться в задачах и просто поддерживать разговор. Каким будет наш первый разговор?';
  if (/помоги|не знаю с чего начать/.test(value)) return 'Давай разберёмся вместе. Расскажи немного подробнее, что сейчас у тебя на уме.';
  if (/спасибо/.test(value)) return 'Пожалуйста! Если захочешь продолжить — я здесь.';
  return 'Я тебя услышала. Расскажи об этом чуть больше — мне хочется лучше понять, что ты имеешь в виду.';
}

export default function App() {
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch { return []; }
  });
  const [draft, setDraft] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    localStorage.removeItem('nova');
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function send() {
    const text = draft.trim();
    if (!text) return;
    const stamp = now();
    setMessages(items => [...items,
      { id: Date.now(), role: 'user', text, time: stamp },
      { id: Date.now() + 1, role: 'nova', text: makeReply(text), time: now() }
    ]);
    setDraft('');
  }

  function clearChat() {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="NOVA">
          <span className="brand-mark"><Sparkles size={19} /></span>
          <span><strong>NOVA</strong><small>ЛИЧНОЕ ПРОСТРАНСТВО</small></span>
        </a>
        <div className="top-actions">
          <span className="online"><i /> В сети</span>
          <button className="icon-button" onClick={clearChat} title="Очистить диалог" aria-label="Очистить диалог"><RotateCcw size={16}/></button>
        </div>
      </header>

      <main className="workspace">
        <section className="conversation">
          <div className="conversation-heading">
            <div className="nova-avatar"><Sparkles size={20}/><i /></div>
            <div><h1>NOVA</h1><p>Твой цифровой собеседник</p></div>
          </div>

          <div className="chat-scroll">
            {messages.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><MessageCircle size={25}/></div>
                <h2>Начнём разговор</h2>
                <p>Здесь пока ничего нет. Напиши первое сообщение — тему выбираешь ты.</p>
              </div>
            ) : (
              <div className="message-list">
                {messages.map(message => (
                  <article className={`message ${message.role}`} key={message.id}>
                    {message.role === 'nova' && <div className="message-avatar"><Sparkles size={14}/></div>}
                    <div className="message-content"><p>{message.text}</p><time>{message.time}</time></div>
                    {message.role === 'user' && <div className="message-avatar user-avatar"><UserRound size={14}/></div>}
                  </article>
                ))}
                <div ref={endRef}/>
              </div>
            )}
          </div>

          <div className="composer-wrap">
            <div className="composer">
              <textarea value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder="Напиши сообщение..." rows={1}/>
              <button className="send-button" onClick={send} disabled={!draft.trim()} aria-label="Отправить"><ArrowUp size={18}/></button>
            </div>
            <div className="composer-hint"><span>Enter — отправить</span><span>Shift + Enter — новая строка</span></div>
          </div>
        </section>

        <aside className="info-panel">
          <div className="info-card">
            <div className="info-icon"><Sparkles size={17}/></div>
            <h2>Пространство NOVA</h2>
            <p>Без заранее заданного сюжета и навязанных тем. Разговор развивается так, как решишь ты.</p>
          </div>
          <div className="info-card subtle-card">
            <span className="section-kicker">ТЕКУЩИЙ ДИАЛОГ</span>
            <div className="conversation-count"><strong>{messages.filter(m => m.role === 'user').length}</strong><span>твоих сообщений</span></div>
            <button className="text-action" onClick={clearChat}><Plus size={14}/> Начать заново</button>
          </div>
          <div className="privacy-note">История диалога сохраняется только в этом браузере.</div>
        </aside>
      </main>
      <footer><span>NOVA</span><span>ТВОЁ ПРОСТРАНСТВО ДЛЯ ОБЩЕНИЯ</span></footer>
    </div>
  );
}
