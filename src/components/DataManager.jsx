
import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  X,
  RefreshCw,
  Upload,
  Image as ImageIcon
} from 'lucide-react';

import { adminSupabase } from '../supabaseClient';

const STORAGE_BUCKET = 'room-images';

function getStoragePath(imageUrl) {
  if (!imageUrl) return null;

  try {
    const url = new URL(imageUrl);
    const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
    const index = url.pathname.indexOf(marker);

    if (index === -1) return null;

    return decodeURIComponent(
      url.pathname.substring(index + marker.length)
    );
  } catch {
    return null;
  }
}

async function deleteStoredImage(imageUrl) {
  const path = getStoragePath(imageUrl);

  if (!path) return;

  const { error } = await adminSupabase.storage
    .from(STORAGE_BUCKET)
    .remove([path]);

  if (error) {
    console.error('Image cleanup failed:', error);
  }
}

export default function DataManager({
  title,
  subtitle,
  table,
  columns = [],
  fields = [],
  defaults = {},
  searchKey,
  allowCreate = true,
  allowEdit = true,
  allowDelete = true,
  orderBy = 'created_at',
  onSave = null,
}) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ ...defaults });
  const [editing, setEditing] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState({});

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      let query = adminSupabase.from(table).select('*');

      if (orderBy) {
        query = query.order(orderBy, {
          ascending: false
        });
      }

      const { data, error } = await query;

      if (error) throw error;

      setRows(data || []);
    } catch (err) {
      console.error(`Error loading ${table}:`, err);
      setError(err.message || 'Unable to load records.');
    } finally {
      setLoading(false);
    }
  }, [table, orderBy]);

