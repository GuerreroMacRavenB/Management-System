import React, { useState, useEffect } from 'react';
import { MUNICIPALITIES, STE_TYPES, REPORT_YEARS } from '../../utils/constants';

const INITIAL = {
  nameOfEnterprise: '', type: '', seatsUnit: '', totalEmployees: '',
  reportYear: 2026, region: 'Region III', provHuc: 'Tarlac', cityMun: '',
  subType: '', contactNumber: '', email: '', address: '', notes: ''
};

export default function STEForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || INITIAL);
  useEffect(() => { if (initial) setForm(initial); }, [initial]);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="form-label">Name of Enterprise <span className="text-red-500">*</span></label>
          <input className="form-input" value={form.nameOfEnterprise} onChange={e => set('nameOfEnterprise', e.target.value)} placeholder="Complete official name" required />
        </div>

        <div>
          <label className="form-label">Type <span className="text-red-500">*</span></label>
          <select className="form-select" value={form.type} onChange={e => set('type', e.target.value)} required>
            <option value="">Select Type</option>
            {STE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div>
          <label className="form-label">City/Municipality <span className="text-red-500">*</span></label>
          <select className="form-select" value={form.cityMun} onChange={e => set('cityMun', e.target.value)} required>
            <option value="">Select Municipality</option>
            {MUNICIPALITIES.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div>
          <label className="form-label">Seats / Units</label>
          <input className="form-input" type="number" min="0" value={form.seatsUnit} onChange={e => set('seatsUnit', e.target.value)} placeholder="0" />
        </div>

        <div>
          <label className="form-label">Total Employees</label>
          <input className="form-input" type="number" min="0" value={form.totalEmployees} onChange={e => set('totalEmployees', e.target.value)} placeholder="0" />
        </div>

        <div>
          <label className="form-label">Report Year</label>
          <select className="form-select" value={form.reportYear} onChange={e => set('reportYear', Number(e.target.value))}>
            {REPORT_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <div>
          <label className="form-label">Sub-type / Specialization</label>
          <input className="form-input" value={form.subType} onChange={e => set('subType', e.target.value)} placeholder="e.g. Travel Organizer, Fine Dining" />
        </div>

        <div>
          <label className="form-label">Contact Number</label>
          <input className="form-input" value={form.contactNumber} onChange={e => set('contactNumber', e.target.value)} placeholder="+63 xxx xxx xxxx" />
        </div>

        <div>
          <label className="form-label">Email</label>
          <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="enterprise@email.com" />
        </div>

        <div className="sm:col-span-2">
          <label className="form-label">Address</label>
          <input className="form-input" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Street, Barangay, Municipality" />
        </div>

        <div className="sm:col-span-2">
          <label className="form-label">Notes</label>
          <textarea className="form-input resize-none" rows={3} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Additional notes..." />
        </div>
      </div>

      <button type="submit" className="btn-primary w-full justify-center" disabled={loading}>
        {loading ? <><div className="spinner w-4 h-4" /> Saving...</> : 'Save Record'}
      </button>
    </form>
  );
}
