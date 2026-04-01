import React, { useState, useEffect, useRef } from 'react';
import {
  FiX, FiDownload, FiEdit2, FiMapPin, FiCalendar,
  FiUsers, FiHome, FiBriefcase, FiInfo, FiImage, FiLoader
} from 'react-icons/fi';
import { MdHotel, MdPark, MdBusiness } from 'react-icons/md';
import PDFDownloadButton from './PDFDownloadButton';
import { formatDate, getTypeLabel, getBadgeClass } from '../../utils/constants';
import api from '../../services/api';

const FIELD_MAPS = {
  sae: [
    { label: 'Establishment Name', key: 'nameOfEstablishment', wide: true },
    { label: 'Type', key: 'typeCode', badge: true },
    { label: 'Municipality', key: 'municipality', icon: FiMapPin },
    { label: 'Address', key: 'address', wide: true },
    { label: 'No. of Rooms', key: 'noOfRooms', icon: FiHome },
    { label: 'No. of Employees', key: 'noOfEmployees', icon: FiUsers },
    { label: 'Report Year', key: 'reportYear', icon: FiCalendar },
    { label: 'Contact', key: 'contactNumber' },
    { label: 'Email', key: 'email' },
    { label: 'Notes', key: 'notes', wide: true, multiline: true },
  ],
  sta: [
    { label: 'Attraction Name', key: 'taName', wide: true },
    { label: 'Type', key: 'typeCode', badge: true, transform: getTypeLabel },
    { label: 'Municipality', key: 'cityMun', icon: FiMapPin },
    { label: 'Year Established', key: 'yearEst', icon: FiCalendar },
    { label: 'Report Year', key: 'reportYear', icon: FiCalendar },
    { label: 'Employees', key: 'noOfEmployees', icon: FiUsers },
    { label: 'Dev. Level', key: 'devtLvl', badge: true },
    { label: 'Management', key: 'mgt' },
    { label: 'Online', key: 'onlineConnectivity' },
    { label: 'Entry Fee', key: 'entryFee', prefix: '₱' },
    { label: 'Visitors/Year', key: 'visitorsPerYear', format: 'number' },
    { label: 'Description', key: 'description', wide: true, multiline: true },
  ],
  ste: [
    { label: 'Enterprise Name', key: 'nameOfEnterprise', wide: true },
    { label: 'Type', key: 'type', badge: true },
    { label: 'Municipality', key: 'cityMun', icon: FiMapPin },
    { label: 'Sub-type', key: 'subType' },
    { label: 'Seats / Units', key: 'seatsUnit' },
    { label: 'Total Employees', key: 'totalEmployees', icon: FiUsers },
    { label: 'Report Year', key: 'reportYear', icon: FiCalendar },
    { label: 'Contact', key: 'contactNumber' },
    { label: 'Email', key: 'email' },
    { label: 'Address', key: 'address', wide: true },
    { label: 'Notes', key: 'notes', wide: true, multiline: true },
  ],
};

const TYPE_ICONS = { sae: MdHotel, sta: MdPark, ste: MdBusiness };
const TYPE_LABELS = { sae: 'Accommodation Establishment', sta: 'Tourist Attraction', ste: 'Tourism Enterprise' };

function FieldValue({ field, record }) {
  let value = record[field.key];
  if (value === null || value === undefined || value === '') return <span className="text-gray-300 italic text-xs">—</span>;
  if (field.transform) value = field.transform(value);
  if (field.format === 'number') value = Number(value).toLocaleString();
  if (field.prefix) value = field.prefix + value;

  if (field.badge) {
    return <span className={getBadgeClass(record[field.key])}>{value}</span>;
  }
  if (field.multiline) {
    return <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{value}</p>;
  }
  return <span className="text-sm font-semibold text-gray-800">{value}</span>;
}

