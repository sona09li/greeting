import React from "react";
import { Heart, Sparkles } from "lucide-react";

const occasionCopy = {
  birthday: { title: "जन्मदिन मुबारक", subtitle: "Happy birthday", message: "Aaj ka din khushiyon, pyaar aur mithaas se bhara ho!", icon: "🎂", signoff: "Dher saari khushiyaan!" },
  friendship: { title: "दोस्ती के नाम", subtitle: "To a wonderful friend", message: "Dosti ka rishta hamesha yun hi khilta rahe!", icon: "🤗", signoff: "Dosti hamesha!" },
  festival: { title: "शुभ त्योहार", subtitle: "Season's greetings", message: "Aapke ghar mein sukh, shanti aur khushhaali aaye!", icon: "🪔", signoff: "Khushiyon bhara tyohar!" },
  congratulations: { title: "बहुत बहुत बधाई", subtitle: "Congratulations", message: "Aapki mehnat aur kaamyabi ka jashn ho!", icon: "🎉", signoff: "Shabash, you did it!" },
  thankyou: { title: "दिल से शुक्रिया", subtitle: "Thank you", message: "Aapki meherbani ke liye dil se shukriya!", icon: "💌", signoff: "Dil se, thank you!" },
};

const themeIcons = {
  birthday: "🎈",
  love: "💗",
  friendship: "🌼",
  festival: "✨",
};

export default function GreetingCard({ card, isOpen, onToggle, compact = false }) {
  const copy = occasionCopy[card.occasion] ?? occasionCopy.birthday;

  return (
    <article className={`greeting-card theme-${card.theme} ${isOpen ? "is-open" : ""} ${compact ? "is-compact" : ""}`}>
      <div className="card-decoration card-decoration-one" aria-hidden="true">✦</div>
      <div className="card-decoration card-decoration-two" aria-hidden="true">✦</div>
      <div className="card-sparkle" aria-hidden="true"><Sparkles size={19} /></div>
      <div className="card-front">
        <span className="card-icon" aria-hidden="true">{copy.icon}</span>
        <p className="card-eyebrow">DIL SE, FOR</p>
        <h3 lang="hi">आपके लिए</h3>
        <div className="card-rule"><span /></div>
        <p className="card-prompt">{isOpen ? "A note, just for you" : "Andar ek chhota sa sandesh hai..."}</p>
        <button className="card-open-button" onClick={onToggle} type="button" aria-expanded={isOpen}>
          {isOpen ? "Close card" : "Open card"} <span aria-hidden="true">{isOpen ? "↗" : "→"}</span>
        </button>
      </div>
      <div className="card-inside" aria-hidden={!isOpen}>
        <span className="inside-icon" aria-hidden="true">{themeIcons[card.theme] ?? "💌"}</span>
        <h4 lang="hi">{copy.title}</h4>
        <p className="inside-subtitle">{copy.subtitle}</p>
        <p className="inside-message">{copy.message}</p>
        <p className="inside-signoff">{copy.signoff} <Heart size={14} fill="currentColor" /></p>
      </div>
    </article>
  );
}
