import React, { useEffect, useState, useCallback } from 'react';
import { productAPI, categoryAPI } from '../../services/api';
import {
  FiPlus, FiEdit2, FiTrash2, FiSearch, FiX,
  FiRefreshCw, FiCamera, FiUpload, FiImage
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  name: '', description: '', price: '', discountPercent: '0',
  brand: '', sku: '', stockQuantity: '', categoryId: '', featured: false, active: true
};

const AdminProducts = () => {
  const [products, setProducts]       = useState([]);
  const [categories, setCategories]   = useState([]);
  const [pagination, setPagination]   = useState({ page: 0, totalPages: 0 });
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [showModal, setShowModal]     = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm]               = useState(EMPTY_FORM);
  const [saving, setSaving]           = useState(false);
  const [filterCategory, setFilterCategory] = useState('');

  // Image upload state
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageProduct, setImageProduct]     = useState(null);
  const [selectedFiles, setSelectedFiles]   = useState([]);
  const [previews, setPreviews]             = useState([]);
  const [uploading, setUploading]           = useState(false);
  const [existingImages, setExistingImages] = useState([]);

  /* ─── Load products ─────────────────────────────────── */
  const loadProducts = useCallback((page = 0) => {
    setLoading(true);
    const req = search
      ? productAPI.search(search, { page, size: 15 })
      : filterCategory
        ? productAPI.getByCategory(filterCategory, { page, size: 15 })
        : productAPI.getAll({ page, size: 15 });

    req
      .then(r => {
        const d = r.data?.data;
        if (d) {
          setProducts(d.content || []);
          setPagination({ page: d.number || 0, totalPages: d.totalPages || 0 });
        }
      })
      .catch(() => { toast.error('Failed to load products'); setProducts([]); })
      .finally(() => setLoading(false));
  }, [search, filterCategory]);

  useEffect(() => { loadProducts(); }, [loadProducts]);
  useEffect(() => {
    categoryAPI.getAll()
      .then(r => setCategories(r.data?.data || []))
      .catch(() => setCategories([]));
  }, []);

  /* ─── Create / Edit modal ───────────────────────────── */
  const openCreate = () => { setEditProduct(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit = (p) => {
    setEditProduct(p);
    setForm({
      name: p.name || '', description: p.description || '',
      price: p.price || '', discountPercent: p.discountPercent || '0',
      brand: p.brand || '', sku: p.sku || '',
      stockQuantity: p.stockQuantity || '',
      categoryId: p.category?.id || '',
      featured: p.featured || false, active: p.active !== false
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        discountPercent: parseFloat(form.discountPercent || 0),
        stockQuantity: parseInt(form.stockQuantity || 0),
        categoryId: form.categoryId ? parseInt(form.categoryId) : null,
      };
      let saved;
      if (editProduct) {
        const r = await productAPI.update(editProduct.id, payload);
        saved = r.data?.data;
        toast.success('Product updated!');
      } else {
        const r = await productAPI.create(payload);
        saved = r.data?.data;
        toast.success('Product created! You can now upload images.');
      }
      setShowModal(false);
      loadProducts();
      // After creating a new product, open image upload automatically
      if (!editProduct && saved?.id) {
        openImageUpload(saved);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await productAPI.delete(id);
      toast.success('Product deleted');
      loadProducts();
    } catch { toast.error('Delete failed'); }
  };

  /* ─── Image upload modal ────────────────────────────── */
  const openImageUpload = (p) => {
    setImageProduct(p);
    setExistingImages(p.images || []);
    setSelectedFiles([]);
    setPreviews([]);
    setShowImageModal(true);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setSelectedFiles(prev => [...prev, ...files]);
    const newPreviews = files.map(f => URL.createObjectURL(f));
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  const removePreview = (index) => {
    setPreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!selectedFiles.length) { toast.error('Select at least one image'); return; }
    setUploading(true);
    try {
      const formData = new FormData();
      selectedFiles.forEach(f => formData.append('files', f));
      const r = await productAPI.uploadImages(imageProduct.id, formData);
      const updated = r.data?.data;
      setExistingImages(updated?.images || []);
      setSelectedFiles([]);
      setPreviews(prev => { prev.forEach(URL.revokeObjectURL); return []; });
      toast.success(`${selectedFiles.length} image(s) uploaded!`);
      loadProducts(); // refresh table so image thumbnails update
    } catch (err) {
      const msg = err.response?.data?.message || 'Upload failed';
      toast.error(msg);
    } finally { setUploading(false); }
  };

  const closeImageModal = () => {
    previews.forEach(URL.revokeObjectURL);
    setSelectedFiles([]);
    setPreviews([]);
    setShowImageModal(false);
    setImageProduct(null);
  };

  /* ─── Render ─────────────────────────────────────────── */
  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Products</h1>
        <div className="flex gap-2">
          <button onClick={() => loadProducts()} className="btn-secondary flex items-center gap-2">
            <FiRefreshCw size={14} /><span className="hidden sm:inline">Refresh</span>
          </button>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <FiPlus /><span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="card p-4 mb-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search products..." className="input pl-10 w-full" />
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="input min-w-[180px]">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                {['Image', 'Name', 'Price', 'Disc%', 'Stock', 'Category', 'Featured', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-700">
              {loading
                ? [...Array(8)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(9)].map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                      </td>
                    ))}
                  </tr>
                ))
                : products.length === 0
                  ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-16 text-center text-gray-500">
                        No products found.{' '}
                        <button onClick={openCreate} className="text-primary-600 underline">Add your first product</button>
                      </td>
                    </tr>
                  )
                  : products.map(p => {
                    const img = p.images?.find(i => i.primary)?.imageUrl || p.images?.[0]?.imageUrl;
                    return (
                      <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="relative group w-10 h-10">
                            <img
                              src={img || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=6366f1&color=fff&size=40`}
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-cover bg-gray-100 cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={() => openImageUpload(p)}
                              title="Click to upload images"
                              onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=6366f1&color=fff&size=40`; }}
                            />
                            <div
                              onClick={() => openImageUpload(p)}
                              className="absolute inset-0 bg-black/40 rounded-lg opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
                              title="Upload images"
                            >
                              <FiCamera size={14} className="text-white" />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900 dark:text-white max-w-[160px] truncate">{p.name}</p>
                          <p className="text-xs text-gray-400">{p.brand || '—'}</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900 dark:text-white">₹{Number(p.price || 0).toFixed(0)}</td>
                        <td className="px-4 py-3">
                          {p.discountPercent > 0
                            ? <span className="text-green-600 text-xs font-semibold">{p.discountPercent}%</span>
                            : <span className="text-gray-400 text-xs">—</span>}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${p.stockQuantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {p.stockQuantity > 0 ? p.stockQuantity : 'Out'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400 text-xs">{p.category?.name || '—'}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${p.featured ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'}`}>
                            {p.featured ? 'Yes' : 'No'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${p.active ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                            {p.active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button onClick={() => openImageUpload(p)}
                              className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg" title="Upload Images">
                              <FiImage size={15} />
                            </button>
                            <button onClick={() => openEdit(p)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg" title="Edit">
                              <FiEdit2 size={15} />
                            </button>
                            <button onClick={() => handleDelete(p.id, p.name)}
                              className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg" title="Delete">
                              <FiTrash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
        {pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t dark:border-gray-700 flex-wrap">
            {[...Array(pagination.totalPages)].map((_, i) => (
              <button key={i} onClick={() => loadProducts(i)}
                className={`w-8 h-8 rounded-lg text-sm font-medium ${pagination.page === i ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200'}`}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Create/Edit Product Modal ─────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl my-8">
            <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {editProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
                <FiX />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name *</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="input w-full" required placeholder="e.g. iPhone 15 Pro" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    className="input w-full h-24 resize-none" placeholder="Product description..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price (₹) *</label>
                  <input type="number" min="0" step="0.01" value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                    className="input w-full" required placeholder="999" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Discount %</label>
                  <input type="number" min="0" max="100" value={form.discountPercent}
                    onChange={e => setForm(f => ({ ...f, discountPercent: e.target.value }))}
                    className="input w-full" placeholder="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand</label>
                  <input value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))}
                    className="input w-full" placeholder="e.g. Apple" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SKU</label>
                  <input value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))}
                    className="input w-full" placeholder="e.g. APPLE-IP15-PRO" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock Quantity *</label>
                  <input type="number" min="0" value={form.stockQuantity}
                    onChange={e => setForm(f => ({ ...f, stockQuantity: e.target.value }))}
                    className="input w-full" required placeholder="100" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                  <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} className="input w-full">
                    <option value="">— Select Category —</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  {categories.length === 0 && (
                    <p className="text-xs text-amber-600 mt-1">No categories yet. <a href="/admin/categories" className="underline">Add categories first.</a></p>
                  )}
                </div>
                <div className="col-span-2 flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))}
                      className="w-4 h-4 text-primary-600 rounded" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Mark as Featured</span>
                  </label>
                  {editProduct && (
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))}
                        className="w-4 h-4 text-primary-600 rounded" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                    </label>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t dark:border-gray-700">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary px-6">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary px-6">
                  {saving ? 'Saving...' : editProduct ? 'Update Product' : 'Create & Add Images →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Image Upload Modal ────────────────────────────────── */}
      {showImageModal && imageProduct && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl my-8">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Product Images</h2>
                <p className="text-sm text-gray-500 mt-0.5">{imageProduct.name}</p>
              </div>
              <button onClick={closeImageModal} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
                <FiX />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Existing images */}
              {existingImages.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    Current Images ({existingImages.length})
                  </p>
                  <div className="grid grid-cols-4 gap-3">
                    {existingImages.map((img, i) => (
                      <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 border-2 border-transparent">
                        <img src={img.imageUrl} alt={`Product ${i + 1}`}
                          className="w-full h-full object-cover"
                          onError={e => { e.target.src = 'https://via.placeholder.com/150?text=Error'; }} />
                        {img.primary && (
                          <span className="absolute top-1 left-1 bg-primary-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                            Primary
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload area */}
              <div>
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Add New Images
                </p>

                {/* Drop zone / file pickers */}
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center">
                  <FiUpload className="mx-auto text-gray-400 mb-3" size={32} />
                  <p className="text-sm text-gray-500 mb-4">
                    Pick from gallery, take a photo, or drag & drop
                  </p>
                  <div className="flex flex-wrap justify-center gap-3">
                    {/* Gallery / file picker */}
                    <label className="btn-secondary cursor-pointer flex items-center gap-2 px-4 py-2 text-sm">
                      <FiImage size={15} />
                      <span>Choose from Gallery</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>

                    {/* Camera capture */}
                    <label className="btn-secondary cursor-pointer flex items-center gap-2 px-4 py-2 text-sm">
                      <FiCamera size={15} />
                      <span>Take Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                </div>

                {/* Selected previews */}
                {previews.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Selected ({previews.length}) — ready to upload
                    </p>
                    <div className="grid grid-cols-4 gap-3">
                      {previews.map((src, i) => (
                        <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 group">
                          <img src={src} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removePreview(i)}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
                            title="Remove"
                          >
                            <FiX size={10} />
                          </button>
                          <span className="absolute bottom-1 left-1 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded">
                            {selectedFiles[i]?.name?.split('.')[0]?.slice(0, 10)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cloudinary note */}
                <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    <strong>Note:</strong> Image upload requires Cloudinary to be configured in{' '}
                    <code className="bg-amber-100 dark:bg-amber-900/40 px-1 rounded">application.properties</code>.
                    Set <code>cloudinary.cloud-name</code>, <code>cloudinary.api-key</code>, and{' '}
                    <code>cloudinary.api-secret</code> with your free{' '}
                    <a href="https://cloudinary.com" target="_blank" rel="noreferrer" className="underline">
                      Cloudinary account
                    </a>{' '}
                    credentials.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 px-6 pb-6">
              <button onClick={closeImageModal} className="btn-secondary px-6">
                Close
              </button>
              {previews.length > 0 && (
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="btn-primary px-6 flex items-center gap-2"
                >
                  <FiUpload size={15} />
                  {uploading ? 'Uploading...' : `Upload ${previews.length} Image${previews.length > 1 ? 's' : ''}`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
