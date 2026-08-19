// ========================================
// スムーススクロール
// ========================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const navHeight = document.querySelector('.navbar').offsetHeight;
            const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ========================================
// アクションタブの切り替え
// ========================================

const actionTabs = document.querySelectorAll('.action-tab');
const actionPanels = document.querySelectorAll('.action-panel');

actionTabs.forEach(tab => {
    tab.addEventListener('click', function() {
        // すべてのタブとパネルから active クラスを削除
        actionTabs.forEach(t => t.classList.remove('active'));
        actionPanels.forEach(p => p.classList.remove('active'));

        // クリックされたタブに active クラスを追加
        this.classList.add('active');

        // 対応するパネルを表示
        const targetPanel = this.getAttribute('data-tab');
        const panel = document.querySelector(`[data-panel="${targetPanel}"]`);
        if (panel) {
            panel.classList.add('active');
        }
    });
});

// ========================================
// スクロール時のナビゲーションバーの背景
// ========================================

window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
});

// ========================================
// スクロールアニメーション
// ========================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// 各セクションを監視対象に追加
document.querySelectorAll('.section').forEach(section => {
    section.style.opacity = '0';
    section.style.transform = 'translateY(20px)';
    section.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    observer.observe(section);
});

// ========================================
// 統計カードのカウントアップアニメーション
// ========================================

function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);

    function updateCounter() {
        start += increment;
        if (start < target) {
            element.textContent = Math.floor(start);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    }

    updateCounter();
}

// 統計カードが表示されたときにカウントアップ
const statObserver = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
            const targetNumber = parseInt(entry.target.textContent);
            entry.target.classList.add('counted');
            animateCounter(entry.target, targetNumber);
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-number').forEach(stat => {
    statObserver.observe(stat);
});

// ========================================
// レスポンシブメニューの処理（モバイル用）
// ========================================

function createMobileMenu() {
    const navbar = document.querySelector('.navbar .container');
    const navLinks = document.querySelector('.nav-links');

    // ハンバーガーメニューボタンが存在しない場合のみ作成
    if (!document.querySelector('.menu-toggle')) {
        const menuToggle = document.createElement('button');
        menuToggle.className = 'menu-toggle';
        menuToggle.innerHTML = '☰';
        menuToggle.style.cssText = `
            display: none;
            background: none;
            border: none;
            color: white;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0.5rem;
        `;

        navbar.insertBefore(menuToggle, navLinks);

        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('mobile-active');
        });
    }
}

// 画面サイズに応じてモバイルメニューのスタイルを適用
function handleResize() {
    const navLinks = document.querySelector('.nav-links');
    const menuToggle = document.querySelector('.menu-toggle');

    if (window.innerWidth <= 768) {
        if (menuToggle) {
            menuToggle.style.display = 'block';
        }

        if (!navLinks.classList.contains('mobile-styled')) {
            navLinks.classList.add('mobile-styled');
            navLinks.style.cssText = `
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                background: var(--dark-bg);
                flex-direction: column;
                max-height: 0;
                overflow: hidden;
                transition: max-height 0.3s ease-out;
            `;
        }
    } else {
        if (menuToggle) {
            menuToggle.style.display = 'none';
        }
        navLinks.classList.remove('mobile-active', 'mobile-styled');
        navLinks.style.cssText = '';
    }
}

// モバイルメニューがアクティブな時のスタイル
const style = document.createElement('style');
style.textContent = `
    .nav-links.mobile-active {
        max-height: 300px !important;
        padding: 1rem 0;
    }

    .menu-toggle {
        transition: transform 0.3s;
    }

    .menu-toggle:hover {
        transform: scale(1.1);
    }
`;
document.head.appendChild(style);

// ページ読み込み時とリサイズ時に実行
createMobileMenu();
handleResize();
window.addEventListener('resize', handleResize);

// ========================================
// ページトップへ戻るボタン
// ========================================

function createScrollToTopButton() {
    const button = document.createElement('button');
    button.className = 'scroll-to-top';
    button.innerHTML = '↑';
    button.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: var(--primary-color);
        color: white;
        border: none;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        font-size: 1.5rem;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.3s, transform 0.3s;
        z-index: 1000;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
    `;

    document.body.appendChild(button);

    button.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // スクロール位置に応じてボタンの表示/非表示
    window.addEventListener('scroll', function() {
        if (window.scrollY > 300) {
            button.style.opacity = '1';
            button.style.transform = 'scale(1)';
        } else {
            button.style.opacity = '0';
            button.style.transform = 'scale(0.8)';
        }
    });

    button.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.1)';
        this.style.background = 'var(--secondary-color)';
    });

    button.addEventListener('mouseleave', function() {
        if (window.scrollY > 300) {
            this.style.transform = 'scale(1)';
        }
        this.style.background = 'var(--primary-color)';
    });
}

createScrollToTopButton();

// ========================================
// データの読み込み完了後の初期化
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('札幌市ヒグマ対策Webサイトが読み込まれました');

    // 最初のアクションタブをアクティブに
    const firstTab = document.querySelector('.action-tab');
    const firstPanel = document.querySelector('.action-panel');
    if (firstTab) firstTab.classList.add('active');
    if (firstPanel) firstPanel.classList.add('active');
});

// ========================================
// プリント用スタイルの調整
// ========================================

const printStyle = document.createElement('style');
printStyle.textContent = `
    @media print {
        .navbar,
        .scroll-to-top,
        .menu-toggle {
            display: none !important;
        }

        .section {
            page-break-inside: avoid;
            opacity: 1 !important;
            transform: none !important;
        }

        .hero {
            background: #8B4513 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }

        a {
            text-decoration: underline;
        }
    }
`;
document.head.appendChild(printStyle);

// ========================================
// アクセシビリティ: キーボードナビゲーション
// ========================================

document.querySelectorAll('.action-tab').forEach((tab, index) => {
    tab.setAttribute('tabindex', '0');
    tab.setAttribute('role', 'tab');

    tab.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            tab.click();
        }

        // 矢印キーでタブを切り替え
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const tabs = Array.from(document.querySelectorAll('.action-tab'));
            const currentIndex = tabs.indexOf(tab);
            let nextIndex;

            if (e.key === 'ArrowRight') {
                nextIndex = (currentIndex + 1) % tabs.length;
            } else {
                nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
            }

            tabs[nextIndex].focus();
            tabs[nextIndex].click();
        }
    });
});

// ========================================
// パフォーマンス最適化: 画像の遅延読み込み
// ========================================

if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ========================================
// ローカルストレージを使用した訪問回数の記録
// ========================================

function trackVisits() {
    let visits = localStorage.getItem('sapporo-bear-visits');
    visits = visits ? parseInt(visits) + 1 : 1;
    localStorage.setItem('sapporo-bear-visits', visits);

    if (visits === 1) {
        console.log('初めての訪問です。ありがとうございます!');
    } else {
        console.log(`${visits}回目の訪問です。ご関心をお持ちいただき、ありがとうございます!`);
    }
}

trackVisits();

// ========================================
// エラーハンドリング
// ========================================

window.addEventListener('error', function(e) {
    console.error('エラーが発生しました:', e.message);
});

// ========================================
// ユーティリティ関数
// ========================================

// 要素が表示されているかチェック
function isElementInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// デバウンス関数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// リサイズイベントのデバウンス
const debouncedResize = debounce(handleResize, 250);
window.addEventListener('resize', debouncedResize);
