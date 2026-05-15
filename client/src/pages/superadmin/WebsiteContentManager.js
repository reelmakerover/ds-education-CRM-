import React, { useState, useEffect } from 'react';
import { FiSave, FiLayout, FiInfo, FiPhone, FiMapPin, FiMail, FiGlobe } from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function WebsiteContentManager() {
  const [settings, setSettings] = useState({
    hero_title: "Shape Your Future with India's Best Commerce Coaching",
    hero_subtitle: "D's Education provides results-driven coaching for 11th, 12th, BCom, BBA, CA, CMA, and CS with a focus on conceptual clarity and success.",
    contact_email: "info@dseducation.in",
    contact_phone: "+91 98765 43210",
    contact_address: "D's Education Centre, Main Market, Jaipur, Rajasthan 302001",
    stat_students: "5000",
    stat_selections: "1500",
    stat_experience: "15"
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/settings').then(r => {
      if (Object.keys(r.data).length > 0) {
        setSettings(prev => ({ ...prev, ...r.data }));
      }
    }).finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (key, value) => {
    setSaving(true);
    try {
      await api.post('/settings', { key, value });
      toast.success(`${key.replace('_', ' ')} updated!`);
    } catch (err) {
      toast.error(`Failed to update ${key}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const promises = Object.entries(settings).map(([key, value]) => 
        api.post('/settings', { key, value })
      );
      await Promise.all(promises);
      toast.success('All settings saved successfully!');
    } catch (err) {
      toast.error('Failed to save some settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading settings...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Website Content Manager</h1>
          <p className="text-slate-500">Manage the text and contact information displayed on your public website.</p>
        </div>
        <button onClick={handleSaveAll} disabled={saving} className="btn-primary flex items-center gap-2">
          <FiSave /> {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      <div className="space-y-6">
        {/* Hero Section */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <FiLayout className="text-primary-500" /> Hero Section
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Main Hero Title</label>
              <textarea 
                name="hero_title" 
                value={settings.hero_title} 
                onChange={handleChange}
                className="input w-full min-h-[80px]" 
                placeholder="Main heading on homepage"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hero Subtitle</label>
              <textarea 
                name="hero_subtitle" 
                value={settings.hero_subtitle} 
                onChange={handleChange}
                className="input w-full min-h-[80px]" 
                placeholder="Description text below title"
              />
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <FiInfo className="text-gold-500" /> Key Statistics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Total Students</label>
              <input 
                type="text" name="stat_students" 
                value={settings.stat_students} 
                onChange={handleChange}
                className="input w-full" 
                placeholder="e.g. 5000+"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">CA/CMA Selections</label>
              <input 
                type="text" name="stat_selections" 
                value={settings.stat_selections} 
                onChange={handleChange}
                className="input w-full" 
                placeholder="e.g. 1500+"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Years Experience</label>
              <input 
                type="text" name="stat_experience" 
                value={settings.stat_experience} 
                onChange={handleChange}
                className="input w-full" 
                placeholder="e.g. 15+"
              />
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <FiGlobe className="text-emerald-500" /> Contact Details
          </h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                  <FiMail className="text-slate-400" /> Email Address
                </label>
                <input 
                  type="email" name="contact_email" 
                  value={settings.contact_email} 
                  onChange={handleChange}
                  className="input w-full" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                  <FiPhone className="text-slate-400" /> Phone Number
                </label>
                <input 
                  type="text" name="contact_phone" 
                  value={settings.contact_phone} 
                  onChange={handleChange}
                  className="input w-full" 
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                <FiMapPin className="text-slate-400" /> Office Address
              </label>
              <input 
                type="text" name="contact_address" 
                value={settings.contact_address} 
                onChange={handleChange}
                className="input w-full" 
              />
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3 items-start">
          <FiInfo className="text-blue-500 mt-0.5" />
          <p className="text-xs text-blue-700">
            Changes made here will reflect instantly on the public website. Make sure to double-check the information before saving.
          </p>
        </div>
      </div>
    </div>
  );
}
