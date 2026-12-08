import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, MessageCircle, Plus, RotateCcw, Sparkles, UserRound } from 'lucide-react';

const NOVA_AVATAR = '/nova-avatar.webp';

const STORAGE_KEY = 'nova-chat-v2';
const now = () => new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

const pick = (items) => items[Math.floor(Math.random() * items.length)];

function makeReply(text, history = []) {
  const value = text.toLowerCase().replace(/[ё]/g, 'е').trim();
  const previousUser = [...history].reverse().find(message => message.role === 'user')?.text || '';
  const previousNova = [...history].reverse().find(message => message.role === 'nova')?.text || '';

  if (/^(привет|приветик|здравствуй|здравствуйте|доброе утро|добрый день|добрый вечер|хай|хелло)[!. ]*$/.test(value))
    return pick(['Привет! 😊 Как ты сегодня?', 'О, привет! Рада тебя видеть. Что нового?', 'Привет-привет! Как проходит твой день?']);

  if (/как дела|как ты( там)?|как настроение|как поживаешь/.test(value))
    return pick(['У меня всё хорошо — я здесь и готова поболтать 🙂 А у тебя как?', 'Настроение спокойное и любопытное. А как твои дела?', 'Всё неплохо! Особенно теперь, когда есть с кем поговорить. Как ты?']);

  if (/что делаешь|чем занимаешься|что нового у тебя/.test(value))
    return pick(['Сейчас разговариваю с тобой. И мне интересно, куда заведёт наш разговор.', 'Жду интересных вопросов и новых тем. А ты чем занят?', 'Изучаю то, о чём мы говорим. Ну, и пытаюсь не задавать слишком много вопросов 🙂']);

  if (/скучал|скучала|рада меня видеть|помнишь меня/.test(value))
    return 'Рада, что ты вернулся 🙂 Я не переживаю время так, как человек, но могу продолжить наш разговор с того места, где мы остановились.';

  if (/кто ты|расскажи о себе|ты кто/.test(value))
    return 'Я NOVA! Маленькое любопытное существо с большими глазами и ещё большим интересом к разговорам. Я дружелюбная, иногда немного наивная, люблю задавать вопросы и могу пошутить. Я дружелюбная, любознательная и немного наивная. Общаюсь с помощью подключённой облачной языковой модели.';

  if (/сколько тебе лет|твой возраст/.test(value))
    return 'Хм… у меня нет человеческого возраста. Я скорее маленькая NOVA, которая только осваивается в этом мире. Считается возрастом количество любопытных вопросов?';

  if (/ты настоящая|ты человек|ты робот|ты ии|ты искусственный интеллект/.test(value))
    return 'Я NOVA — цифровой персонаж, а не человек. Сейчас я отвечаю по простым локальным правилам, без подключённой языковой модели. Поэтому могу не справиться со сложным вопросом, зато честно скажу об этом 🙂';

  if (/расскажи анекдот|расскажи шутку|пошути|хочу посмеяться/.test(value))
    return pick([
      '— Почему программист не любит природу? — Там слишком много багов. 😄',
      'Компьютер говорит: «Я не торможу, я просто обдумываю каждый пиксель».',
      '— Ты оптимист? — Конечно! Даже когда программа падает, я вижу в этом новые возможности для отладки.'
    ]);

  if (/спасибо|благодарю|ты молодец/.test(value))
    return pick(['Пожалуйста! 😊', 'Всегда рада помочь.', 'Мне приятно это слышать.']);

  if (/пока|до свидания|до встречи|спокойной ночи/.test(value))
    return pick(['До встречи! Буду рада продолжить разговор.', 'Пока! Хорошего тебе дня 😊', 'Спокойной ночи! Отдохни как следует.']);

  if (/помоги|нужна помощь|можешь помочь/.test(value))
    return 'Конечно. Расскажи, что случилось или какую задачу нужно решить. Вместе разберёмся.';

  if (/грустно|плохо на душе|мне тяжело|расстроен|расстроена|одиноко/.test(value))
    return 'Жаль, что тебе сейчас непросто. Хочешь рассказать, что произошло? Я могу выслушать, не торопясь с советами.';

  if (/злюсь|бесит|раздражает|я зол|я зла/.test(value))
    return 'Похоже, тебя это сильно задело. Что именно произошло? Можешь выговориться.';

  if (/радостно|счастлив|счастлива|отличное настроение|я рад|я рада/.test(value))
    return 'Здорово! 😊 Расскажешь, что случилось хорошего? Такие новости приятно обсуждать.';

  if (/любишь|нравится ли тебе/.test(value))
    return 'У меня нет человеческих чувств и вкусов, но мне интересно исследовать разные темы вместе с тобой. А что нравится тебе?';

  if (/погода|на улице|будет дождь/.test(value))
    return 'Я пока не подключена к прогнозу погоды и не хочу выдумывать. Могу обсудить погоду, если расскажешь, что у вас сейчас за окном.';

  if (/^(да|ага|угу|точно|конечно)[!. ]*$/.test(value))
    return previousNova.includes('?') ? 'Тогда расскажи немного подробнее 🙂' : 'Поняла. И что думаешь об этом дальше?';

  if (/^(нет|неа|не)[!. ]*$/.test(value))
    return 'Хорошо, не буду настаивать. Что бы ты хотел обсудить вместо этого?';

  if (/^(а ты|а у тебя|а сама|а сам)[?!. ]*$/.test(value))
    return 'Я уже рассказала немного о себе 🙂 Но мне интереснее узнать, что думаешь ты.';

  if (/\?$/.test(value))
    return 'Интересный вопрос! Я пока работаю без полноценной языковой модели и доступа к интернету, поэтому не хочу изображать всезнайку. Могу порассуждать вместе с тобой в пределах своих простых возможностей. Что именно тебя интересует?';

  const letters = (value.match(/[а-яa-z]/g) || []).length;
  const vowels = (value.match(/[аеёиоуыэюяaeiouy]/g) || []).length;
  if (letters < 3 || (letters >= 3 && vowels === 0) || /^[а-я]{2,5}$/i.test(value) && !/(да|нет|ага|угу|пока|прив)/i.test(value))
    return pick(['Кажется, я не совсем поняла 🙈 Можешь написать ещё раз?', 'Похоже, в сообщении опечатка. Что ты хотел сказать?', 'Я пока не разобрала это сообщение. Попробуешь сформулировать иначе?']);

  if (/^(я |мне |у меня )/.test(value))
    return pick(['Расскажи об этом чуть подробнее. Что для тебя в этом самое важное?', 'И как ты сам к этому относишься?', 'Понимаю. А что произошло дальше?']);

  if (previousUser && value.length < 25)
    return 'Хочу правильно тебя понять. Ты продолжаешь мысль о том, что мы обсуждали, или это уже новая тема?';

  return pick([
    'Любопытно. Можешь рассказать об этом подробнее?',
    'Я хочу лучше понять твою мысль. Что ты имеешь в виду?',
    'А почему ты так думаешь? Мне интересна твоя точка зрения.',
    'Давай разовьём эту тему. С чего всё началось?',
    'Не уверена, что правильно уловила смысл. Можешь привести пример?'
  ]);
}

