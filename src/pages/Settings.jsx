import { useState } from 'react';
import { Building2, Globe, Shield, Save, RotateCcw } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';

const TABS = [
  { id: 'company', label: 'Company Info', icon: Building2 },
  { id: 'preferences', label: 'Preferences', icon: Globe },
  { id: 'tax', label: 'Tax Configuration', icon: Shield },
];

const CURRENCIES = [
  { code: 'EGP', label: 'Egyptian Pound (EGP)' },
  { code: 'USD', label: 'US Dollar (USD)' },
  { code: 'EUR', label: 'Euro (EUR)' },
  { code: 'GBP', label: 'British Pound (GBP)' },
  { code: 'SAR', label: 'Saudi Riyal (SAR)' },
  { code: 'AED', label: 'UAE Dirham (AED)' },
];

export default function Settings() {
  const { settings, updateSettings, resetSettings } = useSettings();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('company');
  const [draft, setDraft] = useState({ ...settings });

  const set = (key, val) => setDraft(prev => ({ ...prev, [key]: val }));

  const handleSave = () => {
    updateSettings(draft);
    addToast('Settings saved successfully!', 'success');
  };

  const handleReset = () => {
    resetSettings();
    setDraft({ ...settings });
    addToast('Settings reset to defaults.', 'success');
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Configure system-wide preferences and company information.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Tab Sidebar */}
        <div className="card" style={{ padding: '0.75rem' }}>
          {TABS.map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                id={`settings-tab-${t.id}`}
                className={`nav-link${activeTab === t.id ? ' active' : ''}`}
                style={{ width: '100%' }}
                onClick={() => setActiveTab(t.id)}
              >
                <Icon size={16} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="card">
          {activeTab === 'company' && (
            <CompanyTab draft={draft} set={set} />
          )}
          {activeTab === 'preferences' && (
            <PreferencesTab draft={draft} set={set} />
          )}
          {activeTab === 'tax' && (
            <TaxTab draft={draft} set={set} />
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.75rem', borderTop: '1px solid #1e2235', paddingTop: '1.25rem' }}>
            <button id="settings-reset" className="btn btn-secondary" onClick={handleReset}>
              <RotateCcw size={15} /> Reset Defaults
            </button>
            <button id="settings-save" className="btn btn-primary" onClick={handleSave}>
              <Save size={15} /> Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f1f5f9', margin: '0 0 0.25rem' }}>{title}</h2>
      {subtitle && <p style={{ fontSize: '0.8125rem', color: '#64748b', margin: 0 }}>{subtitle}</p>}
    </div>
  );
}

function CompanyTab({ draft, set }) {
  return (
    <div>
      <SectionTitle title="Company Information" subtitle="These details appear in generated PDF invoices." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
        <div className="form-group">
          <label className="form-label">Company Name</label>
          <input
            id="settings-company-name"
            className="form-input"
            value={draft.companyName}
            onChange={e => set('companyName', e.target.value)}
            placeholder="Your Company Name"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Tax Registration ID</label>
          <input
            id="settings-tax-id"
            className="form-input"
            value={draft.taxId}
            onChange={e => set('taxId', e.target.value)}
            placeholder="e.g. EG-123456789"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Business Address</label>
          <textarea
            id="settings-address"
            className="form-input"
            value={draft.address}
            onChange={e => set('address', e.target.value)}
            placeholder="Full business address"
            rows={3}
            style={{ resize: 'vertical', minHeight: '80px' }}
          />
        </div>
      </div>
    </div>
  );
}

function PreferencesTab({ draft, set }) {
  return (
    <div>
      <SectionTitle title="Preferences" subtitle="Customize currency and interface appearance." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
        <div className="form-group">
          <label className="form-label">Display Currency</label>
          <select
            id="settings-currency"
            className="form-input form-select"
            value={draft.currency}
            onChange={e => set('currency', e.target.value)}
          >
            {CURRENCIES.map(c => (
              <option key={c.code} value={c.code}>{c.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Application Theme</label>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
            {['dark', 'light'].map(theme => (
              <button
                key={theme}
                id={`settings-theme-${theme}`}
                onClick={() => set('theme', theme)}
                style={{
                  flex: 1,
                  padding: '0.875rem',
                  borderRadius: '0.75rem',
                  border: `2px solid ${draft.theme === theme ? '#6366f1' : '#2d3148'}`,
                  background: draft.theme === theme ? 'rgba(99,102,241,0.1)' : '#1a1d27',
                  color: draft.theme === theme ? '#a5b4fc' : '#64748b',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  transition: 'all 0.2s',
                  textTransform: 'capitalize',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
              >
                {theme === 'dark' ? '🌙' : '☀️'} {theme.charAt(0).toUpperCase() + theme.slice(1)} Mode
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TaxTab({ draft, set }) {
  return (
    <div>
      <SectionTitle title="Tax Configuration" subtitle="Default VAT/tax rate applied to new invoices." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
        <div className="form-group">
          <label className="form-label">Default Tax / VAT Rate (%)</label>
          <div style={{ position: 'relative' }}>
            <input
              id="settings-tax-rate"
              type="number"
              min="0"
              max="100"
              step="0.5"
              className="form-input"
              value={draft.taxRate}
              onChange={e => set('taxRate', parseFloat(e.target.value) || 0)}
              style={{ paddingRight: '3rem' }}
            />
            <span style={{
              position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)',
              color: '#6366f1', fontWeight: 700, fontSize: '0.9rem'
            }}>%</span>
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
            Currently: {draft.taxRate}% · This will be used as the default VAT in the invoice form.
          </span>
        </div>

        <div style={{
          background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
          borderRadius: '0.75rem', padding: '1rem'
        }}>
          <div style={{ fontSize: '0.8125rem', color: '#a5b4fc', fontWeight: 600, marginBottom: '0.375rem' }}>
            📋 Preview
          </div>
          <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
            On a subtotal of <strong style={{ color: '#f1f5f9' }}>10,000 {draft.currency}</strong>:
          </div>
          <div style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.25rem' }}>
            Tax = <strong style={{ color: '#34d399' }}>
              {(10000 * draft.taxRate / 100).toLocaleString()} {draft.currency}
            </strong> → Total = <strong style={{ color: '#818cf8' }}>
              {(10000 + 10000 * draft.taxRate / 100).toLocaleString()} {draft.currency}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}
