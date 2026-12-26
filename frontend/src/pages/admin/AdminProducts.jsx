import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { Modal } from '../../components/common/Modal';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PrimaryButton, SecondaryButton } from '../../components/common/Buttons';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import { formatCurrency, handleImageError } from '../../utils/formatters';

const EMPTY_FORM = {
  name: '',
  brand: 'ShopEase Studio',
  category: '',
  price: '',
  originalPrice: '',
  stock: '15',
  shortDescription: '',
  description: '',
  imagesText: '',
  tagsText: '',
  featured: false,
  isNewArrival: true,
  isActive: true,
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/products', {
        params: { search, status: statusFilter, limit: 60 },
      });
      setProducts(data.products || []);
      setCategories(data.categories || []);
    } catch (err) {
      toast.error(err.message || 'Could not load products.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(loadProducts, 200);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?._id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (prod) => {
    setEditing(prod);
    setForm({
      name: prod.name || '',
      brand: prod.brand || 'ShopEase Studio',
      category: prod.category?._id || prod.category || '',
      price: String(prod.price ?? ''),
      originalPrice: prod.originalPrice ? String(prod.originalPrice) : '',
      stock: String(prod.stock ?? 0),
      shortDescription: prod.shortDescription || '',
      description: prod.description || '',
      imagesText: (prod.images || []).join('\n'),
      tagsText: (prod.tags || []).join(', '),
      featured: Boolean(prod.featured),
      isNewArrival: Boolean(prod.isNewArrival),
      isActive: Boolean(prod.isActive),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const images = form.imagesText
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (images.length === 0) {
      toast.error('Please provide at least one image URL.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim() || 'ShopEase Studio',
      category: form.category,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
      stock: Number(form.stock),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      images,
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      featured: form.featured,
      isNewArrival: form.isNewArrival,
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (editing) {
        const { data } = await api.put(`/products/${editing._id}`, payload);
        toast.success(data.message);
      } else {
        const { data } = await api.post('/products', payload);
        toast.success(data.message);
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      toast.error(err.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { data } = await api.delete(`/products/${deleteTarget._id}`);
      toast.success(data.message);
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      toast.error(err.message || 'Could not delete product.');
    } finally {
      setDeleting(false);
    }
  };

  const adjustStock = async (prod, delta) => {
    const nextStock = Math.max(0, Number(prod.stock) + delta);
    try {
      await api.put(`/products/${prod._id}`, { stock: nextStock });
      setProducts((prev) =>
        prev.map((p) => (p._id === prod._id ? { ...p, stock: nextStock } : p))
      );
      toast.success(`Stock updated to ${nextStock}`);
    } catch (err) {
      toast.error(err.message || 'Could not update stock.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-bold text-ink-primary">Products</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Add, edit, adjust stock levels, and control storefront visibility.
          </p>
        </div>
        <PrimaryButton onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Product
        </PrimaryButton>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or brand..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select-field"
          aria-label="Filter product status"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="low">Low Stock (≤ 10)</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-subtle text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-sm text-ink-secondary">
                      No products matched your filters.
                    </td>
                  </tr>
                ) : (
                  products.map((prod) => (
                    <tr key={prod._id} className="hover:bg-surface-subtle/45">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={prod.images?.[0]}
                            alt={prod.name}
                            onError={handleImageError}
                            className="h-11 w-11 shrink-0 rounded-lg border border-line bg-surface-muted object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink-primary">{prod.name}</p>
                            <p className="text-xs text-ink-secondary">{prod.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-ink-secondary whitespace-nowrap">
                        {prod.category?.name || '—'}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-ink-primary tabular-nums whitespace-nowrap">
                        {formatCurrency(prod.price)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustStock(prod, -1)}
                            aria-label="Decrease stock"
                            className="h-7 w-7 rounded border border-line text-xs font-bold hover:bg-surface-muted"
                          >
                            -
                          </button>
                          <span className="min-w-[28px] text-center font-semibold tabular-nums">
                            {prod.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustStock(prod, 1)}
                            aria-label="Increase stock"
                            className="h-7 w-7 rounded border border-line text-xs font-bold hover:bg-surface-muted"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={prod.isActive ? 'Active' : 'Inactive'} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(prod)}
                            aria-label={`Edit ${prod.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-primary hover:bg-surface-muted"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(prod)}
                            aria-label={`Delete ${prod.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-status-error hover:bg-status-error-soft"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add New Product'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Product Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">Category *</label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="select-field w-full"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">Brand</label>
              <input
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Sale Price ($) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Original Price ($) (optional)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Stock Quantity *
              </label>
              <input
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Tags (comma-separated)
              </label>
              <input
                value={form.tagsText}
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                placeholder="audio, wireless, travel"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Short Summary
            </label>
            <input
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Full Description *
            </label>
            <textarea
              rows={3}
              required
              minLength={10}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="textarea-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Image URL(s) (one per line) *
            </label>
            <textarea
              rows={2}
              required
              value={form.imagesText}
              onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
              placeholder="https://... or /images/..."
              className="textarea-field font-mono text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-1 text-sm">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4 accent-brand"
              />
              Featured on Home
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.isNewArrival}
                onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                className="h-4 w-4 accent-brand"
              />
              New Arrival
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="h-4 w-4 accent-brand"
              />
              Active / Visible
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <SecondaryButton onClick={() => setModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" loading={saving}>
              {editing ? 'Save Changes' : 'Create Product'}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete product?"
        message={
          deleteTarget
            ? `Permanently remove "${deleteTarget.name}" from the catalog? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete Product"
      />
    </div>
  );
}
