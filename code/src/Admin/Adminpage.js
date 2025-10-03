import React, { useState } from 'react';
import './Adminpage.css';
import AdminScholarship from './Adminscholar';
import AdminCourse from './Admincourse';
import Addscholarship from './Addscholarship';
import Deletescholarship from './Deletescholar';
import Editscholarship from './Editscholar';

const AdminPage = ({ setPage }) => {
  const [subPage, setSubPage] = useState('admin');

  const renderSubPage = () => {
    switch (subPage) {
      case 'adminscholarship':
        return <AdminScholarship setSubPage={setSubPage} />;
      case 'admincourse':
        return <AdminCourse setSubPage={setSubPage} />;
      case 'addscholarship': 
        return <Addscholarship setPage={setSubPage} />;
      case 'deletescholarship':
        return <Deletescholarship setPage={setSubPage} />;
      case 'editscholarship':
        return <Editscholarship setPage={setSubPage}/>
      default:
        return (
          <div className="admin-page-container">
            <div className="admin-page-header">
              <h1>我是管理者</h1>
            </div>
            <div className="admin-page-button-container home-container">
              <button onClick={() => setSubPage('adminscholarship')}>管理獎學金</button>
              <button onClick={() => setSubPage('admincourse')}>管理開放式課程</button>
            </div>
            <button className="logout-button" onClick={() => setPage('home')}>Logout</button>
          </div>
        );
    }
  };

  return (
    <div>
      {renderSubPage()}
    </div>
  );
};

export default AdminPage;
