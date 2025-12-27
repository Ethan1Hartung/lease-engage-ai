export default function AfterCallSummary({ checklistData, objections, transcript, onClose, onSaveToDatabase }) {
  const formatChecklistData = () => {
    if (!checklistData) return {};
    
    const categories = {
      contact: [],
      preferences: [],
      leadStatus: [],
      notes: []
    };

    const fieldLabels = {
      firstName: 'First Name',
      lastName: 'Last Name',
      phone: 'Phone',
      email: 'Email',
      preferredContact: 'Preferred Contact',
      leadSource: 'Lead Source',
      desiredFloorPlan: 'Desired Floor Plan',
      bedrooms: 'Bedrooms',
      bathrooms: 'Bathrooms',
      budget: 'Budget',
      moveInDate: 'Move-In Date',
      moveInFlexible: 'Move-In Flexible',
      leaseTerm: 'Lease Term',
      hasPets: 'Has Pets',
      petDetails: 'Pet Details',
      occupants: 'Occupants',
      hasTouredBefore: 'Toured Before',
      hasApplied: 'Status',
      leadTemperature: 'Lead Temperature',
      decisionFactors: 'Decision Factors',
      dealBreakers: 'Deal Breakers'
    };

    const fieldCategories = {
      firstName: 'contact', lastName: 'contact', phone: 'contact', email: 'contact',
      preferredContact: 'contact', leadSource: 'contact',
      desiredFloorPlan: 'preferences', bedrooms: 'preferences', bathrooms: 'preferences',
      budget: 'preferences', moveInDate: 'preferences', moveInFlexible: 'preferences',
      leaseTerm: 'preferences', hasPets: 'preferences', petDetails: 'preferences',
      occupants: 'preferences',
      hasTouredBefore: 'leadStatus', hasApplied: 'leadStatus', leadTemperature: 'leadStatus',
      decisionFactors: 'notes', dealBreakers: 'notes'
    };

    Object.entries(checklistData).forEach(([key, value]) => {
      if (value && value.toString().trim() !== '') {
        const category = fieldCategories[key] || 'notes';
        categories[category].push({
          label: fieldLabels[key] || key,
          value: value
        });
      }
    });

    return categories;
  };

  const categorizedData = formatChecklistData();
  const usedResponses = objections?.filter(obj => obj.status === 'used') || [];
  const editedResponses = objections?.filter(obj => obj.status === 'edited') || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">📋 Call Summary</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">👤 Prospect Information</h3>
            
            {categorizedData.contact.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-600 mb-2">Contact Details</h4>
                <div className="grid grid-cols-2 gap-3">
                  {categorizedData.contact.map((item, idx) => (
                    <div key={idx} className="bg-gray-50 px-3 py-2 rounded">
                      <span className="text-xs text-gray-500">{item.label}</span>
                      <p className="text-sm font-medium text-gray-900">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {categorizedData.preferences.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-600 mb-2">Apartment Preferences</h4>
                <div className="grid grid-cols-2 gap-3">
                  {categorizedData.preferences.map((item, idx) => (
                    <div key={idx} className="bg-blue-50 px-3 py-2 rounded">
                      <span className="text-xs text-gray-500">{item.label}</span>
                      <p className="text-sm font-medium text-gray-900">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {categorizedData.leadStatus.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-600 mb-2">Lead Assessment</h4>
                <div className="grid grid-cols-3 gap-3">
                  {categorizedData.leadStatus.map((item, idx) => (
                    <div key={idx} className="bg-green-50 px-3 py-2 rounded">
                      <span className="text-xs text-gray-500">{item.label}</span>
                      <p className="text-sm font-medium text-gray-900">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {categorizedData.notes.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-600 mb-2">Additional Notes</h4>
                {categorizedData.notes.map((item, idx) => (
                  <div key={idx} className="bg-yellow-50 px-3 py-2 rounded mb-2">
                    <span className="text-xs text-gray-500">{item.label}</span>
                    <p className="text-sm text-gray-900">{item.value}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {objections && objections.length > 0 && (
            <section>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">⚠️ Objections Handled</h3>
              
              <div className="space-y-3">
                {objections.map((obj, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="grid grid-cols-2 divide-x divide-gray-200">
                      <div className="p-3 bg-yellow-50">
                        <p className="text-sm font-medium text-gray-900 mb-1">Objection</p>
                        <p className="text-sm text-gray-700 italic">"{obj.objection}"</p>
                      </div>
                      <div className="p-3 bg-blue-50">
                        <p className="text-sm font-medium text-gray-900 mb-1">Response {obj.status && `(${obj.status})`}</p>
                        <p className="text-sm text-gray-700">{obj.response}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {(usedResponses.length > 0 || editedResponses.length > 0) && (
                <div className="mt-4 p-3 bg-blue-50 rounded">
                  <p className="text-sm text-gray-700">
                    ✓ {usedResponses.length} response{usedResponses.length !== 1 ? 's' : ''} used
                    {editedResponses.length > 0 && `, ${editedResponses.length} edited`}
                  </p>
                </div>
              )}
            </section>
          )}

          <section>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">📊 Quick Stats</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 p-4 rounded text-center">
                <p className="text-2xl font-bold text-gray-900">{categorizedData.contact.length + categorizedData.preferences.length}</p>
                <p className="text-xs text-gray-600">Fields Collected</p>
              </div>
              <div className="bg-gray-50 p-4 rounded text-center">
                <p className="text-2xl font-bold text-gray-900">{objections?.length || 0}</p>
                <p className="text-xs text-gray-600">Objections Detected</p>
              </div>
              <div className="bg-gray-50 p-4 rounded text-center">
                <p className="text-2xl font-bold text-gray-900">{usedResponses.length}</p>
                <p className="text-xs text-gray-600">Responses Used</p>
              </div>
            </div>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
          >
            Close
          </button>
          <button
            onClick={() => {
              if (onSaveToDatabase) {
                onSaveToDatabase({
                  checklistData,
                  objections,
                  transcript,
                  timestamp: new Date().toISOString()
                });
              }
              onClose();
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded hover:bg-blue-700"
          >
            Save to Database
          </button>
        </div>
      </div>
    </div>
  );
}
