import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import { FiUserX, FiUserCheck, FiTrash2, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    adminAPI.getUsers({ page: 0, size: 50 })
      .then(r => setUsers(r.data.data?.content || []))
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleToggle = async (id) => {
    try {
      const r = await adminAPI.toggleUser(id);
      setUsers(prev => prev.map(u => u.id === id ? r.data.data : u));
      toast.success('User status updated');
    } catch { toast.error('Action failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    try {
      await adminAPI.deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success('User deleted');
    } catch { toast.error('Delete failed'); }
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Users</h1>
      <div className="card p-4 mb-4">
        <div className="relative max-w-sm">
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email..." className="input pl-10"/>
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
        </div>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                {['User','Email','Phone','Roles','Status','Joined','Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-700">
              {loading ? [...Array(8)].map((_,i) => (
                <tr key={i} className="animate-pulse">
                  {[...Array(7)].map((_,j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"/></td>)}
                </tr>
              )) : filtered.map(user => (
                <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center shrink-0">
                        <span className="text-primary-700 font-semibold text-sm">{user.name?.[0]?.toUpperCase()}</span>
                      </div>
                      <p className="font-medium text-gray-900 dark:text-white whitespace-nowrap">{user.name}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{user.email}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{user.phone || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {user.roles?.map(r => (
                        <span key={r.name} className={`badge text-xs ${r.name === 'ROLE_ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                          {r.name.replace('ROLE_','')}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${user.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {user.active ? 'Active' : 'Blocked'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <button onClick={() => handleToggle(user.id)}
                        className={`p-1.5 rounded-lg ${user.active ? 'text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20' : 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'}`}
                        title={user.active ? 'Block user' : 'Unblock user'}>
                        {user.active ? <FiUserX size={15}/> : <FiUserCheck size={15}/>}
                      </button>
                      <button onClick={() => handleDelete(user.id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                        title="Delete user">
                        <FiTrash2 size={15}/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-400">No users found.</div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
