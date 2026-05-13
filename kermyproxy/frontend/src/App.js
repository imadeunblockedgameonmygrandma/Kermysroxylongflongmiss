import React, { useState, useEffect, useRef } from 'react';
import './App.css';

const BACKEND = process.env.REACT_APP_BACKEND_URL || '';

// ─── Kermy Quotes ───────────────────────────────────────────────────────────
const KERMY_QUOTES = [
  "It's not easy being anonymous.",
  "Hop through the web, leave no trace!",
  "What's on the other side of that URL? Let's find out!",
  "Ribbit. Your IP is hidden. Ribbit.",
  "Even Piggy can't find you now.",
  "Being green AND private — best of both worlds.",
  "I've been hopping through networks since the Muppet Show.",
  "No logs. No trackers. Just hops.",
  "The internet is like a swamp — let Kermy guide you.",
];

// ─── Frog SVG Logo ────────────────────────────────────────────────────────
function FrogLogo({ size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Shield */}
      <path d="M50 8 L82 22 L82 52 Q82 75 50 92 Q18 75 18 52 L18 22 Z" fill="#1a5c1a" stroke="#4ade80" strokeWidth="2"/>
      <path d="M50 16 L75 27 L75 52 Q75 70 50 84 Q25 70 25 52 L25 27 Z" fill="#166016"/>
      {/* Frog head */}
      <ellipse cx="50" cy="48" rx="18" ry="15" fill="#22c55e"/>
      {/* Eyes */}
      <circle cx="43" cy="38" r="6" fill="#16a34a"/>
      <circle cx="57" cy="38" r="6" fill="#16a34a"/>
      <circle cx="43" cy="37" r="3.5" fill="white"/>
      <circle cx="57" cy="37" r="3.5" fill="white"/>
      <circle cx="44" cy="37" r="2" fill="#111"/>
      <circle cx="58" cy="37" r="2" fill="#111"/>
      <circle cx="44.8" cy="36.2" r="0.7" fill="white"/>
      <circle cx="58.8" cy="36.2" r="0.7" fill="white"/>
      {/* Nostrils */}
      <circle cx="47" cy="44" r="1.2" fill="#15803d"/>
      <circle cx="53" cy="44" r="1.2" fill="#15803d"/>
      {/* Smile */}
      <path d="M41 52 Q50 59 59 52" stroke="#15803d" strokeWidth="2" fill="none" strokeLinecap="round"/>
      {/* Wifi/signal on shield */}
      <path d="M38 68 Q50 60 62 68" stroke="#4ade80" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7"/>
      <path d="M42 73 Q50 67 58 73" stroke="#4ade80" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7"/>
      <circle cx="50" cy="77" r="2" fill="#4ade80" opacity="0.9"/>
    </svg>
  );
}