export default function RecordDetailModal({ isOpen, onClose, type, record, onEdit }) {
  const [tab, setTab] = useState('details');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const iframeRef = useRef(null);

  const Icon = TYPE_ICONS[type] || FiInfo;
  const fields = FIELD_MAPS[type] || [];

  // Load PDF preview HTML when switching to preview tab
  useEffect(() => {
    if (tab !== 'preview' || !record?._id || previewHtml) return;
    setPreviewLoading(true);
    api.get(`/export/html/${type}/${record._id}`, {
      responseType: 'text',
      transformResponse: [(d) => d],
    })
      .then(r => { setPreviewHtml(r.data); })
      .catch(() => setPreviewHtml('<p style="padding:40px;color:#999;text-align:center">Preview unavailable</p>'))
      .finally(() => setPreviewLoading(false));
  }, [tab, type, record, previewHtml]);

  // Reset preview when record changes
  useEffect(() => { setPreviewHtml(''); setTab('details'); }, [record?._id]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen || !record) return null;

  const recordName = record.nameOfEstablishment || record.taName || record.nameOfEnterprise || 'Record';
  const attractionCode = `${type.toUpperCase()}-${record.reportYear || 2026}-${String(record._id).slice(-6).toUpperCase()}`;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-content mx-4 max-w-4xl flex flex-col" style={{ maxHeight: '92vh' }}>

        {/* Header */}
        <div
          className="flex items-center gap-4 px-6 py-4 rounded-t-2xl flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #065f46 0%, #047857 60%, #059669 100%)' }}
        >
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
            <Icon className="text-white text-xl" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-0.5">
              {TYPE_LABELS[type]}
            </p>
            <h2 className="text-white font-bold text-lg leading-tight truncate">{recordName}</h2>
            <p className="text-emerald-300 text-xs mt-0.5 font-mono">{attractionCode}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <PDFDownloadButton type={type} record={record} size="sm" />
            {onEdit && (
              <button
                onClick={() => { onClose(); onEdit(record); }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-white/15 hover:bg-white/25 text-white transition-all"
              >
                <FiEdit2 /> Edit
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/25 flex items-center justify-center text-white/70 hover:text-white transition-all"
            >
              <FiX />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-6 flex-shrink-0 bg-white">
          {['details', 'preview'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-semibold capitalize border-b-2 transition-colors -mb-px ${
                tab === t
                  ? 'border-emerald-500 text-emerald-700'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              {t === 'details' ? '📋 Record Details' : '📄 PDF Preview'}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">

          {/* ── DETAILS TAB ── */}
          {tab === 'details' && (
            <div className="p-6 space-y-5">

              {/* Image + Code row */}
              <div className="flex gap-4">
                {/* Image */}
                <div className="w-40 flex-shrink-0">
                  {record.imageUrl ? (
                    <img
                      src={record.imageUrl}
                      alt="Record"
                      className="w-40 h-28 object-cover rounded-xl border-2 border-emerald-100 shadow-sm"
                      onError={e => { e.target.outerHTML = `<div class="w-40 h-28 bg-gray-100 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-400 text-xs">No Image</div>`; }}
                    />
                  ) : (
                    <div className="w-40 h-28 bg-emerald-50 rounded-xl border-2 border-dashed border-emerald-200 flex flex-col items-center justify-center gap-1 text-emerald-400">
                      <FiImage className="text-xl" />
                      <span className="text-xs">No Image</span>
                    </div>
                  )}
                </div>

                {/* ID codes + meta */}
                <div className="flex-1 grid grid-cols-2 gap-3">
                  <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
                    <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wide mb-1">Attraction Code</p>
                    <p className="font-mono font-bold text-emerald-800 text-sm">{attractionCode}</p>
                  </div>
                  <div className="bg-amber-50 rounded-xl p-3 border border-amber-100">
                    <p className="text-xs text-amber-600 font-semibold uppercase tracking-wide mb-1">Attraction I.D.</p>
                    <p className="font-mono font-bold text-amber-800 text-sm">
                      {type.toUpperCase()}-{String(record._id).slice(-4).toUpperCase()}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide mb-1">Submitted By</p>
                    <p className="text-sm font-semibold text-gray-700">{record.submittedBy?.name || '—'}</p>
                    <p className="text-xs text-gray-400">{record.submittedBy?.email || ''}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide mb-1">Date Added</p>
                    <p className="text-sm font-semibold text-gray-700">{formatDate(record.createdAt)}</p>
                    <p className="text-xs text-gray-400">Updated: {formatDate(record.updatedAt)}</p>
                  </div>
                </div>
              </div>

              {/* Fields grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                {fields.map(field => (
                  <div key={field.key} className={field.wide ? 'col-span-2' : ''}>
                    <div className="flex items-center gap-1.5 mb-1">
                      {field.icon && <field.icon className="text-emerald-500 text-xs" />}
                      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                        {field.label}
                      </span>
                    </div>
                    <FieldValue field={field} record={record} />
                  </div>
                ))}
              </div>

              {/* Download CTA */}
              <div className="mt-4 p-4 bg-gradient-to-r from-emerald-50 to-amber-50 rounded-2xl border border-emerald-100 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-gray-700">Export this record as PDF</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Matches the official Tarlac Tourism Office document template
                  </p>
                </div>
                <PDFDownloadButton type={type} record={record} />
              </div>
            </div>
          )}

          {/* ── PREVIEW TAB ── */}
          {tab === 'preview' && (
            <div className="relative" style={{ height: '600px' }}>
              {previewLoading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gray-50">
                  <div className="spinner w-8 h-8" />
                  <p className="text-sm text-gray-400">Loading PDF preview…</p>
                </div>
              ) : previewHtml ? (
                <>
                  {/* Top bar */}
                  <div className="flex items-center justify-between px-4 py-2.5 bg-gray-100 border-b border-gray-200">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
                      <span className="ml-2 font-mono">PDF Preview — A4 Layout</span>
                    </div>
                    <PDFDownloadButton type={type} record={record} size="sm" />
                  </div>
                  <iframe
                    ref={iframeRef}
                    srcDoc={previewHtml}
                    title="PDF Preview"
                    className="w-full border-0"
                    style={{ height: 'calc(100% - 44px)' }}
                    sandbox="allow-same-origin"
                  />
                </>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                  Preview not available
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
