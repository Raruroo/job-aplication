import React, { useState, useEffect } from 'react';

const generateId = () => `${Date.now()}-${Math.floor(Math.random() * 1000000)}`;

// props:
// - initialCvs: array of cvs
// - onChange: callback(updatedCvs)
// - selectableOnly: if true, don't allow add/delete (used when viewing snapshot) - default false
const CVManager = ({ initialCvs = [], onChange = () => {}, selectableOnly = false, selectedIds = [] }) => {
  const [cvs, setCvs] = useState(initialCvs || []);
  const [label, setLabel] = useState('');
  const [link, setLink] = useState('');
  const [selected, setSelected] = useState(() => new Set(selectedIds || []));

  useEffect(() => {
    // normalize ids to strings to avoid type mismatch
    const normalized = (initialCvs || []).map(c => ({ ...c, id: String(c.id) }));
    setCvs(normalized);
  }, [initialCvs]);

  // Always emit current cvs and selected ids when cvs change
  useEffect(() => {
    onChange(cvs, Array.from(selected));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cvs]);

  // Emit when selection changes
  useEffect(() => {
    onChange(cvs, Array.from(selected));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  // Update internal selection if parent controlled selectedIds changes
  useEffect(() => {
    if (Array.isArray(selectedIds)) {
      setSelected(new Set(selectedIds));
    }
  }, [selectedIds]);

  const handleAddLink = () => {
    if (!link) return alert('Please provide a link');
    const newItem = { id: String(generateId()), type: 'link', label: label || 'Link', value: link, uploadedAt: new Date().toISOString() };
    setCvs([newItem, ...cvs]);
    setLabel('');
    setLink('');
  };

  const handleUploadImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const newItem = { id: String(generateId()), type: 'image', label: label || file.name, value: dataUrl, uploadedAt: new Date().toISOString() };
      setCvs([newItem, ...cvs]);
      setLabel('');
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this CV item?')) return;
    const sid = String(id);
    setCvs(cvs.filter(c => String(c.id) !== sid));
    const ns = new Set(selected);
    ns.delete(sid);
    setSelected(ns);
  };

  const toggleSelect = (id) => {
    const sid = String(id);
    const ns = new Set(selected);
    if (ns.has(sid)) ns.delete(sid); else ns.add(sid);
    setSelected(ns);
  };

  const handleLabelChange = (id, newLabel) => {
    const sid = String(id);
    setCvs(cvs.map(c => (String(c.id) === sid ? { ...c, label: newLabel } : c)));
  };

  return (
    <div className="space-y-3">
      {!selectableOnly && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end">
          <input className="px-3 py-2 border rounded" placeholder="Label (optional)" value={label} onChange={e => setLabel(e.target.value)} />
          <input className="px-3 py-2 border rounded" placeholder="https://example.com/cv" value={link} onChange={e => setLink(e.target.value)} />
          <div className="flex gap-2">
            <button className="px-3 py-2 bg-blue-600 text-white rounded" onClick={handleAddLink}>Add Link</button>
            <label className="px-3 py-2 bg-green-600 text-white rounded cursor-pointer">
              Upload Image
              <input type="file" accept="image/*" onChange={handleUploadImage} className="hidden" />
            </label>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {cvs.length === 0 && <p className="text-sm text-gray-500">No CV items yet.</p>}
        {cvs.map(item => (
          <div key={String(item.id)} className="flex items-center justify-between bg-white dark:bg-gray-800 p-2 rounded shadow-sm">
            <div className="flex items-center gap-3">
              <input type="checkbox" checked={selected.has(String(item.id))} onChange={() => toggleSelect(item.id)} />
              <div>
                <input className="text-sm font-medium bg-transparent border-b pb-0" value={item.label} onChange={(e) => handleLabelChange(item.id, e.target.value)} />
                <div className="text-xs text-gray-500 truncate max-w-xs">
                  {item.type === 'link' ? (
                    <a href={item.value} target="_blank" rel="noreferrer" className="text-blue-600">{item.value}</a>
                  ) : (
                    <span>Image uploaded</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!selectableOnly && (
                <button className="text-sm text-red-600" onClick={() => handleDelete(item.id)}>Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="text-xs text-gray-400">Select 1 or more CV items to attach to the application.</div>
    </div>
  );
};

export default CVManager;
