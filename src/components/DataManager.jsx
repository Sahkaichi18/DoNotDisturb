
import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  X,
  RefreshCw
} from 'lucide-react';

import { supabase } from '../supabaseClient';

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
  orderBy = 'created_at'
}) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ ...defaults });
  const [editing, setEditing] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, [table, orderBy]);

  // Fetch records from Supabase
  async function load() {
    setLoading(true);
    setError('');

    try {
      let query = supabase.from(table).select('*');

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
  }

  // Open form for a new record
  function startNew() {
    setEditing(null);
    setForm({ ...defaults });
    setError('');
    setShowForm(true);
  }

  // Open form for editing
  function startEdit(row) {
    setEditing(row.id);

    const next = {};

    fields.forEach(field => {
      next[field.name] = row[field.name] ?? '';
    });

    setForm(next);
    setError('');
    setShowForm(true);
  }

  // Save new or updated record
  async function save(e) {
    e.preventDefault();

    if (busy) return;

    setBusy(true);
    setError('');

    try {
      const payload = {};

      fields.forEach(field => {
        const value = form[field.name];

        if (field.type === 'number') {
          payload[field.name] =
            value === '' || value == null
              ? null
              : Number(value);
        } else {
          payload[field.name] =
            value === '' ? null : value;
        }
      });

      let result;

      if (editing !== null) {
        if (!allowEdit) {
          throw new Error('Editing is not allowed.');
        }

        result = await supabase
          .from(table)
          .update(payload)
          .eq('id', editing);
      } else {
        if (!allowCreate) {
          throw new Error('Creating records is not allowed.');
        }

        result = await supabase
          .from(table)
          .insert(payload);
      }

      if (result.error) throw result.error;

      setShowForm(false);
      setEditing(null);
      setForm({ ...defaults });

      await load();

    } catch (err) {
      console.error('Save error:', err);
      setError(err.message || 'Unable to save record.');
    } finally {
      setBusy(false);
    }
  }

  // Delete a record
  async function remove(row) {
    if (!allowDelete) return;

    if (
      !window.confirm(
        'Delete this record? This cannot be undone.'
      )
    ) {
      return;
    }

    setError('');

    try {
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', row.id);

      if (error) throw error;

      await load();

    } catch (err) {
      console.error('Delete error:', err);
      setError(err.message || 'Unable to delete record.');
    }
  }

  // Search records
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
          <span className="eyebrow">
            HOTEL OPERATIONS
          </span>

          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>

        <div className="action-buttons">
          <button
            type="button"
            className="soft-btn"
            onClick={load}
            disabled={loading}
          >
            <RefreshCw size={16} />
            {loading ? 'Loading...' : 'Refresh'}
          </button>

          {allowCreate && (
            <button
              type="button"
              className="primary-btn"
              onClick={startNew}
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
                  <th key={column.key}>
                    {column.label}
                  </th>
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
                                onClick={() => startEdit(row)}
                              >
                                <Pencil size={16} />
                              </button>
                            )}

                            {allowDelete && (
                              <button
                                type="button"
                                title="Delete"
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
            if (e.target === e.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <form
            className="modal-card"
            onSubmit={save}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">
                  {editing !== null
                    ? 'UPDATE RECORD'
                    : 'NEW RECORD'}
                </span>

                <h2>
                  {editing !== null ? 'Edit' : 'Add'}{' '}
                  {title.slice(0, -1)}
                </h2>
              </div>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>

            <div className="form-grid">
              {fields.map(field => (
                <label
                  key={field.name}
                  className={
                    field.wide ? 'wide-field' : ''
                  }
                >
                  {field.label}

                  {field.options ? (
                    <select
                      required={field.required}
                      value={form[field.name] ?? ''}
                      onChange={e =>
                        setForm({
                          ...form,
                          [field.name]: e.target.value
                        })
                      }
                    >
                      <option value="">
                        Select {field.label.toLowerCase()}
                      </option>

                      {field.options.map(option => (
                        <option
                          key={option}
                          value={option}
                        >
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      required={field.required}
                      type={field.type || 'text'}
                      min={
                        field.type === 'number'
                          ? '0'
                          : undefined
                      }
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
                onClick={() => setShowForm(false)}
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
