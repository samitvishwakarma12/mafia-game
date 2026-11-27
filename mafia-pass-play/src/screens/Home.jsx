import "./Home.css";
import { ROLE_ASSETS } from "../game/roleAssets";

function Home({ onStart }) {
  return (
    <main className="home">
      <nav className="navbar">
        <div className="brand">
          <span className="brand-icon">♟</span>
          <span>MAFIA<span className="brand-accent">.</span></span>
        </div>

        <div className="nav-tag">
          <span className="online-dot"></span>
          LOCAL PARTY GAME
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow">
            ✦ THE ULTIMATE SOCIAL DEDUCTION GAME
          </div>

          <h1>
            TRUST NO ONE.
            <br />
            <span>EXCEPT YOURSELF.</span>
          </h1>

          <p className="hero-description">
            16 unique roles across Civilians, Police, and the Mafia Syndicate.
            Gather your friends, pass the device around,
            and find out who's lying.
          </p>

          <button className="start-button" onClick={onStart}>
            START GAME <span>→</span>
          </button>

          <p className="start-caption">
            NO LOGIN · NO DOWNLOAD · JUST PLAY
          </p>
        </div>

        <div className="game-preview">
          <div className="preview-top">
            <span>YOUR NIGHT BEGINS</span>
            <span className="preview-dots">● ● ●</span>
          </div>

          <div className="preview-cards">
            <div className="role-card citizen">
              {ROLE_ASSETS.villager?.symbol ? (
                <img src={ROLE_ASSETS.villager.symbol} alt="Villager" className="preview-role-svg" />
              ) : (
                <span className="role-symbol">☀</span>
              )}
              <span className="role-name">VILLAGER</span>
              <span className="role-sub">CIVILIAN</span>
            </div>

            <div className="role-card mafia">
              {ROLE_ASSETS.mafia?.symbol ? (
                <img src={ROLE_ASSETS.mafia.symbol} alt="Mafia" className="preview-role-svg" />
              ) : (
                <span className="role-symbol">♠</span>
              )}
              <span className="role-name">MAFIA</span>
              <span className="role-sub">SYNDICATE</span>
            </div>

            <div className="role-card police">
              {ROLE_ASSETS.police?.symbol ? (
                <img src={ROLE_ASSETS.police.symbol} alt="Police" className="preview-role-svg" />
              ) : (
                <span className="role-symbol">⌕</span>
              )}
              <span className="role-name">POLICE</span>
              <span className="role-sub">LAW & ORDER</span>
            </div>

            <div className="role-card doctor">
              {ROLE_ASSETS.doctor?.symbol ? (
                <img src={ROLE_ASSETS.doctor.symbol} alt="Doctor" className="preview-role-svg" />
              ) : (
                <span className="role-symbol">✚</span>
              )}
              <span className="role-name">DOCTOR</span>
              <span className="role-sub">HEALER</span>
            </div>
          </div>

          <div className="preview-bottom">
            <span>16 EXPANDED ROLES</span>
            <span>WHO CAN YOU TRUST?</span>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>MAFIA. © 2026</span>
        <span>MADE FOR GAME NIGHTS <span className="footer-heart">♥</span></span>
      </footer>
    </main>
  );
}

export default Home;
