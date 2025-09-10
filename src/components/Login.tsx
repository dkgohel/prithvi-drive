import React, { useState } from 'react';
import { CognitoUserPool, CognitoUser, AuthenticationDetails } from 'amazon-cognito-identity-js';
import { CONFIG } from '../config';
import './Login.css';

interface LoginProps {
  onLogin: (user: CognitoUser, session: any) => void;
}

const userPool = new CognitoUserPool({
  UserPoolId: CONFIG.userPoolId,
  ClientId: CONFIG.userPoolClientId
});

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [tempUser, setTempUser] = useState<CognitoUser | null>(null);

  const selectPlan = (planName: string, planPrice: string) => {
    const currentDate = new Date().toLocaleDateString('en-IN');
    const currentTime = new Date().toLocaleTimeString('en-IN');
    
    const emailSubject = `New Prithvidrive Subscription Request - ${planName} Plan`;
    const emailBody = `Dear Admin,

A new subscription request has been received for Prithvidrive.

SUBSCRIPTION DETAILS:
- Plan Selected: ${planName}
- Price: ${planPrice}
- Request Date: ${currentDate}
- Request Time: ${currentTime}

CUSTOMER INFORMATION:
- Email: [Customer will provide during login]
- Status: Pending Approval

NEXT STEPS:
1. Contact customer for payment details
2. Set up their account with ${planName} plan features
3. Send welcome email with login instructions

Please process this request at your earliest convenience.

Best regards,
Prithvidrive System`;

    const userConfirmed = window.confirm(`You selected the ${planName} plan (${planPrice}).\n\nClick OK to send subscription request to our admin team.`);
    
    if (userConfirmed) {
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=darshan.gohel619@gmail.com&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
      
      const gmailWindow = window.open(gmailUrl, '_blank');
      
      setTimeout(() => {
        if (!gmailWindow || gmailWindow.closed) {
          const mailtoLink = `mailto:darshan.gohel619@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
          window.location.href = mailtoLink;
        }
        
        alert(`Email opened! If it didn't work, please manually email:\n\nTo: darshan.gohel619@gmail.com\nSubject: ${emailSubject}\n\nMention: ${planName} plan (${planPrice})\n\nOur team will contact you shortly!`);
      }, 1000);
    }
  };

  const handleLogin = () => {
    if (!email || !password) {
      setMessage('Please enter both email and password');
      return;
    }

    setMessage('Signing in...');

    const authenticationDetails = new AuthenticationDetails({
      Username: email,
      Password: password
    });

    const cognitoUser = new CognitoUser({
      Username: email,
      Pool: userPool
    });

    cognitoUser.authenticateUser(authenticationDetails, {
      onSuccess: (session) => {
        console.log('Login successful');
        onLogin(cognitoUser, session);
      },
      onFailure: (err) => {
        console.error('Login error:', err);
        setMessage(err.message || 'Login failed');
      },
      newPasswordRequired: () => {
        setTempUser(cognitoUser);
        setShowNewPassword(true);
        setMessage('Please set a new password');
      }
    });
  };

  const handleSetNewPassword = () => {
    if (!newPassword || newPassword.length < 8) {
      setMessage('Password must be at least 8 characters long');
      return;
    }

    setMessage('Setting new password...');

    tempUser?.completeNewPasswordChallenge(newPassword, {}, {
      onSuccess: (session) => {
        console.log('Password set successfully');
        onLogin(tempUser, session);
      },
      onFailure: (err) => {
        console.error('Password set error:', err);
        setMessage(err.message || 'Failed to set password');
      }
    });
  };

  return (
    <div className="login-container">
      <div className="login-header">
        <h1>🌍 Prithvidrive</h1>
        <p>Secure Cloud Storage for Everyone</p>
      </div>

      <div className="login-main">
        <div className="login-form-section">
          <div className="login-form">
            <h2>Sign In to Continue</h2>
            <p>Access your secure cloud storage</p>
            
            {!showNewPassword ? (
              <div className="form-fields">
                <input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button onClick={handleLogin}>Sign In</button>
              </div>
            ) : (
              <div className="form-fields">
                <h3>Set New Password</h3>
                <p>Please set a permanent password</p>
                <input
                  type="password"
                  placeholder="New password (min 8 chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <button onClick={handleSetNewPassword}>Set Password</button>
              </div>
            )}
            
            {message && <div className="message">{message}</div>}
          </div>
        </div>

        <div className="pricing-section">
          <h2>Choose Your Plan</h2>
          <div className="pricing-plans">
            
            <div className="pricing-plan">
              <div className="plan-header">
                <h3>Starter</h3>
                <p>Perfect for individuals</p>
              </div>
              <div className="plan-price">₹99<span>/month</span></div>
              <ul className="plan-features">
                <li>✓ 5 GB Storage</li>
                <li>✓ Basic Management</li>
                <li>✓ Email Support</li>
                <li>✓ Standard Security</li>
              </ul>
              <button onClick={() => selectPlan('Starter', '₹99/month')}>Choose Plan</button>
            </div>

            <div className="pricing-plan popular">
              <div className="popular-badge">Most Popular</div>
              <div className="plan-header">
                <h3>Professional</h3>
                <p>Best for small teams</p>
              </div>
              <div className="plan-price">₹299<span>/month</span></div>
              <ul className="plan-features">
                <li>✓ 50 GB Storage</li>
                <li>✓ Advanced Management</li>
                <li>✓ Priority Support</li>
                <li>✓ Enhanced Security</li>
                <li>✓ Team Collaboration</li>
                <li>✓ API Access</li>
              </ul>
              <button onClick={() => selectPlan('Professional', '₹299/month')}>Choose Plan</button>
            </div>

            <div className="pricing-plan">
              <div className="plan-header">
                <h3>Enterprise</h3>
                <p>For large organizations</p>
              </div>
              <div className="plan-price">₹999<span>/month</span></div>
              <ul className="plan-features">
                <li>✓ 500 GB Storage</li>
                <li>✓ Full Features</li>
                <li>✓ 24/7 Support</li>
                <li>✓ Advanced Security</li>
                <li>✓ Custom Integrations</li>
                <li>✓ Dedicated Manager</li>
              </ul>
              <button onClick={() => selectPlan('Enterprise', '₹999/month')}>Choose Plan</button>
            </div>
          </div>
        </div>
      </div>

      <div className="contact-section">
        <div className="contact-card">
          <h3>Need Help with Subscription?</h3>
          <div className="contact-methods">
            <div>
              <strong>📧 Email</strong><br/>
              <a href="mailto:darshan.gohel619@gmail.com">darshan.gohel619@gmail.com</a>
            </div>
            <div>
              <strong>📱 WhatsApp</strong><br/>
              <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer">+91 98765 43210</a>
            </div>
            <div>
              <strong>💬 Support</strong><br/>
              <span>Available 9 AM - 6 PM IST</span>
            </div>
          </div>
          <p>Contact us for custom plans, bulk discounts, or any subscription queries.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
