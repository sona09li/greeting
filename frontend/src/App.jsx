import React, { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Check, Flower2, Heart, PartyPopper, Plus, Sparkles, Trash2 } from "lucide-react";
import GreetingCard from "./components/GreetingCard.jsx";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api/cards";

const occasions = [
  { value: "birthday", label: "Janmadin · Birthday", icon: "🎂" },
  { value: "friendship", label: "Dosti · Friendship", icon: "🤗" },
  { value: "festival", label: "Tyohar · Festival", icon: "🪔" },
  { value: "congratulations", label: "Badhai · Congratulations", icon: "🎉" },
  { value: "thankyou", label: "Shukriya · Thank you", icon: "💌" },
];

const themes = [
  { value: "birthday", label: "Utsav", color: "#f38a70" },
  { value: "love", label: "Pyaar", color: "#d97991" },
  { value: "friendship", label: "Dosti", color: "#7eaa83" },
  { value: "festival", label: "Diwali", color: "#d5a649" },
];

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || `Request failed (${response.status})`);
  }
  return result;
}

function App() {
  const [occasion, setOccasion] = useState("birthday");
  const [theme, setTheme] = useState("birthday");
  const [previewCard, setPreviewCard] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [savedCards, setSavedCards] = useState([]);
  const [openCardId, setOpenCardId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    requestJson(API_URL)
      .then((cards) => {
        if (active) setSavedCards(cards);
      })
      .catch((loadError) => {
        if (active) setError(`Couldn't load your saved cards. ${loadError.message}`);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  function generateCard(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setPreviewCard({ occasion, theme });
    setPreviewOpen(false);
    setNotice("Your card is ready! Open it for a little surprise.");
  }

  async function saveCard() {
    if (!previewCard || isSaving) return;
    setIsSaving(true);
    setError("");
    setNotice("");
    try {
      const saved = await requestJson(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(previewCard),
      });
      setSavedCards((cards) => [saved, ...cards]);
      setPreviewCard(null);
      setPreviewOpen(false);
      setNotice("Saved with love. Your card is in My little collection.");
      document.getElementById("saved-cards")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (saveError) {
      setError(`Couldn't save your card. ${saveError.message}`);
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteCard(id) {
    setDeletingId(id);
    setError("");
    try {
      await requestJson(`${API_URL}/${encodeURIComponent(id)}`, { method: "DELETE" });
      setSavedCards((cards) => cards.filter((card) => card.id !== id));
      setOpenCardId((current) => current === id ? null : current);
      setNotice("Card deleted from your collection.");
    } catch (deleteError) {
      setError(`Couldn't delete that card. ${deleteError.message}`);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="app-shell">
      <div className="ambient ambient-peach" aria-hidden="true" />
      <div className="ambient ambient-lilac" aria-hidden="true" />
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Shubh Sandesh home">
          <span className="brand-mark"><Heart size={17} fill="currentColor" /></span>
          <span>shubh sandesh<span className="brand-period">.</span></span>
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          <a href="#create">Create a card</a>
          <a href="#saved-cards">My collection <span className="nav-count">{savedCards.length}</span></a>
        </nav>
        <a className="nav-cta" href="#create">Make a card <ArrowRight size={15} /></a>
      </header>

      <main id="home">
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> DIL SE, FOR SOMEONE SPECIAL <Sparkles size={14} /></div>
            <h1>Some feelings<br />deserve a little <em>festivity.</em></h1>
            <p className="hero-description">A birthday, a festival, or simply a reason to say you care. Make a heartfelt greeting with the warmth and color of home.</p>
            <a className="hero-link" href="#create">Create your sandesh <ArrowDown size={16} /></a>
          </div>
          <div className="hero-art" aria-label="A festive Indian greeting card decorated with marigolds, a rangoli and diyas">
            <div className="float-star star-one">✦</div>
            <div className="float-star star-two">✧</div>
            <div className="float-star star-three">✦</div>
            <div className="rangoli-art" aria-hidden="true"><span>✿</span><i>✦</i></div>
            <div className="toran-art" aria-hidden="true"><span>✿</span><span>✿</span><span>✿</span><span>✿</span><span>✿</span><span>✿</span><span>✿</span></div>
            <div className="hero-art-card">
              <span className="art-flower">✿</span>
              <span className="art-small">DIL SE, TUMHARE LIYE</span>
              <span className="art-title" lang="hi">खुशियाँ<br />मुबारक हों</span>
              <span className="art-heart">❀</span>
              <span className="art-footer">a little note, with lots of love</span>
            </div>
            <div className="hero-diya diya-left" aria-hidden="true"><i /></div>
            <div className="hero-diya diya-right" aria-hidden="true"><i /></div>
            <div className="hero-sticker"><span lang="hi">दिल से<br />with love</span></div>
          </div>
          <div className="hero-footnote"><span lang="hi">शुभ</span> KHUSHIYAAN BAANTNE KE LIYE HOTI HAIN</div>
        </section>

        <section className="create-section section-wrap" id="create">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> BANAAYEIN DIL SE</div>
              <h2>Make a little <em>sandesh</em></h2>
              <p>Choose your words, pick a festive style, and share a little warmth.</p>
            </div>
            <div className="heading-doodle" aria-hidden="true">✳</div>
          </div>

          <div className="creator-layout">
            <form className="creator-panel" onSubmit={generateCard}>
              <div className="panel-title"><span className="step-number">01</span><div><h3>Choose your greeting</h3><p>No names or personal messages are collected.</p></div></div>

              <label className="field-label" htmlFor="occasion">CHOOSE AN OCCASION</label>
              <div className="occasion-select-wrap">
                <select id="occasion" className="text-input occasion-select" value={occasion} onChange={(event) => setOccasion(event.target.value)}>
                  {occasions.map((item) => <option value={item.value} key={item.value}>{item.icon}  {item.label}</option>)}
                </select>
                <span className="select-chevron">⌄</span>
              </div>

              <div className="theme-label-row"><span className="field-label">CHUNEIN APNA ANDAAZ</span><span className="theme-note">Choose a festive design</span></div>
              <div className="theme-options" role="radiogroup" aria-label="Card theme">
                {themes.map((item) => (
                  <button className={`theme-option ${theme === item.value ? "selected" : ""}`} type="button" role="radio" aria-checked={theme === item.value} key={item.value} onClick={() => setTheme(item.value)}>
                    <span className="theme-swatch" style={{ "--swatch-color": item.color }} />{item.label}
                  </button>
                ))}
              </div>
              <button className="primary-button generate-button" type="submit"><PartyPopper size={17} /> Generate card <span className="button-arrow">→</span></button>
            </form>

            <div className="preview-panel">
              <div className="preview-panel-heading"><div><span className="step-number">02</span><span className="preview-heading-title">A little preview</span></div><span className="live-badge"><span /> LIVE PREVIEW</span></div>
              {previewCard ? (
                <div className="generated-preview">
                  <div className="preview-card-stage">
                    <div className="confetti confetti-one" /><div className="confetti confetti-two" /><div className="confetti confetti-three" /><div className="confetti confetti-four" /><div className="confetti confetti-five" />
                    <GreetingCard card={previewCard} isOpen={previewOpen} onToggle={() => setPreviewOpen((open) => !open)} />
                  </div>
                  <div className="preview-actions">
                    <p><Sparkles size={15} /> Your little masterpiece is ready.</p>
                    <button className="primary-button save-button" type="button" onClick={saveCard} disabled={isSaving}>
                      {isSaving ? "Saving..." : <><Check size={16} /> Save to my collection</>}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="empty-preview">
                  <div className="empty-card-illustration"><span className="empty-card-heart">♡</span><span className="empty-card-text" lang="hi">आपके प्यारे<br />अल्फ़ाज़</span><span className="empty-card-flower">✿</span></div>
                  <span className="empty-sparkle sparkle-a">✦</span><span className="empty-sparkle sparkle-b">✧</span>
                  <h3>Your card will bloom here</h3>
                  <p>Pick an occasion and a style to make a festive greeting.</p>
                  <div className="preview-steps"><span><i>1</i> Pick an occasion</span><ArrowRight size={14} /><span><i>2</i> Choose a style</span><ArrowRight size={14} /><span><i>3</i> Share the joy</span></div>
                </div>
              )}
            </div>
          </div>
          {(error || notice) && <div className={`feedback-message ${error ? "feedback-error" : "feedback-success"}`} role={error ? "alert" : "status"}>{error || notice}</div>}
        </section>

        <section className="collection-section section-wrap" id="saved-cards">
          <div className="collection-heading">
            <div>
                  <div className="eyebrow"><span className="eyebrow-line" /> AAPKE DIL SE</div>
                  <h2>Your <em>sandesh</em> collection</h2>
                  <p>All your thoughtful wishes, saved in one happy place.</p>
            </div>
            <a className="text-link" href="#create"><Plus size={16} /> Make another</a>
          </div>

          {isLoading ? (
            <div className="collection-state"><div className="loading-dot" /> Gathering your happy mail...</div>
          ) : savedCards.length === 0 ? (
            <div className="collection-empty">
              <div className="collection-empty-icon"><Flower2 size={26} /></div>
              <div><h3>No cards in your collection just yet</h3><p>The first one is always the most special. Go on, make somebody smile.</p></div>
              <a className="small-outline-button" href="#create">Create your first card <ArrowRight size={15} /></a>
            </div>
          ) : (
            <div className="saved-grid">
              {savedCards.map((card) => (
                <div className="saved-card-item" key={card.id}>
                  <GreetingCard card={card} compact isOpen={openCardId === card.id} onToggle={() => setOpenCardId((current) => current === card.id ? null : card.id)} />
                  <div className="saved-card-meta"><span><span className="saved-dot" /> Made with love</span><button className="delete-button" onClick={() => deleteCard(card.id)} disabled={deletingId === card.id} type="button" aria-label={`Delete saved ${card.occasion} card`}><Trash2 size={15} />{deletingId === card.id ? "Deleting..." : "Delete"}</button></div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="closing-note">
          <div className="closing-sparkle">✧</div>
          <p>Because the little things are <em>the big things.</em></p>
          <span>MAKE SOMETHING MEANINGFUL TODAY <Heart size={13} fill="currentColor" /></span>
          <div className="closing-sparkle closing-sparkle-right">✦</div>
        </section>
      </main>

      <footer className="footer"><a className="brand footer-brand" href="#home"><span className="brand-mark"><Heart size={15} fill="currentColor" /></span><span>shubh sandesh<span className="brand-period">.</span></span></a><span>Dil se, for the people who make life lovely.</span><a href="#home" className="back-top">Back to top ↑</a></footer>
    </div>
  );
}

export default App;
