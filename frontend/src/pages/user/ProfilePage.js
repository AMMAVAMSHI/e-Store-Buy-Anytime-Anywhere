import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { userAPI } from '../../services/api';
import { FiUser, FiMail, FiPhone, FiLock, FiLogOut } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ name: user?.name || '', phone: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userAPI.updateProfile(form);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSaving(true);
    try {
      await userAPI.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">My Profile</h1>

      {/* Tabs */}
      <div className="flex space-x-2 mb-6 border-b dark:border-gray-700">
        {['profile', 'security'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${
              tab === t
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="card p-6">
          {/* Avatar */}
          <div className="flex items-center space-x-4 mb-8">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-700 text-3xl font-bold">
                {user?.name?.[0]?.toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name}</h2>
              <p className="text-gray-500">{user?.email}</p>
              {user?.roles?.includes('ROLE_ADMIN') && (
                <span className="badge bg-primary-100 text-primary-700 mt-1">Admin</span>
              )}
            </div>
          </div>

          <form onSubmit={handleProfileUpdate} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
              <div className="relative">
                <input value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="input pl-10" placeholder="Your name"/>
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <div className="relative">
                <input value={user?.email} disabled
                  className="input pl-10 bg-gray-50 dark:bg-gray-700 cursor-not-allowed opacity-60"/>
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
              <div className="relative">
                <input value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  className="input pl-10" placeholder="Your phone number"/>
                <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-primary px-8 py-2">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {tab === 'security' && (
        <div className="card p-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-6">Change Password</h2>
          <form onSubmit={handlePasswordChange} className="space-y-5">
            {[
              ['currentPassword', 'Current Password'],
              ['newPassword', 'New Password'],
              ['confirmPassword', 'Confirm New Password']
            ].map(([key, label]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
                <div className="relative">
                  <input type="password" value={pwForm[key]}
                    onChange={e => setPwForm(f => ({ ...f, [key]: e.target.value }))}
                    className="input pl-10" required/>
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                </div>
              </div>
            ))}
            <button type="submit" disabled={saving} className="btn-primary px-8 py-2">
              {saving ? 'Updating...' : 'Update Password'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t dark:border-gray-700">
            <h3 className="font-semibold text-red-600 mb-3">Danger Zone</h3>
            <button onClick={() => dispatch(logout())}
              className="flex items-center space-x-2 px-4 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-sm">
              <FiLogOut/><span>Logout from account</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
