import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';
import NotificationContainer from './components/Notifications/NotificationContainer';
import Home from './pages/HomeDirect';
import Login from './pages/LoginModern';
import Register from './pages/RegisterModern';
import Cartography from './pages/CartographySimple';
import Ministries from './pages/Ministries';
import Commitments from './pages/Commitments';
import Profile from './pages/Profile';
import About from './pages/About';
import Admin from './pages/Admin';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/cartography" element={<Layout><Cartography /></Layout>} />
          <Route path="/ministries" element={<Layout><Ministries /></Layout>} />
          <Route path="/commitments" element={<Layout><Commitments /></Layout>} />
          <Route path="/profile" element={<Layout><Profile /></Layout>} />
          <Route path="/about" element={<Layout><About /></Layout>} />
          <Route path="/admin" element={<Layout><Admin /></Layout>} />
        </Routes>
        <NotificationContainer />
      </Router>
    </AuthProvider>
  );
}

export default App;
