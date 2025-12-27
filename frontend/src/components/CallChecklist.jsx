import { useState, useEffect } from 'react';

const CHECKLIST_FIELDS = [
  { id: 'firstName', label: 'First Name', category: 'contact', required: true },
  { id: 'lastName', label: 'Last Name', category: 'contact', required: true },
  { id: 'phone', label: 'Phone Number', category: 'contact', required: true },
  { id: 'email', label: 'Email Address', category: 'contact', required: true },
  { id: 'preferredContact', label: 'Preferred Contact', category: 'contact', required: false, type: 'select', options: ['Call', 'Text', 'Email'] },
  { id: 'leadSource', label: 'How They Heard About Us', category: 'contact', required: false, type: 'select', options: ['Google', 'Apartments.com', 'Drive By', 'Referral', 'Social Media', 'Other'] },
  
  { id: 'desiredFloorPlan', label: 'Desired Floor Plan', category: 'preferences', required: false },
  { id: 'bedrooms', label: 'Number of Bedrooms', category: 'preferences', required: true, type: 'number' },
  { id: 'bathrooms', label: 'Number of Bathrooms', category: 'preferences', required: false, type: 'number' },
  { id: 'budget', label: 'Max Budget', category: 'preferences', required: true },
  { id: 'moveInDate', label: 'Move-In Date', category: 'preferences', required: true },
  { id: 'moveInFlexible', label: 'Move-In Flexible?', category: 'preferences', required: false, type: 'select', options: ['Yes', 'No', 'Somewhat'] },
  { id: 'leaseTerm', label: 'Lease Term (months)', category: 'preferences', required: false, type: 'select', options: ['6', '9', '12', '15', '18'] },
  { id: 'hasPets', label: 'Has Pets?', category: 'preferences', required: false, type: 'select', options: ['Yes', 'No'] },
  { id: 'petDetails', label: 'Pet Details', category: 'preferences', required: false },
  { id: 'occupants', label: 'Number of Occupants', category: 'preferences', required: false, type: 'number' },
  
  { id: 'hasTouredBefore', label: 'Toured Before?', category: 'leadStatus', required: false, type: 'select', options: ['Yes', 'No'] },
  { id: 'hasApplied', label: 'Applied or Shopping?', category: 'leadStatus', required: false, type: 'select', options: ['Applied', 'Shopping', 'Deciding'] },
  { id: 'leadTemperature', label: 'Lead Temperature', category: 'leadStatus', required: false, type: 'select', options: ['Hot', 'Warm', 'Cold'] },
  
  { id: 'decisionFactors', label: 'Key Decision Factors', category: 'notes', required: false },
  { id: 'dealBreakers', label: 'Deal Breakers', category: 'notes', required: false }
];

export default function CallChecklist({ checklistData, onUpdate, isCallActive }) {
  const [data, setData] = useState(checklistData || {});
  const [editingField, setEditingField] = useState(null);

  useEffect(() => {
    setData(checklistData || {});
  }, [checklistData]);

  const handleFieldChange = (fieldId, value) => {
    const newData = { ...data, [fieldId]: value };
    setData(newData);
    onUpdate(newData);
  };

  const handleBlur = () => {
    setEditingField(null);
  };

  const requiredFields = CHECKLIST_FIELDS.filter(f => f.required);
  const completedRequired = requiredFields.filter(f => data[f.id] && data[f.id].toString().trim() !== '').length;
  const progressPercent = Math.round((completedRequired / requiredFields.length) * 100);

  const renderField = (field) => {
    const value = data[field.id] || '';
    const isCompleted = value && value.toString().trim() !== '';
    const isEditing = editingField === field.id;

    return (
      <div key={field.id} className="flex items-start gap-2 py-2 px-3 hover:bg-gray-50 rounded">
        <div className="mt-1">
          {isCompleted ? (
            <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          ) : (
            <div className="w-5 h-5 border-2 border-gray-300 rounded-full"></div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          
          {field.type === 'select' ? (
            <select
              value={value}
              onChange={(e) => handleFieldChange(field.id, e.target.value)}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={!isCallActive}
            >
              <option value="">Select...</option>
              {field.options.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          ) : field.type === 'number' ? (
            <input
              type="number"
              value={value}
              onChange={(e) => handleFieldChange(field.id, e.target.value)}
              onFocus={() => setEditingField(field.id)}
              onBlur={handleBlur}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder={isEditing || isCompleted ? '' : 'Will auto-fill...'}
              disabled={!isCallActive}
            />
          ) : (
            <input
              type="text"
              value={value}
              onChange={(e) => handleFieldChange(field.id, e.target.value)}
              onFocus={() => setEditingField(field.id)}
              onBlur={handleBlur}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder={isEditing || isCompleted ? '' : 'Will auto-fill...'}
              disabled={!isCallActive}
            />
          )}
        </div>
      </div>
    );
  };

  const categories = [
    { id: 'contact', label: 'Contact Info', icon: '👤' },
    { id: 'preferences', label: 'Apartment Preferences', icon: '🏠' },
    { id: 'leadStatus', label: 'Lead Status', icon: '📊' },
    { id: 'notes', label: 'Notes', icon: '📝' }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Call Checklist</h3>
        
        <div className="mb-2">
          <div className="flex justify-between items-center text-xs text-gray-600 mb-1">
            <span>Script Completion</span>
            <span className="font-medium">{completedRequired} of {requiredFields.length} required</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {categories.map(category => {
          const fieldsInCategory = CHECKLIST_FIELDS.filter(f => f.category === category.id);
          return (
            <div key={category.id}>
              <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <span>{category.icon}</span>
                <span>{category.label}</span>
              </h4>
              <div className="space-y-1">
                {fieldsInCategory.map(renderField)}
              </div>
            </div>
          );
        })}
      </div>

      {!isCallActive && (
        <div className="p-3 bg-yellow-50 border-t border-yellow-200 text-xs text-yellow-800">
          ⚠️ Start a live call to enable checklist auto-fill
        </div>
      )}
    </div>
  );
}
