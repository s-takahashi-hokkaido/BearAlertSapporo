import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

function Navbar({ user, onLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="bear-emoji">🐻</span>
          <span>ヒグマ見守りアプリ</span>
        </Link>

        <button
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="メニュー"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <ul className={`navbar-menu ${mobileMenuOpen ? 'open' : ''}`}>
          <li>
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>
              ホーム
            </Link>
          </li>
          <li>
            <Link to="/map" onClick={() => setMobileMenuOpen(false)}>
              マップ
            </Link>
          </li>
          <li>
            <Link to="/report" onClick={() => setMobileMenuOpen(false)}>
              目撃報告
            </Link>
          </li>
          <li>
            <Link to="/education" onClick={() => setMobileMenuOpen(false)}>
              学習
            </Link>
          </li>
          {user ? (
            <>
              <li>
                <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>
                  マイページ
                </Link>
              </li>
              <li>
                <button className="btn btn-outline" onClick={onLogout}>
                  ログアウト
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <button className="btn btn-outline">ログイン</button>
                </Link>
              </li>
              <li>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <button className="btn btn-primary">新規登録</button>
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;

