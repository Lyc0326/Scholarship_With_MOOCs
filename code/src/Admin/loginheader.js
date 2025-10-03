import React from 'react';
import './loginheader.css';

const Header = ({ setPage }) => {
    return (
        <header className="header-container">
            <div className="header-content">
                <div className="logo-section">
                    <a href="http://localhost:5000/" className="logo-link">
                        <img src="img/scholarship.png" alt="logo" className="logo-img" />
                        <span className="logo-text">
                            <p>管理者登錄  Admin Login</p>
                        </span>
                    </a>
                </div>
            </div>
        </header>
    );
};

export default Header;