useEffect(() => {
  const timer = setTimeout(() => {
    load();
  }, 0);

  return () => clearTimeout(timer);
}, [load]);

  function startNew() {
    setEditing(null);
    setForm({ ...defaults });
    setSelectedFiles({});
    setError('');
    setShowForm(true);
  }

  function startEdit(row) {
    setEditing(row.id);

    const next = {};

    fields.forEach(field => {
      next[field.name] = row[field.name] ?? '';
    });

    setForm(next);
    setSelectedFiles({});
    setError('');
    setShowForm(true);
  }

  function closeForm() {
    if (busy) return;

    setShowForm(false);
    setEditing(null);
    setForm({ ...defaults });
    setSelectedFiles({});
    setError('');
  }

  function handleFileChange(fieldName, file) {
    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG or WebP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.');
      return;
    }

    setError('');

    setSelectedFiles(previous => ({
      ...previous,
      [fieldName]: file
    }));
  }

  async function uploadImage(file) {
    const extension = file.name.split('.').pop().toLowerCase();

    const safeExtension = [
      'jpg',
      'jpeg',
      'png',
      'webp'
    ].includes(extension)
      ? extension
      : 'jpg';

    const filePath =
      `rooms/${Date.now()}-${crypto.randomUUID()}.${safeExtension}`;

    const { error } = await adminSupabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false
      });

    if (error) throw error;

    const { data } = adminSupabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function save(e) {
    e.preventDefault();

    if (busy) return;

    setBusy(true);
    setError('');

    let uploadedImageUrl = null;

    try {
      const payload = {};

      fields.forEach(field => {
        if (field.type === 'image') {
          payload[field.name] = form[field.name] || null;
          return;
        }

        const value = form[field.name];

        if (field.type === 'number') {
          payload[field.name] =
            value === '' || value == null
              ? null
              : Number(value);
        } else if (field.type === 'boolean') {
          payload[field.name] =
            value === true || value === 'true';
        } else {
          payload[field.name] =
            value === '' ? null : value;
        }
      });

      for (const field of fields) {
        const file = selectedFiles[field.name];

        if (field.type === 'image' && file) {
          uploadedImageUrl = await uploadImage(file);
          payload[field.name] = uploadedImageUrl;
        }
      }

      let oldImageUrl = null;

      if (editing !== null) {
        if (!allowEdit) {
          throw new Error('Editing is not allowed.');
        }

        const existingRow = rows.find(row => row.id === editing);

        if (!existingRow) {
          throw new Error(
            'Record not found. Refresh and try again.'
          );
        }

        const imageField = fields.find(
          field => field.type === 'image'
        );

        if (imageField && uploadedImageUrl) {
          oldImageUrl = existingRow[imageField.name];
        }

        if (onSave) {
          await onSave({
            id: editing,
            payload,
            row: existingRow
          });
        } else {
          const { error } = await adminSupabase
            .from(table)
            .update(payload)
            .eq('id', editing);

          if (error) throw error;
        }
      } else {
        if (!allowCreate) {
          throw new Error('Creating records is not allowed.');
        }

        const { error } = await adminSupabase
          .from(table)
          .insert(payload);

        if (error) throw error;
      }

      if (oldImageUrl && oldImageUrl !== uploadedImageUrl) {
        await deleteStoredImage(oldImageUrl);
      }

      setShowForm(false);
      setEditing(null);
      setForm({ ...defaults });
      setSelectedFiles({});

      await load();

    } catch (err) {
      console.error('Save error:', err);

      if (uploadedImageUrl) {
        await deleteStoredImage(uploadedImageUrl);
      }

      setError(err.message || 'Unable to save record.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(row) {
    if (!allowDelete || busy) return;

    if (
      !window.confirm(
        'Delete this record? This cannot be undone.'
      )
    ) {
      return;
    }

    setBusy(true);
    setError('');

    try {
      const { error } = await adminSupabase
        .from(table)
        .delete()
        .eq('id', row.id);

      if (error) throw error;

      const imageField = fields.find(
        field => field.type === 'image'
      );

      if (imageField && row[imageField.name]) {
        await deleteStoredImage(row[imageField.name]);
      }

      await load();

    } catch (err) {
      console.error('Delete error:', err);
      setError(err.message || 'Unable to delete record.');
    } finally {
      setBusy(false);
    }
  }

  const filtered = rows.filter(row => {
    if (!search.trim()) return true;

    const term = search.toLowerCase();

    if (searchKey) {
      return String(row[searchKey] ?? '')
        .toLowerCase()
        .includes(term);
    }

    return columns.some(column =>
      String(row[column.key] ?? '')
        .toLowerCase()
        .includes(term)
    );
  });

  const showActions = allowEdit || allowDelete;

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">HOTEL OPERATIONS</span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>

        <div className="action-buttons">
          <button
            type="button"
            className="soft-btn"
            onClick={load}
            disabled={loading || busy}
          >
            <RefreshCw size={16} />
            {loading ? 'Loading...' : 'Refresh'}
          </button>

          {allowCreate && (
            <button
              type="button"
              className="primary-btn"
              onClick={startNew}
              disabled={busy}
            >
              <Plus size={17} />
              Add {title.slice(0, -1)}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      <section className="panel">
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} />

            <input
              placeholder={`Search ${title.toLowerCase()}...`}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <span className="record-count">
            {filtered.length} records
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {columns.map(column => (
                  <th key={column.key}>{column.label}</th>
                ))}

                {showActions && <th>ACTIONS</th>}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={columns.length + (showActions ? 1 : 0)}
                    className="empty-cell"
                  >
                    Loading records...
                  </td>
                </tr>
              ) : (
                <>
                  {filtered.map(row => (
                    <tr key={row.id}>
                      {columns.map(column => (
                        <td key={column.key}>
                          {column.render
                            ? column.render(row[column.key], row)
                            : (row[column.key] ?? '—')}
                        </td>
                      ))}

                      {showActions && (
                        <td>
                          <div className="action-buttons">
                            {allowEdit && (
                              <button
                                type="button"
                                title="Edit"
                                disabled={busy}
                                onClick={() => startEdit(row)}
                              >
                                <Pencil size={16} />
                              </button>
                            )}

                            {allowDelete && (
                              <button
                                type="button"
                                title="Delete"
                                disabled={busy}
                                onClick={() => remove(row)}
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}

                  {!filtered.length && (
                    <tr>
                      <td
                        colSpan={columns.length + (showActions ? 1 : 0)}
                        className="empty-cell"
                      >
                        No records found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <form className="modal-card" onSubmit={save}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">
                  {editing !== null ? 'UPDATE RECORD' : 'NEW RECORD'}
                </span>

                <h2>
                  {editing !== null ? 'Edit' : 'Add'}{' '}
                  {title.slice(0, -1)}
                </h2>
              </div>

              <button
                type="button"
                className="icon-btn"
                onClick={closeForm}
                disabled={busy}
              >
                <X />
              </button>
            </div>

            <div className="form-grid">
              {fields.map(field => (
                <label
                  key={field.name}
                  className={field.wide ? 'wide-field' : ''}
                >
                  {field.label}

                  {field.type === 'image' ? (
                    <div className="image-upload-field">
                      <div className="image-preview">
                        {selectedFiles[field.name] ? (
                          <img
                            src={URL.createObjectURL(selectedFiles[field.name])}
                            alt="Selected room preview"
                          />
                        ) : form[field.name] ? (
                          <img
                            src={form[field.name]}
                            alt="Current room"
                          />
                        ) : (
                          <div className="image-placeholder">
                            <ImageIcon size={30} />
                            <span>No image selected</span>
                          </div>
                        )}
                      </div>

                      <label className="soft-btn upload-image-btn">
                        <Upload size={16} />
                        {selectedFiles[field.name]
                          ? 'Choose another image'
                          : 'Choose image from device'}

                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          hidden
                          disabled={busy}
                          onChange={e =>
                            handleFileChange(
                              field.name,
                              e.target.files?.[0]
                            )
                          }
                        />
                      </label>

                      <small>
                        JPG, PNG or WebP. Maximum size 5 MB.
                        {form[field.name] && !selectedFiles[field.name]
                          ? ' Current image will be kept unless replaced.'
                          : ''}
                      </small>
                    </div>
                  ) : field.options ? (
                    <select
                      required={field.required}
                      value={form[field.name] ?? ''}
                      onChange={e =>
                        setForm({
                          ...form,
                          [field.name]:
                            field.type === 'boolean'
                              ? e.target.value === 'true'
                              : e.target.value
                        })
                      }
                    >
                      <option value="">
                        Select {field.label.toLowerCase()}
                      </option>

                      {field.options.map(option => {
                        const isObject = typeof option === 'object';

                        return (
                          <option
                            key={isObject ? String(option.value) : option}
                            value={isObject ? String(option.value) : option}
                          >
                            {isObject ? option.label : option}
                          </option>
                        );
                      })}
                    </select>
                  ) : (
                    <input
                      required={field.required}
                      type={field.type || 'text'}
                      min={field.type === 'number' ? '0' : undefined}
                      value={form[field.name] ?? ''}
                      placeholder={field.placeholder || ''}
                      onChange={e =>
                        setForm({
                          ...form,
                          [field.name]: e.target.value
                        })
                      }
                    />
                  )}
                </label>
              ))}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="soft-btn"
                onClick={closeForm}
                disabled={busy}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-btn"
                disabled={busy}
              >
                {busy ? 'Saving...' : 'Save record'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
