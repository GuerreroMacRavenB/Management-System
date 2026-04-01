import React, { useState, useEffect } from 'react';
import { MUNICIPALITIES, SAE_TYPES, REPORT_YEARS } from '../../utils/constants';

const INITIAL = {
  nameOfEstablishment: '', typeCode: '', noOfRooms: '', noOfEmployees: '',
  reportYear: 2026, region: 'Region III', province: 'Tarlac', municipality: '',
  contactNumber: '', email: '', address: '', latitude: '', longitude: '', notes: ''
};

export default function SAEForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || INITIAL);

  useEffect(() => {
    if (initial) setForm(initial);
  }, [initial]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="form-label">Name of Establishment <span className="text-red-500">*</span></label>
          <input
            className="form-input"
            value={form.nameOfEstablishment}
            onChange={e => set('nameOfEstablishment', e.target.value)}
            placeholder="Enter complete official name"
            required
          />
        </div>

        <div>
          <label className="form-label">Type Code <span className="text-red-500">*</span></label>
          <select className="form-select" value={form.typeCode} onChange={e => set('typeCode', e.target.value)} required>
            <option value="">Select Type</option>
            {SAE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div>
          <label className="form-label">Municipality <span className="text-red-500">*</span></label>
          <select className="form-select" value={form.municipality} onChange={e => set('municipality', e.target.value)} required>
            <option value="">Select Municipality</option>
            {MUNICIPALITIES.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div>
          <label className="form-label">No. of Rooms</label>
          <input
            className="form-input"
            type="number"
            min="0"
            value={form.noOfRooms}
            onChange={e => set('noOfRooms', e.target.value)}
            placeholder="0"
          />
        </div>

        <div>
          <label className="form-label">No. of Employees</label>
          <input
            className="form-input"
            type="number"
            min="0"
            value={form.noOfEmployees}
            onChange={e => set('noOfEmployees', e.target.value)}
            placeholder="0"
          />
        </div>

        <div>
          <label className="form-label">Report Year</label>
          <select className="form-select" value={form.reportYear} onChange={e => set('reportYear', Number(e.target.value))}>
            {REPORT_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <div>
          <label className="form-label">Contact Number</label>
          <input
            className="form-input"
            value={form.contactNumber}
            onChange={e => set('contactNumber', e.target.value)}
            placeholder="+63 xxx xxx xxxx"
          />
        </div>

        <div>
          <label className="form-label">Email</label>
          <input
            className="form-input"
            type="email"
            value={form.email}
            onChange={e => set('email', e.target.value)}
            placeholder="establishment@email.com"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="form-label">Address</label>
          <input
            className="form-input"
            value={form.address}
            onChange={e => set('address', e.target.value)}
            placeholder="Street, Barangay, Municipality, Province"
          />
        </div>

        <div>
          <label className="form-label">Latitude</label>
          <input
            className="form-input"
            type="number"
            step="any"
            value={form.latitude}
            onChange={e => set('latitude', e.target.value)}
            placeholder="15.4754"
          />
        </div>

        <div>
          <label className="form-label">Longitude</label>
          <input
            className="form-input"
            type="number"
            step="any"
            value={form.longitude}
            onChange={e => set('longitude', e.target.value)}
            placeholder="120.5965"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="form-label">Notes</label>
          <textarea
            className="form-input resize-none"
            rows={3}
            value={form.notes}
            onChange={e => set('notes', e.target.value)}
            placeholder="Additional notes or remarks..."
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1 justify-center" disabled={loading}>
          {loading ? <><div className="spinner w-4 h-4" /> Saving...</> : 'Save Record'}
        </button>
      </div>
    </form>
  );
}