// ─── Particle Background ─────────────────────────────────────────────────
function Particles() {
  return (
    <div className="particles" aria-hidden="true">
      {Array.from({ length: 20 }).map((_, i) => (
        <div key={i} className="particle" style={{
          left: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 15}s`,
          animationDuration: `${10 + Math.random() * 20}s`,
          fontSize: `${10 + Math.random() * 16}px`,
          opacity: 0.15 + Math.random() * 0.25,
        }}>🐸</div>
      ))}
    </div>
  );
}

// ─── Search Results Component ────────────────────────────────────────────
function SearchResults({ results, query, onNavigate, loading }) {
  if (loading) {
    return (
      <div className="search-results-container">
        <div className="search-loading">
          <div className="hop-loader">
            <span>🐸</span>
            <span>🐸</span>
            <span>🐸</span>
          </div>
          <p>Kermy is hopping through DuckDuckGo...</p>
        </div>
      </div>
    );
  }

  if (!results) return null;

  return (
    <div className="search-results-container">
      <div className="results-header">
        <span className="results-count">🐸 Found {results.length} results for "<strong>{query}</strong>"</span>
      </div>
      {results.length === 0 ? (
        <div className="no-results">
          <p>Ribbit... no results found. Try a different search!</p>
        </div>
      ) : (
        <div className="results-list">
          {results.map((r, i) => (
            <div key={i} className="result-card" onClick={() => onNavigate(r.url)}>
              <div className="result-favicon">
                <img
                  src={`https://www.google.com/s2/favicons?domain=${new URL(r.url).hostname}&sz=32`}
                  alt=""
                  onError={e => { e.target.style.display = 'none'; }}
                />
              </div>
              <div className="result-content">
                <div className="result-url">{r.url}</div>
                <h3 className="result-title">{r.title}</h3>
                <p className="result-snippet">{r.snippet}</p>
              </div>
              <div className="result-hop">
                <span>Hop →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Stats Bar ────────────────────────────────────────────────────────────
function StatsBar({ sessionCount }) {
  return (
    <div className="stats-bar">
      <div className="stat">
        <span className="stat-num">{sessionCount}</span>
        <span className="stat-label">Hops This Session</span>
      </div>
      <div className="stat-divider">🐸</div>
      <div className="stat">
        <span className="stat-num">0</span>
        <span className="stat-label">Logs Kept</span>
      </div>
      <div className="stat-divider">🐸</div>
      <div className="stat">
        <span className="stat-num">∞</span>
        <span className="stat-label">Lily Pads Available</span>
      </div>
    </div>
  );
}

// ─── Feature Cards ────────────────────────────────────────────────────────
function FeatureCards() {
  const features = [
    { icon: '🔒', title: 'Zero Logs', desc: 'Kermy keeps no records. What hops in the swamp, stays in the swamp.' },
    { icon: '🌐', title: 'Any Website', desc: 'Bypass blocks and browse any URL — news, social media, streaming, you name it.' },
    { icon: '🔍', title: 'Private Search', desc: 'Powered by DuckDuckGo. Search without trackers watching your every query.' },
    { icon: '⚡', title: 'Fast Hops', desc: 'Optimized proxy routing for speed. Kermit hops fast when he needs to.' },
    { icon: '🛡️', title: 'SSL Support', desc: 'Full HTTPS support. Your connection to Kermy is always encrypted.' },
    { icon: '🆓', title: 'Free Forever', desc: 'No accounts, no subscriptions, no nonsense. It\'s not easy being free.' },
  ];

  return (
    <div className="features-grid">
      {features.map((f, i) => (
        <div key={i} className="feature-card">
          <div className="feature-icon">{f.icon}</div>
          <h3 className="feature-title">{f.title}</h3>
          <p className="feature-desc">{f.desc}</p>
        </div>
      ))}
    </div>
  );
}

// ─── Popular Sites ────────────────────────────────────────────────────────
function PopularSites({ onNavigate }) {
  const sites = [
    { name: 'YouTube', url: 'https://youtube.com', icon: '▶️' },
    { name: 'Reddit', url: 'https://reddit.com', icon: '🤖' },
    { name: 'Wikipedia', url: 'https://wikipedia.org', icon: '📖' },
    { name: 'Twitter/X', url: 'https://x.com', icon: '𝕏' },
    { name: 'Instagram', url: 'https://instagram.com', icon: '📷' },
    { name: 'TikTok', url: 'https://tiktok.com', icon: '🎵' },
    { name: 'GitHub', url: 'https://github.com', icon: '💻' },
    { name: 'Google', url: 'https://google.com', icon: '🔍' },
  ];

  return (
    <div className="popular-section">
      <h3 className="popular-title">🐸 Popular Lily Pads</h3>
      <div className="popular-grid">
        {sites.map((s, i) => (
          <button key={i} className="popular-site" onClick={() => onNavigate(s.url)}>
            <span className="popular-icon">{s.icon}</span>
            <span className="popular-name">{s.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Proxy Modal / Iframe Viewer ──────────────────────────────────────────
function ProxyViewer({ url, onClose }) {
  const [status, setStatus] = useState('loading');
  const [copyDone, setCopyDone] = useState(false);
  const iframeRef = useRef(null);

  const proxyUrl = `${BACKEND}/proxy?url=${encodeURIComponent(url)}`;

  const copyLink = () => {
    navigator.clipboard.writeText(proxyUrl).then(() => {
      setCopyDone(true);
      setTimeout(() => setCopyDone(false), 2000);
    });
  };

  const openNew = () => window.open(proxyUrl, '_blank');

  return (
    <div className="proxy-viewer-overlay">
      <div className="proxy-viewer">
        <div className="proxy-viewer-toolbar">
          <span className="proxy-viewer-logo">🐸</span>
          <div className="proxy-viewer-url">
            <span className="proxy-viewer-url-text">{url}</span>
          </div>
          <div className="proxy-viewer-actions">
            <button className="pv-btn" onClick={copyLink} title="Copy proxy URL">
              {copyDone ? '✓' : '📋'}
            </button>
            <button className="pv-btn" onClick={openNew} title="Open in new tab">
              ↗
            </button>
            <button className="pv-btn pv-close" onClick={onClose} title="Close">
              ✕
            </button>
          </div>
        </div>
        {status === 'loading' && (
          <div className="proxy-loading">
            <div className="hop-loader large">
              <span>🐸</span><span>🐸</span><span>🐸</span>
            </div>
            <p>Kermy is hopping to your destination...</p>
          </div>
        )}
        <iframe
          ref={iframeRef}
          src={proxyUrl}
          className="proxy-iframe"
          title="KermyProxy viewer"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          style={{ display: status === 'loading' ? 'none' : 'block' }}
        />
        {status === 'error' && (
          <div className="proxy-error">
            <p>🐸 Ribbit... couldn't load that page in frame mode.</p>
            <button className="kermy-btn-secondary" onClick={openNew}>Open in New Tab Instead</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────
export default function App() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('browse'); // 'browse' | 'search'
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [proxyUrl, setProxyUrl] = useState(null);
  const [sessionCount, setSessionCount] = useState(0);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIdx(i => (i + 1) % KERMY_QUOTES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Check if input is a URL or a search query
  function detectInputType(val) {
    const v = val.trim();
    if (!v) return 'none';
    if (v.match(/^https?:\/\//i)) return 'url';
    if (v.match(/^[\w.-]+\.[a-z]{2,}(\/|$)/i) && !v.includes(' ')) return 'url';
    return 'search';
  }

  async function handleGo(e) {
    e?.preventDefault();
    const val = input.trim();
    if (!val) return;

    setError('');
    const type = detectInputType(val);

    if (type === 'url') {
      let finalUrl = val;
      if (!finalUrl.match(/^https?:\/\//i)) finalUrl = 'https://' + finalUrl;
      navigate(finalUrl);
    } else {
      // Search
      setSearchLoading(true);
      setSearchResults(null);
      setSearchQuery(val);
      setProxyUrl(null);
      try {
        const res = await fetch(`${BACKEND}/api/search?q=${encodeURIComponent(val)}`);
        const data = await res.json();
        setSearchResults(data.results || []);
      } catch (err) {
        setError('Search failed. Make sure the backend is running!');
      } finally {
        setSearchLoading(false);
      }
    }
  }

  function navigate(url) {
    setProxyUrl(url);
    setSearchResults(null);
    setSessionCount(c => c + 1);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleGo(e);
  }

  const inputType = detectInputType(input);

  return (
    <div className="app">
      <Particles />

      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo-area">
            <FrogLogo size={44} />
            <div className="logo-text">
              <span className="logo-name">KermyProxy</span>
              <span className="logo-tagline">Hop through the web anonymously</span>
            </div>
          </div>
          <nav className="header-nav">
            <a href="#features" className="nav-link">Features</a>
            <a href="#about" className="nav-link">About</a>
            <a
              href="https://github.com"
              className="nav-link nav-github"
              target="_blank"
              rel="noreferrer"
            >GitHub</a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="main">
        <section className="hero">
          <div className="hero-logo">
            <FrogLogo size={100} />
            <div className="hero-logo-ring" />
          </div>
          <h1 className="hero-title">
            <span className="hero-title-main">KermyProxy</span>
            <span className="hero-title-sub">🐸 Web Proxy & Browser</span>
          </h1>
          <p className="hero-tagline">Hop through the web anonymously</p>
          <p className="hero-quote">" {KERMY_QUOTES[quoteIdx]} "</p>

          {/* Main Input */}
          <div className="search-box-wrapper">
            <div className="mode-tabs">
              <button
                className={`mode-tab ${mode === 'browse' ? 'active' : ''}`}
                onClick={() => setMode('browse')}
              >🌐 Browse</button>
              <button
                className={`mode-tab ${mode === 'search' ? 'active' : ''}`}
                onClick={() => setMode('search')}
              >🔍 Search</button>
            </div>

            <div className="search-box">
              <div className="search-icon">
                {inputType === 'url' ? '🌐' : inputType === 'search' ? '🔍' : '🐸'}
              </div>
              <input
                ref={inputRef}
                type="text"
                className="search-input"
                placeholder={mode === 'browse' ? 'Enter URL to browse privately...' : 'Search the web privately...'}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                spellCheck="false"
              />
              {input && (
                <button className="search-clear" onClick={() => { setInput(''); inputRef.current?.focus(); }}>✕</button>
              )}
              <button className="search-btn" onClick={handleGo}>
                <span>Go!</span>
                <span className="search-btn-frog">🐸</span>
              </button>
            </div>

            {input && (
              <div className="input-hint">
                {inputType === 'url' ? '🌐 Will proxy this URL' : inputType === 'search' ? '🔍 Will search DuckDuckGo' : ''}
              </div>
            )}

            {error && <div className="error-msg">❌ {error}</div>}
          </div>

          <StatsBar sessionCount={sessionCount} />
        </section>

        {/* Search Results */}
        {(searchResults !== null || searchLoading) && (
          <SearchResults
            results={searchResults}
            query={searchQuery}
            onNavigate={navigate}
            loading={searchLoading}
          />
        )}

        {/* Popular Sites */}
        {!searchResults && !searchLoading && (
          <PopularSites onNavigate={navigate} />
        )}

        {/* Features */}
        <section className="features-section" id="features">
          <h2 className="section-title">Why Hop With Kermy?</h2>
          <FeatureCards />
        </section>

        {/* About */}
        <section className="about-section" id="about">
          <div className="about-card">
            <div className="about-frog">🐸</div>
            <h2>About KermyProxy</h2>
            <p>
              KermyProxy is a free, open-source web proxy inspired by CroxyProxy. 
              Built by frogs, for frogs — and anyone who values online privacy. 
              We believe it shouldn't be hard to browse the web without being tracked.
            </p>
            <p>
              Powered by Node.js and React, KermyProxy routes your requests through our 
              server, masking your IP and bypassing content filters. It's not easy being 
              anonymous — but with Kermy, it's pretty darn close.
            </p>
            <div className="about-badges">
              <span className="badge">🔒 No Logs</span>
              <span className="badge">⚡ Fast</span>
              <span className="badge">🆓 Free</span>
              <span className="badge">🐸 Frog-Powered</span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-logo">
            <FrogLogo size={28} />
            <span>KermyProxy</span>
          </div>
          <p className="footer-tagline">It's not easy being anonymous. But we make it easy.</p>
          <div className="footer-links">
            <a href="#features">Features</a>
            <a href="#about">About</a>
            <span>•</span>
            <span>© 2024 KermyProxy. Zero logs guaranteed.</span>
          </div>
        </div>
      </footer>

      {/* Proxy Viewer Modal */}
      {proxyUrl && (
        <ProxyViewer url={proxyUrl} onClose={() => setProxyUrl(null)} />
      )}
    </div>
  );
}
