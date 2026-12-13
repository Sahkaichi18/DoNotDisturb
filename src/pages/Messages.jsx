
import { useCallback, useEffect, useState } from 'react';

import {
  Mail,
  RefreshCw,
  Eye,
  CheckCircle2,
  MessageSquare
} from 'lucide-react';

import { supabase } from '../supabaseClient';

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setMessages(data || []);
      setSelected(current =>
        current
          ? (data || []).find(item => item.id === current.id) || null
          : null
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadMessages();
  }, [loadMessages]);

  const filteredMessages = messages.filter(message =>
    filter === 'all' ? true : message.status === filter
  );

  async function updateStatus(message, status) {
    setUpdating(true);
    setError('');

    const { error: updateError } = await supabase
      .from('contact_messages')
      .update({ status })
      .eq('id', message.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      await loadMessages();
    }

    setUpdating(false);
  }

  function formatDate(date) {
    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  }

  return (
    <div className="messages-page">

      {/* PAGE HEADING */}
      <div className="messages-heading">
        <div>
          <span className="dashboard-eyebrow">
            CUSTOMER COMMUNICATION
          </span>

          <h1>Contact Messages</h1>

          <p>
            View and manage enquiries submitted by your customers.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-refresh"
          onClick={loadMessages}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {/* MESSAGE STATISTICS */}
      <div className="messages-summary">

        <div className="messages-summary-card">
          <Mail size={20} />
          <span>Total messages</span>
          <strong>{messages.length}</strong>
        </div>

        <div className="messages-summary-card">
          <MessageSquare size={20} />
          <span>Unread</span>
          <strong>
            {messages.filter(item => item.status === 'unread').length}
          </strong>
        </div>

        <div className="messages-summary-card">
          <CheckCircle2 size={20} />
          <span>Replied</span>
          <strong>
            {messages.filter(item => item.status === 'replied').length}
          </strong>
        </div>

      </div>

      {/* FILTERS */}
      <div className="messages-toolbar">

        <div className="messages-filters">
          {['all', 'unread', 'read', 'replied'].map(status => (
            <button
              type="button"
              key={status}
              className={filter === status ? 'selected' : ''}
              onClick={() => setFilter(status)}
            >
              {status === 'all'
                ? 'All'
                : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        <span>{filteredMessages.length} messages</span>

      </div>

      {/* INBOX AND MESSAGE DETAILS */}
      <div className="messages-layout">

        {/* MESSAGE LIST */}
        <section className="messages-list">

          {loading ? (
            <p className="messages-empty">
              Loading messages...
            </p>
          ) : filteredMessages.length === 0 ? (
            <p className="messages-empty">
              No messages found.
            </p>
          ) : (
            filteredMessages.map(message => (
              <button
                type="button"
                key={message.id}
                className={`message-list-item ${
                  selected?.id === message.id ? 'active' : ''
                }`}
                onClick={() => setSelected(message)}
              >
                <div className="message-item-top">
                  <strong>{message.name}</strong>

                  <span className={`message-status ${message.status}`}>
                    {message.status}
                  </span>
                </div>

                <span className="message-item-subject">
                  {message.subject}
                </span>

                <span className="message-item-date">
                  {formatDate(message.created_at)}
                </span>
              </button>
            ))
          )}

        </section>

        {/* SELECTED MESSAGE */}
        <section className="message-detail">

          {!selected ? (
            <div className="messages-empty">
              <Mail size={35} />
              <p>Select a message to read it.</p>
            </div>
          ) : (
            <>
              <div className="message-detail-heading">
                <div>
                  <span className="dashboard-eyebrow">
                    CUSTOMER ENQUIRY
                  </span>

                  <h2>{selected.subject}</h2>
                </div>

                <span className={`message-status ${selected.status}`}>
                  {selected.status}
                </span>
              </div>

              <div className="message-sender">
                <strong>{selected.name}</strong>

                <span>
                  {selected.email}
                </span>

                <span>
                  {formatDate(selected.created_at)}
                </span>
              </div>

              <div className="message-body">
                {selected.message}
              </div>

              {/* MESSAGE STATUS ACTIONS */}
              <div className="message-actions">

                <button
                  type="button"
                  className="soft-btn"
                  disabled={updating || selected.status === 'read'}
                  onClick={() => updateStatus(selected, 'read')}
                >
                  <Eye size={16} />
                  Mark as read
                </button>

                <button
                  type="button"
                  className="soft-btn"
                  disabled={updating || selected.status === 'replied'}
                  onClick={() => updateStatus(selected, 'replied')}
                >
                  <CheckCircle2 size={16} />
                  Mark as replied
                </button>

              </div>
            </>
          )}

        </section>

      </div>
    </div>
  );
}
