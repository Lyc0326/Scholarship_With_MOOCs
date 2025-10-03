import React, { useState } from 'react';
import Home from './Home';
import Schapp from './scholarship/Schapp';
import CourseSearch from './opencourse/CourseSearch';
import Adminlogin from './Admin/Adminlogin';
import AdminPage from './Admin/Adminpage';
import AdminCourse from './Admin/Admincourse';
import Addscholarship from './Admin/Addscholarship';
import Deletescholarship from './Admin/Deletescholar';
import Editscholarship from './Admin/Editscholar';
import AdminScholarship from './Admin/Adminscholar';

const App = () => {
    const [page, setPage] = useState('home');

    const renderPage = () => {
        switch (page) {
            case 'home':
                return <Home setPage={setPage} />;
            case 'scholarship-search':
                return <Schapp setPage={setPage} />;
            case 'course-search':
                return <CourseSearch setPage={setPage} />;
            case 'adminlogin':
                return <Adminlogin setPage={setPage} />;
            case 'adminpage':
                return <AdminPage setPage={setPage} />;
            case 'admincourse':
                return <AdminCourse setPage={setPage} />;
            case 'addscholarship': 
                return <Addscholarship setPage={setPage} />;
            case 'deletescholarship':
                return <Deletescholarship setPage={setPage} />;
            case 'editscholarshiop': // 開放式管理者編輯
                return <Editscholarship setPage={setPage} />;
            case 'adminscholarship':
                return <AdminScholarship setPage={setPage} />;
            default:
                return <Home setPage={setPage} />;
        }
    };

    return (
        <div>
            {renderPage()}
        </div>
    );
};

export default App;
