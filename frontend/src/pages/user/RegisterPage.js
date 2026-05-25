import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../store/slices/authSlice';
import { FiUser, FiMail, FiLock, FiPhone } from 'react-icons/fi';

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(register(form));
    if (register.fulfilled.match(result)) navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50 dark:bg-gray-900">
      <div className="card p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Create account</h1>
        <p className="text-gray-500 mb-8">Join us today</p>
        <form onSubmit={handleSubmit} className="space-y-5">
          {[
            { key: 'name', label: 'Full Name', type: 'text', icon: FiUser, placeholder: 'John Doe' },
            { key: 'email', label: 'Email', type: 'email', icon: FiMail, placeholder: 'you@example.com' },
            { key: 'password', label: 'Password', type: 'password', icon: FiLock, placeholder: '••••••••' },
            { key: 'phone', label: 'Phone (optional)', type: 'tel', icon: FiPhone, placeholder: '+91 98765 43210' }
          ].map(({ key, label, type, icon: Icon, placeholder }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
              <div className="relative">
                <input type={type} value={form[key]} onChange={e => setForm({...form, [key]: e.target.value})}
                  className="input pl-10" placeholder={placeholder} required={key !== 'phone'} />
                <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              </div>
            </div>
          ))}
          <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 text-base">
            {isLoading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
          Already have an account? <Link to="/login" className="text-primary-600 font-medium hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
