import { useState } from 'react';
import { User, Mail, Shield, Save, Camera, Eye, EyeOff } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';

const TABS = [
  { id: 'profile', label: 'Profile Overview', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
];

export default function UserProfile() {
  const { settings, updateSettings } = useSettings();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('profile');

  // Profile form
  const [name, setName] = useState(settings.userName);
  const [email, setEmail] = useState(settings.userEmail);

  // Password form
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState({ current: false, new: false, confirm: false });
  const [pwdErrors, setPwdErrors] = useState({});

  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const handleSaveProfile = () => {
    if (!name.trim()) { addToast('Name cannot be empty.', 'error'); return; }
    if (!email.trim() || !email.includes('@')) { addToast('Please enter a valid email.', 'error'); return; }
    updateSettings({ userName: name.trim(), userEmail: email.trim() });
    addToast('Profile updated successfully!', 'success');
  };

  const handleChangePassword = () => {
    const errs = {};
    if (!currentPwd) errs.current = 'Current password is required.';
    if (!newPwd || newPwd.length < 6) errs.new = 'New password must be at least 6 characters.';
    if (newPwd !== confirmPwd) errs.confirm = 'Passwords do not match.';
    setPwdErrors(errs);
    if (Object.keys(errs).length > 0) return;

    // Mock validation – in a real app this would call an API
    if (currentPwd !== 'admin123') {
      setPwdErrors({ current: 'Incorrect current password. (hint: admin123)' });
      return;
    }

    setCurrentPwd(''); setNewPwd(''); setConfirmPwd('');
    setPwdErrors({});
    addToast('Password changed successfully!', 'success');
  };

  const togglePwd = (field) => setShowPwd(p => ({ ...p, [field]: !p[field] }));

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">User Profile</h1>
        <p className="page-subtitle">Manage your account details and security settings.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
            <div style={{ position: 'relative', display: 'inline-block', marginBottom: '1rem' }}>
              <div style={{
                width: 80, height: 80, borderRadius: '50%',
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem', fontWeight: 800, color: 'white', margin: '0 auto',
              }}>
                {initials}
              </div>
              <div style={{
                position: 'absolute', bottom: 0, right: 0,
                width: 26, height: 26, borderRadius: '50%',
                background: '#1e2235', border: '2px solid #13151f',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
              }}>
                <Camera size={12} color="#818cf8" />
              </div>
            </div>
            <div style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '0.9375rem' }}>{settings.userName}</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>{settings.userEmail}</div>
            <div style={{ marginTop: '0.75rem' }}>
              <span className="badge badge-blue">{settings.userRole}</span>
            </div>
          </div>

          <div className="card" style={{ padding: '0.75rem' }}>
            {TABS.map(t => {
              const Icon = t.icon;
              return (
                <button key={t.id} id={`profile-tab-${t.id}`}
                  className={`nav-link${activeTab === t.id ? ' active' : ''}`}
                  style={{ width: '100%' }} onClick={() => setActiveTab(t.id)}>
                  <Icon size={16} />{t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="card">
          {activeTab === 'profile' && (
            <div>
              <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', margin: '0 0 0.25rem' }}>Edit Profile</h2>
                <p style={{ fontSize: '0.8125rem', color: '#64748b', margin: 0 }}>Update your name and email address.</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <input id="profile-name" className="form-input" value={name}
                      onChange={e => setName(e.target.value)}
                      style={{ paddingLeft: '2.5rem' }} />
                    <User size={15} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <input id="profile-email" type="email" className="form-input" value={email}
                      onChange={e => setEmail(e.target.value)}
                      style={{ paddingLeft: '2.5rem' }} />
                    <Mail size={15} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Role</label>
                  <input className="form-input" value={settings.userRole} disabled />
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Role is managed by system administrators.</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #1e2235', paddingTop: '1.25rem' }}>
                  <button id="profile-save" className="btn btn-primary" onClick={handleSaveProfile}>
                    <Save size={15} /> Save Profile
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div>
              <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', margin: '0 0 0.25rem' }}>Change Password</h2>
                <p style={{ fontSize: '0.8125rem', color: '#64748b', margin: 0 }}>
                  Choose a strong password. Demo hint: current password is <code style={{ color: '#818cf8' }}>admin123</code>.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
                {[
                  { id: 'current', label: 'Current Password', value: currentPwd, onChange: setCurrentPwd, field: 'current' },
                  { id: 'new', label: 'New Password', value: newPwd, onChange: setNewPwd, field: 'new' },
                  { id: 'confirm', label: 'Confirm New Password', value: confirmPwd, onChange: setConfirmPwd, field: 'confirm' },
                ].map(({ id, label, value, onChange, field }) => (
                  <div key={id} className="form-group">
                    <label className="form-label">{label}</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        id={`pwd-${id}`}
                        type={showPwd[field] ? 'text' : 'password'}
                        className={`form-input${pwdErrors[field] ? ' error' : ''}`}
                        value={value}
                        onChange={e => onChange(e.target.value)}
                        style={{ paddingRight: '2.5rem' }}
                      />
                      <button type="button" onClick={() => togglePwd(field)}
                        style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: 0, display: 'flex' }}>
                        {showPwd[field] ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {pwdErrors[field] && (
                      <span className="form-error">{pwdErrors[field]}</span>
                    )}
                  </div>
                ))}

                {newPwd && confirmPwd && newPwd === confirmPwd && (
                  <div className="alert alert-success" style={{ padding: '0.625rem 0.875rem', fontSize: '0.8125rem' }}>
                    ✓ Passwords match
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #1e2235', paddingTop: '1.25rem' }}>
                  <button id="profile-change-pwd" className="btn btn-primary" onClick={handleChangePassword}>
                    <Shield size={15} /> Update Password
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
