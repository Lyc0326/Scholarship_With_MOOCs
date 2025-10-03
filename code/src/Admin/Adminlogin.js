import React, { useState } from 'react';
import axios from 'axios';
import './Adminlogin.css';
import Header from './loginheader';

const Adminlogin = ({ setPage }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = async () => {
        try {
            const response = await axios.post('http://localhost:5000/api/admin/login', { username, password });
            console.log('Login response:', response.data);
            if (response.data.success) {
                setPage('adminpage');
            } else {
                setError('Invalid username or password');
            }
        } catch (error) {
            console.error('Login error:', error);
            setError('An error occurred during login');
        }
    };

    return (
        <div className="adminlogin-container">
            <Header />
            <h2 className="adminlogin-title">Admin Login</h2>
            {error && <p className="adminlogin-error-message">{error}</p>}
            <input 
                type="text" 
                placeholder="Username" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                className="adminlogin-input"
            />
            <input 
                type="password" 
                placeholder="Password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                className="adminlogin-input"
            />
            <button onClick={handleLogin} className="adminlogin-button">Login</button>
        </div>
    );
};

export default Adminlogin;