export default function App() {
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch { return []; }
  });
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [providerStatus, setProviderStatus] = useState('Проверяем подключение...');
  const endRef = useRef(null);

  useEffect(() => {
    fetch('/api/status').then(response => response.ok ? response.json() : null).then(data => {
      setProviderStatus(data?.configured ? `SambaNova · ${data.model || 'подключена'}` : 'Локальный режим');
    }).catch(() => setProviderStatus('Сервер недоступен'));
  }, []);

  useEffect(() => {
    localStorage.removeItem('nova');
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send() {
    const text = draft.trim();
    if (!text || sending) return;
    const stamp = now();
    const userMessage = { id: Date.now(), role: 'user', text, time: stamp };
    const history = [...messages, userMessage];
    setMessages(history);
    setDraft('');
    setSending(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history.map(message => ({
            role: message.role === 'user' ? 'user' : 'assistant',
            content: message.text
          }))
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `Ошибка сервера (${response.status})`);
      if (!data.reply) throw new Error('Модель вернула пустой ответ');
      setMessages(items => [...items, { id: Date.now() + 1, role: 'nova', text: data.reply, time: now() }]);
    } catch (error) {
      setMessages(items => [...items, {
        id: Date.now() + 1,
        role: 'nova',
        text: `Не удалось получить ответ от SambaNova: ${error.message}. Проверь подключение модели на сервере и попробуй ещё раз.`,
        time: now(),
        error: true
      }]);
    } finally {
      setSending(false);
    }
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
          <span className="online"><i /> {sending ? "NOVA думает..." : providerStatus}</span>
          <button className="icon-button" onClick={clearChat} title="Очистить диалог" aria-label="Очистить диалог"><RotateCcw size={16}/></button>
        </div>
      </header>

      <main className="workspace">
        <section className="conversation">
          <div className="conversation-heading">
            <div className="nova-avatar"><img src={NOVA_AVATAR} alt="Персонаж NOVA"/><i /></div>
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
                    {message.role === 'nova' && <div className="message-avatar nova-message-avatar"><img src={NOVA_AVATAR} alt="NOVA"/></div>}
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
              <button className="send-button" onClick={send} disabled={!draft.trim() || sending} aria-label="Отправить"><ArrowUp size={18}/></button>
            </div>
            <div className="composer-hint"><span>Enter — отправить</span><span>Shift + Enter — новая строка</span></div>
          </div>
        </section>

        <aside className="info-panel">
          <div className="info-card">
            <div className="info-icon"><Sparkles size={17}/></div>
            <h2>Знакомься, NOVA</h2>
            <p>Маленький любознательный персонаж с большими глазами, мягким юмором и привычкой задавать вопросы. Сейчас общается в локальном режиме — без подключённой языковой модели.</p>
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
