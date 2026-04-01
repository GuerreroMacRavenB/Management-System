import React, { useState, useEffect } from 'react';
import { MUNICIPALITIES, STA_TYPES, DEVT_LEVELS, REPORT_YEARS } from '../../utils/constants';

const INITIAL = {
  taName: '', typeCode: '', yearEst: '', region: 'Region III', provHuc: 'Tarlac',
  cityMun: '', reportYear: 2026, noOfEmployees: '', noOfFemaleEmployees: '',
  latitude: '', longitude: '', altitudeM: '', taCategory: '',
  ntdpCategory: '', devtLvl: 'Developed', mgt: '', onlineConnectivity: 'N/A',
  description: '', entryFee: '', visitorsPerYear: ''
};

const MGT_OPTIONS = ['LGU', 'Private', 'National Government', 'Community-Based', 'Mixed', 'Others'];
const ONLINE_OPTIONS = ['Yes', 'No', 'N/A'];

export default function STAForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || INITIAL);

  useEffect(() => { if (initial) setForm(initial); }, [initial]);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="form-label">Tourist Attraction Name <span className="text-red-500">*</span></label>
          <input className="form-input" value={form.taName} onChange={e => set('taName', e.target.value)} placeholder="Complete official name" required />
        </div>

        <div>
          <label className="form-label">Type Code <span className="text-red-500">*</span></label>
          <select className="form-select" value={form.typeCode} onChange={e => set('typeCode', e.target.value)} required>
            <option value="">Select Type</option>
            {STA_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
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
          <label className="form-label">Year Established</label>
          <input className="form-input" type="number" min="1800" max="2026" value={form.yearEst} onChange={e => set('yearEst', e.target.value)} placeholder="e.g. 1995" />
        </div>

        <div>
          <label className="form-label">Report Year</label>
          <select className="form-select" value={form.reportYear} onChange={e => set('reportYear', Number(e.target.value))}>
            {REPORT_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <div>
          <label className="form-label">No. of Employees</label>
          <input className="form-input" type="number" min="0" value={form.noOfEmployees} onChange={e => set('noOfEmployees', e.target.value)} placeholder="0" />
        </div>

        <div>
          <label className="form-label">No. of Female Employees</label>
          <input className="form-input" type="number" min="0" value={form.noOfFemaleEmployees} onChange={e => set('noOfFemaleEmployees', e.target.value)} placeholder="0" />
        </div>

        <div>
          <label className="form-label">Latitude</label>
          <input className="form-input" type="number" step="any" value={form.latitude} onChange={e => set('latitude', e.target.value)} placeholder="15.4754" />
        </div>

        <div>
          <label className="form-label">Longitude</label>
          <input className="form-input" type="number" step="any" value={form.longitude} onChange={e => set('longitude', e.target.value)} placeholder="120.5965" />
        </div>

        <div>
          <label className="form-label">Altitude (m)</label>
          <input className="form-input" type="number" min="0" value={form.altitudeM} onChange={e => set('altitudeM', e.target.value)} placeholder="0" />
        </div>

        <div>
          <label className="form-label">Development Level</label>
          <select className="form-select" value={form.devtLvl} onChange={e => set('devtLvl', e.target.value)}>
            {DEVT_LEVELS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div>
          <label className="form-label">Management</label>
          <select className="form-select" value={form.mgt} onChange={e => set('mgt', e.target.value)}>
            <option value="">Select Management</option>
            {MGT_OPTIONS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div>
          <label className="form-label">Online Connectivity</label>
          <select className="form-select" value={form.onlineConnectivity} onChange={e => set('onlineConnectivity', e.target.value)}>
            {ONLINE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>

        <div>
          <label className="form-label">Entry Fee (₱)</label>
          <input className="form-input" type="number" min="0" value={form.entryFee} onChange={e => set('entryFee', e.target.value)} placeholder="0" />
        </div>

        <div>
          <label className="form-label">Visitors Per Year</label>
          <input className="form-input" type="number" min="0" value={form.visitorsPerYear} onChange={e => set('visitorsPerYear', e.target.value)} placeholder="0" />
        </div>

        <div className="sm:col-span-2">
          <label className="form-label">Description</label>
          <textarea className="form-input resize-none" rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief description, unique features, significance..." />
        </div>
      </div>

      <button type="submit" className="btn-primary w-full justify-center" disabled={loading}>
        {loading ? <><div className="spinner w-4 h-4" /> Saving...</> : 'Save Record'}
      </button>
    </form>
  );
}
