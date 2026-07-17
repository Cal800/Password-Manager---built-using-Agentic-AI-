import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './BookDetailPage.css';

interface PasswordBook {
  id: number;
  name: string;
  password?: string;
  note?: string;
  created_at: string;
}

const BookDetailPage: React.FC = () => {
  const { bookId } = useParams<{ bookId: string }>();
  const navigate = useNavigate();
  const [book, setBook] = useState<PasswordBook | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  
  // Edit form state
  const [editName, setEditName] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editNote, setEditNote] = useState('');

  useEffect(() => {
    if (bookId) {
      fetchBook();
    }
  }, [bookId]);

  const fetchBook = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        navigate('/login');
        return;
      }

      // Since we don't have a single book endpoint, we'll fetch all and filter
      const response = await fetch('/api/password-books', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        navigate('/login');
        return;
      }

      const books = await response.json();
      const foundBook = books.find((b: PasswordBook) => b.id === parseInt(bookId!));
      
      if (foundBook) {
        setBook(foundBook);
        setEditName(foundBook.name);
        setEditPassword(foundBook.password || '');
        setEditNote(foundBook.note || '');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching book:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch(`/api/password-books/${bookId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        navigate('/dashboard');
      } else {
        console.error('Failed to delete book');
      }
    } catch (error) {
      console.error('Error deleting book:', error);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch(`/api/password-books/${bookId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: editName,
          password: editPassword,
          note: editNote
        })
      });

      if (response.ok) {
        const updatedBook = await response.json();
        setBook(updatedBook);
        setShowEditForm(false);
      } else {
        console.error('Failed to update book');
      }
    } catch (error) {
      console.error('Error updating book:', error);
    }
  };

  if (loading) {
    return (
      <div className="book-detail-container">
        <div className="loading">Loading book details...</div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="book-detail-container">
        <div className="error">Book not found</div>
      </div>
    );
  }

  return (
    <div className="book-detail-container">
      <div className="book-detail-header">
        <div className="header-left">
          <button 
            className="back-button"
            onClick={() => navigate('/dashboard')}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.5 5L7.5 10L12.5 15" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </button>
          <div className="header-logo">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="8" y="16" width="24" height="18" rx="2" fill="white"/>
              <rect x="14" y="10" width="12" height="16" rx="2" fill="white" fillOpacity="0.8"/>
              <circle cx="20" cy="18" r="3" fill="#4A90E2"/>
              <rect x="17" y="22" width="6" height="1" rx="0.5" fill="#4A90E2"/>
              <rect x="17" y="24" width="6" height="1" rx="0.5" fill="#4A90E2"/>
              <rect x="17" y="26" width="6" height="1" rx="0.5" fill="#4A90E2"/>
            </svg>
            <div className="logo-text">
              <h1>SecureVault</h1>
              <p>View and manage your password book</p>
            </div>
          </div>
        </div>
        <button 
          className="logout-button"
          onClick={() => {
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            navigate('/');
          }}
        >
          Logout
        </button>
      </div>

      <div className="book-detail-content">
        {showEditForm ? (
          <div className="edit-book-form">
            <h2>Edit Book</h2>
            <form onSubmit={handleEdit} className="modal-form">
              <div className="form-group">
                <label htmlFor="bookName">Book Name *</label>
                <input
                  type="text"
                  id="bookName"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="e.g., Work Accounts, Personal, Social Media"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="bookPassword">Password</label>
                <input
                  type="password"
                  id="bookPassword"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Enter password"
                />
              </div>
              <div className="form-group">
                <label htmlFor="bookNote">Note (200 chars max)</label>
                <textarea
                  id="bookNote"
                  value={editNote}
                  onChange={(e) => {
                    if (e.target.value.length <= 200) {
                      setEditNote(e.target.value);
                    }
                  }}
                  placeholder="Add a note..."
                  rows={3}
                />
                <div className="char-count">
                  {editNote.length}/200
                </div>
              </div>
              <div className="modal-actions">
                <button 
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowEditForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="create-button">
                  Confirm Changes
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="book-view">
            <div className="book-info">
              <div className="book-header">
                <h2>{book.name}</h2>
                <div className="book-icon">
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="6" y="8" width="20" height="16" rx="2" fill="#4A90E2" fillOpacity="0.2"/>
                    <rect x="6" y="8" width="20" height="16" rx="2" stroke="#4A90E2" strokeWidth="2"/>
                    <path d="M10 16H22M10 20H18" stroke="#4A90E2" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
              </div>

              <div className="book-details">
                <div className="password-section">
                  <label>Password</label>
                  <div className="password-input-group">
                    <input
                      type="text"
                      value={book.password || ''}
                      readOnly
                      className="password-display"
                      placeholder="No password set"
                    />
                    <button 
                      className="copy-button"
                      onClick={() => book.password && copyToClipboard(book.password)}
                      disabled={!book.password}
                    >
                      {copySuccess ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="note-section">
                  <label>Note</label>
                  <textarea
                    value={book.note || ''}
                    readOnly
                    className="note-display"
                    placeholder="No note added"
                    rows={3}
                  />
                </div>

                <div className="book-meta">
                  <small>Created {new Date(book.created_at).toLocaleDateString()}</small>
                </div>
              </div>
            </div>

            <div className="book-actions">
              <button 
                className="delete-button"
                onClick={() => setShowDeleteConfirm(true)}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 4V3C6 2.44772 6.44772 2 7 2H13C13.5523 2 14 2.44772 14 3V4M6 4H14M6 4H4M14 4H16M7 7V13M13 7V13M5 4V16C5 16.5523 5.44772 17 6 17H14C14.5523 17 15 16.5523 15 16V4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Delete This Book
              </button>
              
              <button 
                className="edit-button"
                onClick={() => setShowEditForm(true)}
              >
                Edit Book
              </button>
            </div>
          </div>
        )}
      </div>

      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <div className="confirm-content">
              <h3>Delete Book</h3>
              <p>Are you sure you wish to delete this book?</p>
              <p className="warning-text">Once the book is gone, it's gone.</p>
              <div className="confirm-actions">
                <button 
                  className="cancel-button"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  No
                </button>
                <button 
                  className="confirm-delete-button"
                  onClick={handleDelete}
                >
                  Yes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookDetailPage;
