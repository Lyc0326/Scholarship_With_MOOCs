import React from 'react';
import './Headerr.css';

const Header = ({ setPage }) => {
    return (
        <header className="header-container">
            <div className="header-content">
                <div className="logo-section">
                    <a href="http://localhost:5000/" className="logo-link">
                        <img src="img/scholarship.png" alt="logo" className="logo-img" />
                        <span className="logo-text">
                            <span className="logo-text-green">獎學金</span>
                            <span className="logo-text-black">管理者頁面</span>
                        </span>
                    </a>
                </div>
            </div>
        </header>
    );
};

export default Header;
