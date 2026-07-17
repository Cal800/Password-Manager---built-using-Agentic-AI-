import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './DashboardPage.css';

interface PasswordBook {
  id: number;
  name: string;
  password?: string;
  note?: string;
  created_at: string;
}

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    navigate('/');
  };
  const [passwordBooks, setPasswordBooks] = useState<PasswordBook[]>([]);
  const [showCreateBook, setShowCreateBook] = useState(false);
  const [newBookName, setNewBookName] = useState('');
  const [newBookPassword, setNewBookPassword] = useState('');
  const [newBookNote, setNewBookNote] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPasswordBooks();
  }, []);

  const fetchPasswordBooks = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.error('No authentication token found');
        navigate('/login');
        return;
      }

      const response = await fetch('/api/password-books', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 401 || response.status === 403) {
        // Token expired or invalid, redirect to login
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        navigate('/login');
        return;
      }

      const data = await response.json();
      setPasswordBooks(data);
    } catch (error) {
      console.error('Error fetching password books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newBookName.trim()) return;

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('/api/password-books', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newBookName,
          password: newBookPassword,
          note: newBookNote
        })
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        navigate('/login');
        return;
      }

      if (response.ok) {
        const newBook = await response.json();
        setPasswordBooks([...passwordBooks, newBook]);
        setNewBookName('');
        setNewBookPassword('');
        setNewBookNote('');
        setShowCreateBook(false);
      } else {
        const errorData = await response.json();
        console.error('Error creating password book:', errorData.error);
      }
    } catch (error) {
      console.error('Error creating password book:', error);
    }
  };

  const filteredBooks = passwordBooks.filter(book =>
    book.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Loading your secure vault...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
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
              <p>Manage your password books and keep your digital life secure</p>
            </div>
          </div>
        </div>
        <button 
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>

      <div className="dashboard-content">
        {passwordBooks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="20" y="25" width="40" height="45" rx="4" fill="#4A90E2" fillOpacity="0.2"/>
                <rect x="20" y="25" width="40" height="45" rx="4" stroke="#4A90E2" strokeWidth="2"/>
                <path d="M30 40H50M30 48H50M30 56H45" stroke="#4A90E2" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h2>Create Your First Password Book</h2>
            <p>Start organizing your passwords by creating your first password book. Think of it as a secure folder for related passwords.</p>
            <button 
              className="create-first-book-button"
              onClick={() => setShowCreateBook(true)}
            >
              Create Your First Password Book
            </button>
          </div>
        ) : (
          <div className="password-books-container">
            {passwordBooks.length > 0 && (
              <div className="search-bar">
                <input
                  type="text"
                  placeholder="Search password books..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
            )}
            
            <div className="books-grid">
              {filteredBooks.map((book) => (
                <div 
                  key={book.id} 
                  className="book-card-simple"
                  onClick={() => navigate(`/book/${book.id}`)}
                >
                  <div className="book-icon">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="6" y="8" width="20" height="16" rx="2" fill="#4A90E2" fillOpacity="0.2"/>
                      <rect x="6" y="8" width="20" height="16" rx="2" stroke="#4A90E2" strokeWidth="2"/>
                      <path d="M10 16H22M10 20H18" stroke="#4A90E2" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <h3>{book.name}</h3>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {passwordBooks.length > 0 && (
        <button 
          className="floating-add-button"
          onClick={() => setShowCreateBook(true)}
          title="Add new password book"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" fill="var(--primary-blue)"/>
            <path d="M12 8V16M8 12H16" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      )}

      {showCreateBook && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Create Password Book</h2>
              <button 
                className="close-button"
                onClick={() => setShowCreateBook(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateBook} className="modal-form">
              <div className="form-group">
                <label htmlFor="bookName">Book Name *</label>
                <input
                  type="text"
                  id="bookName"
                  value={newBookName}
                  onChange={(e) => setNewBookName(e.target.value)}
                  placeholder="e.g., Work Accounts, Personal, Social Media"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="bookPassword">Password</label>
                <input
                  type="password"
                  id="bookPassword"
                  value={newBookPassword}
                  onChange={(e) => setNewBookPassword(e.target.value)}
                  placeholder="Enter password"
                />
              </div>
              <div className="form-group">
                <label htmlFor="bookNote">Note (200 chars max)</label>
                <textarea
                  id="bookNote"
                  value={newBookNote}
                  onChange={(e) => {
                    if (e.target.value.length <= 200) {
                      setNewBookNote(e.target.value);
                    }
                  }}
                  placeholder="Add a note..."
                  rows={3}
                />
                <div className="char-count">
                  {newBookNote.length}/200
                </div>
              </div>
              <div className="modal-actions">
                <button 
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowCreateBook(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="create-button">
                  Create Book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
