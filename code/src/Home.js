import React from 'react';
import './Home.css';
import Header from './Header';

const Home = ({ setPage }) => {
    return (
        <div className="home-container">
            <Header setPage={setPage} />
            {/* <button onClick={() => setPage('scholarship-search')}>獎學金查詢</button>
            <button onClick={() => setPage('course-search')}>開放式課程查詢</button> */}
            <div className="home-content">
                <div className="home-section" onClick={() => setPage('scholarship-search')}>
                    <img src="img/fee.png" alt="獎學金查詢" className="home-image" />
                </div>
                <div className="home-section" onClick={() => setPage('course-search')}>
                    <img src="img/ebook.png" alt="開放式課程查詢" className="home-image" />
                </div>
            </div>
            
        </div>
    );
};

export default Home;