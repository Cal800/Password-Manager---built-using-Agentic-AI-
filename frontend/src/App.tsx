import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import WelcomePage from './WelcomePage';
import SignUpPage from './SignUpPage';
import LoginPage from './LoginPage';
import LoginSuccessPage from './LoginSuccessPage';
import DashboardPage from './DashboardPage';
import BookDetailPage from './BookDetailPage';
import OTPVerificationPage from './OTPVerificationPage';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login-success" element={<LoginSuccessPage />} />
        <Route path="/otp-verification" element={<OTPVerificationPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/book/:bookId" element={<BookDetailPage />} />
      </Routes>
    </Router>
  );
}

export default App;
