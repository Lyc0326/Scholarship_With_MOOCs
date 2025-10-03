import React from 'react';
import './Header.css';

const Header = () => {
    return (
        <header className="header-container">
            <div className="header-content">
                <div className="logo-section">
                    <a href="http://localhost:5000/" className="logo-link">
                        <img src="img/ebook.png" alt="logo" className="logo-img" />
                        <span className="logo-text">
                            <span className="logo-text-green">開放式課程</span>
                            <span className="logo-text-black">資訊網</span>
                        </span>
                    </a>
                </div>
                <div className="search-section">
                    <a href="http://localhost:5000/" className="search-link" title="搜尋課程">
                        <i className="fa fa-search search-icon"></i>
                        <div className="search-text">
                            <span className="search-title">搜尋課程</span>
                            <p className="search-count">最新資訊</p>
                        </div>
                    </a>
                </div>
            </div>
        </header>
    );
};

export default Header;
