import React, { useState, useRef, useCallback } from 'react';
import { FiUpload, FiImage, FiCheckCircle, FiAlertCircle, FiX, FiCamera } from 'react-icons/fi';
import { MdHotel, MdPark, MdBusiness } from 'react-icons/md';
import toast from 'react-hot-toast';
import api from '../services/api';
import Modal from '../components/common/Modal';
import SAEForm from '../components/forms/SAEForm';
import STAForm from '../components/forms/STAForm';
import STEForm from '../components/forms/STEForm';

const FORM_TYPES = [
  { id: 'sae', label: 'Accommodation (SAE)', icon: MdHotel, color: 'emerald', desc: 'Hotels, Resorts, Inns' },
  { id: 'sta', label: 'Tourist Attractions (STA)', icon: MdPark, color: 'emerald', desc: 'Parks, Monuments, Sites' },
  { id: 'ste', label: 'Tourism Enterprises (STE)', icon: MdBusiness, color: 'gold', desc: 'Travel Agencies, Restaurants' }
];

export default function UploadPage() {
  const [formType, setFormType] = useState('sae');
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [ocrText, setOcrText] = useState('');
  const [parsed, setParsed] = useState({});
  const [ocrDone, setOcrDone] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const processFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (JPG, PNG, etc.)');
      return;
    }
    // Preview
    const reader = new FileReader();
    reader.onload = e => setImagePreview(e.target.result);
    reader.readAsDataURL(file);

    // Upload & OCR
    setUploading(true);
    setOcrDone(false);
    setOcrText('');
    setParsed({});
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await api.post('/ocr/extract', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImageUrl(data.imageUrl || '');
      setOcrText(data.extractedText || '');
      setParsed(data.parsed || {});
      setOcrDone(true);
      if (data.ocrAvailable && data.extractedText) {
        toast.success('Text extracted! Review and fill in the form below.');
      } else {
        toast('Image uploaded. Fill in the form fields manually.', { icon: 'ℹ️' });
      }
    } catch (err) {
      toast.error('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    processFile(file);
  }, []);

  const handleDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const handleDragLeave = () => setDragging(false);

  const clearImage = () => {
    setImagePreview(null);
    setImageUrl('');
    setOcrText('');
    setParsed({});
    setOcrDone(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const getInitial = () => {
    const base = { imageUrl };
    if (formType === 'sae') {
      return {
        nameOfEstablishment: parsed.name || '',
        noOfRooms: parsed.noOfRooms || '',
        noOfEmployees: parsed.noOfEmployees || '',
        reportYear: parsed.reportYear || 2026,
        municipality: parsed.municipality || '',
        region: 'Region III', province: 'Tarlac',
        typeCode: '', contactNumber: '', email: '', address: '', notes: '',
        ...base
      };
    }
    if (formType === 'sta') {
      return {
        taName: parsed.name || '',
        noOfEmployees: parsed.noOfEmployees || '',
        reportYear: parsed.reportYear || 2026,
        cityMun: parsed.municipality || '',
        region: 'Region III', provHuc: 'Tarlac',
        typeCode: '', yearEst: '', devtLvl: 'Developed',
        onlineConnectivity: 'N/A', description: '',
        ...base
      };
    }
    return {
      nameOfEnterprise: parsed.name || '',
      totalEmployees: parsed.noOfEmployees || '',
      reportYear: parsed.reportYear || 2026,
      cityMun: parsed.municipality || '',
      region: 'Region III', provHuc: 'Tarlac',
      type: '', seatsUnit: '', notes: '',
      ...base
    };
  };

  const handleSave = async (form) => {
    setSaving(true);
    try {
      const endpoint = { sae: '/sae', sta: '/sta', ste: '/ste' }[formType];
      await api.post(endpoint, { ...form, imageUrl });
      toast.success('Record saved successfully!');
      setModal(false);
      clearImage();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="page-title">Image Upload & OCR</h1>
        <p className="page-subtitle">Upload a photo or scanned document to extract data automatically</p>
      </div>

      {/* Form Type Selection */}
      <div>
        <p className="form-label mb-3">Select Data Category</p>
        <div className="grid grid-cols-3 gap-3">
          {FORM_TYPES.map(ft => (
            <button
              key={ft.id}
              onClick={() => setFormType(ft.id)}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all text-center ${
                formType === ft.id
                  ? 'border-emerald-500 bg-emerald-50 shadow-md'
                  : 'border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/50'
              }`}
            >
              <ft.icon className={`text-2xl ${formType === ft.id ? 'text-emerald-600' : 'text-gray-400'}`} />
              <div>
                <p className={`text-xs font-semibold ${formType === ft.id ? 'text-emerald-700' : 'text-gray-600'}`}>
                  {ft.label.split(' ')[0]}
                </p>
                <p className="text-xs text-gray-400">{ft.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Upload Zone */}
      <div>
        {!imagePreview ? (
          <div
            className={`upload-zone ${dragging ? 'dragging' : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => processFile(e.target.files[0])}
            />
            {uploading ? (
              <div>
                <div className="spinner w-10 h-10 mx-auto mb-3" />
                <p className="text-emerald-700 font-medium">Processing image...</p>
                <p className="text-sm text-gray-400 mt-1">Extracting text with OCR</p>
              </div>
            ) : (
              <div>
                <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FiUpload className="text-emerald-500 text-2xl" />
                </div>
                <p className="text-emerald-800 font-semibold mb-1">Drop image here or click to browse</p>
                <p className="text-sm text-gray-400">Supports JPG, PNG, GIF, WebP · Max 10MB</p>
                <p className="text-xs text-emerald-600 mt-3 bg-emerald-100 inline-block px-3 py-1 rounded-full">
                  <FiCamera className="inline mr-1" /> OCR will auto-extract text
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="card p-4">
            <div className="flex items-start gap-4">
              <div className="relative flex-shrink-0">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-32 h-32 object-cover rounded-xl border-2 border-emerald-200"
                />
                <button
                  onClick={clearImage}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600"
                >
                  <FiX />
                </button>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  {ocrDone
                    ? <FiCheckCircle className="text-emerald-500" />
                    : uploading ? <div className="spinner w-4 h-4" /> : <FiImage className="text-gray-400" />
                  }
                  <span className="text-sm font-semibold text-gray-700">
                    {uploading ? 'Processing...' : ocrDone ? 'Image processed' : 'Image ready'}
                  </span>
                </div>

                {ocrText && (
                  <div className="bg-gray-50 rounded-xl p-3 mb-3 max-h-28 overflow-y-auto">
                    <p className="text-xs text-gray-400 mb-1 font-semibold uppercase tracking-wide">Extracted Text</p>
                    <p className="text-xs text-gray-600 whitespace-pre-line leading-relaxed">{ocrText.slice(0, 400)}{ocrText.length > 400 ? '...' : ''}</p>
                  </div>
                )}

                {Object.keys(parsed).length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(parsed).map(([k, v]) => (
                      <span key={k} className="badge-green text-xs">
                        {k}: <strong>{String(v)}</strong>
                      </span>
                    ))}
                  </div>
                )}

                {!ocrText && ocrDone && (
                  <div className="flex items-center gap-2 text-amber-600 text-xs">
                    <FiAlertCircle />
                    <span>No text extracted. Please fill in the form manually.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Button */}
      <button
        className="btn-gold w-full justify-center py-3 text-base"
        onClick={() => setModal(true)}
        disabled={uploading}
      >
        <FiImage /> Fill in {FORM_TYPES.find(f => f.id === formType)?.label} Form
      </button>

      {/* Instructions */}
      <div className="card bg-emerald-50 border-emerald-200">
        <h4 className="text-sm font-semibold text-emerald-800 mb-2">How it works</h4>
        <ol className="text-xs text-emerald-700 space-y-1.5 list-decimal list-inside">
          <li>Select the data category (SAE, STA, or STE)</li>
          <li>Upload a photo of a form, document, or establishment</li>
          <li>OCR automatically extracts text and pre-fills fields</li>
          <li>Review and edit the extracted data in the form</li>
          <li>Save the record to the database</li>
        </ol>
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={modal}
        onClose={() => setModal(false)}
        title={`Add ${FORM_TYPES.find(f => f.id === formType)?.label} Record`}
        size="lg"
      >
        {imagePreview && (
          <div className="mb-4 flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
            <img src={imagePreview} alt="Reference" className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-emerald-700">Reference Image Attached</p>
              <p className="text-xs text-gray-400">Pre-filled fields from OCR extraction. Please verify all data.</p>
            </div>
          </div>
        )}
        {formType === 'sae' && <SAEForm initial={getInitial()} onSubmit={handleSave} loading={saving} />}
        {formType === 'sta' && <STAForm initial={getInitial()} onSubmit={handleSave} loading={saving} />}
        {formType === 'ste' && <STEForm initial={getInitial()} onSubmit={handleSave} loading={saving} />}
      </Modal>
    </div>
  );
}
