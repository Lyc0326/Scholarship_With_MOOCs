import React from "react";
import './Adminscholar.css';
import Header from './sheader';

const Adminscholarship = ({ setSubPage }) => {
    return (
        <div className="adminscholar-body">
            <Header />
            <div className="adminscholar-container">
                <h1 className="adminscholar-title">請選擇項目</h1>
                <div className="adminscholar-buttons">
                    <button className="adminscholar-button" onClick={() => setSubPage('addscholarship')}>新增</button>
                    <button className="adminscholar-button" onClick={() => setSubPage('deletescholarship')}>刪除</button>
                    <button className="adminscholar-button" onClick={() => setSubPage('editscholarship')}>修改</button>
                </div>
            </div>
        </div>
    )
}

export default Adminscholarship;
