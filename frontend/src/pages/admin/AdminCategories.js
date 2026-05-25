import React, { useEffect, useState } from 'react';
import { categoryAPI } from '../../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiTag } from 'react-icons/fi';
import toast from 'react-hot-toast';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', parentId: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    categoryAPI.getAll()
      .then(r => setCategories(r.data?.data || []))
      .catch(err => {
        console.error('Failed to load categories:', err);
        toast.error('Failed to load categories');
        setCategories([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditCat(null);
    setForm({ name: '', description: '', parentId: '' });
    setShowModal(true);
  };

  const openEdit = (c) => {
    setEditCat(c);
    setForm({ name: c.name, description: c.description || '', parentId: c.parentId || '' });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        ...(form.parentId ? { parentId: parseInt(form.parentId) } : {})
      };
      if (editCat) {
        await categoryAPI.update(editCat.id, payload);
        toast.success('Category updated!');
      } else {
        await categoryAPI.create(payload);
        toast.success('Category created!');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await categoryAPI.delete(id);
      toast.success('Category deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  // Group: top-level + subcategories
  const topLevel = categories.filter(c => !c.parentId);
  const getSubcats = (parentId) => categories.filter(c => c.parentId === parentId);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Categories</h1>
          <p className="text-sm text-gray-500 mt-1">{categories.length} total categories</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <FiPlus /><span>Add Category</span>
        </button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded mb-2 w-1/2" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="card p-16 text-center">
          <FiTag size={40} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg mb-2">No categories yet</p>
          <p className="text-gray-400 text-sm mb-4">Create categories so you can organize products</p>
          <button onClick={openCreate} className="btn-primary">Add First Category</button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top-level categories */}
          <div>
            <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
              Top-Level Categories ({topLevel.length})
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {topLevel.map(cat => {
                const subs = getSubcats(cat.id);
                return (
                  <div key={cat.id} className="card p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                          <span className="text-primary-600 font-bold text-lg">{cat.name[0]?.toUpperCase()}</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">{cat.name}</h3>
                          <p className="text-xs text-gray-400">ID: {cat.id}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 ml-2">
                        <button onClick={() => openEdit(cat)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg" title="Edit">
                          <FiEdit2 size={14} />
                        </button>
                        <button onClick={() => handleDelete(cat.id, cat.name)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg" title="Delete">
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                    {cat.description && (
                      <p className="text-sm text-gray-500 mt-2 line-clamp-2">{cat.description}</p>
                    )}
                    {subs.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {subs.map(sub => (
                          <span key={sub.id} className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded">
                            {sub.name}
                            <button onClick={() => handleDelete(sub.id, sub.name)} className="text-red-400 hover:text-red-600 ml-1">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subcategories (if any) */}
          {categories.filter(c => c.parentId).length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                Sub-Categories ({categories.filter(c => c.parentId).length})
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {categories.filter(c => c.parentId).map(cat => {
                  const parent = categories.find(p => p.id === cat.parentId);
                  return (
                    <div key={cat.id} className="card p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white text-sm">{cat.name}</p>
                        <p className="text-xs text-gray-400">Under: {parent?.name || 'Unknown'}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(cat)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                          <FiEdit2 size={13} />
                        </button>
                        <button onClick={() => handleDelete(cat.id, cat.name)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {editCat ? 'Edit Category' : 'Add Category'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
                <FiX />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category Name *</label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="input w-full"
                  required
                  placeholder="e.g. Electronics"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="input w-full h-20 resize-none"
                  placeholder="Short description..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Parent Category <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <select
                  value={form.parentId}
                  onChange={e => setForm(f => ({ ...f, parentId: e.target.value }))}
                  className="input w-full"
                >
                  <option value="">— None (Top-level) —</option>
                  {categories.filter(c => c.id !== editCat?.id && !c.parentId).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary px-5">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary px-5">
                  {saving ? 'Saving...' : editCat ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
