import React, { useState, useEffect } from 'react';
import { CognitoUserPool, CognitoUser } from 'amazon-cognito-identity-js';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { CONFIG } from './config';
import './App.css';

const userPool = new CognitoUserPool({
  UserPoolId: CONFIG.userPoolId,
  ClientId: CONFIG.userPoolClientId
});

function App() {
  const [user, setUser] = useState<CognitoUser | null>(null);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    const currentUser = userPool.getCurrentUser();
    
    if (currentUser) {
      currentUser.getSession((err: any, session: any) => {
        if (err) {
          console.error('Session error:', err);
          setLoading(false);
          return;
        }
        
        if (session.isValid()) {
          console.log('Valid session found');
          setUser(currentUser);
          setSession(session);
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  };

  const handleLogin = (loggedInUser: CognitoUser, userSession: any) => {
    setUser(loggedInUser);
    setSession(userSession);
  };

  const handleLogout = () => {
    if (user) {
      user.signOut();
    }
    setUser(null);
    setSession(null);
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading Prithvidrive...</p>
      </div>
    );
  }

  return (
    <div className="App">
      {user && session ? (
        <Dashboard user={user} session={session} onLogout={handleLogout} />
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </div>
  );
}

export default App;
