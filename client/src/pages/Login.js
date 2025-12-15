import React, { useState } from 'react';
import { handlePost } from '../api/apiClient';
import { useNavigate } from 'react-router-dom';

export default function Login({ setUser }) {
    const [isRegister, setIsReg] = useState(false);
    const [form, setForm] = useState({ username: '', password: '', email: '' });
    const nav = useNavigate();

    const submit = async (e) => {
        e.preventDefault();
        try {
            const endpoint = isRegister ? '/users/register' : '/users/login';
            const data = await handlePost(endpoint, form);
            
            if (isRegister) {
                alert('Registered! Please login.');
                setIsReg(false);
            } else {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                setUser(data.user);
                nav('/');
            }
        } catch (e) { alert(e.message); }
    };

    return (
        <div style={{maxWidth: 400, margin: '50px auto'}}>
            <h2>{isRegister ? 'Register' : 'Login'}</h2>
            <form onSubmit={submit}>
                <input placeholder="Username" onChange={e => setForm({...form, username: e.target.value})} />
                {isRegister && <input placeholder="Email" onChange={e => setForm({...form, email: e.target.value})} />}
                <input type="password" placeholder="Password" onChange={e => setForm({...form, password: e.target.value})} />
                <button>{isRegister ? 'Sign Up' : 'Log In'}</button>
            </form>
            <p onClick={() => setIsReg(!isRegister)} style={{cursor: 'pointer', textAlign: 'center', marginTop: 10}}>
                {isRegister ? 'Switch to Login' : 'Switch to Register'}
            </p>
        </div>
    );
}