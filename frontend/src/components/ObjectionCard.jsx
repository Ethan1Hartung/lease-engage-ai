import { useState } from 'react';

export default function ObjectionCard({ objection, response, timestamp, onStatusChange }) {
  const [status, setStatus] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedResponse, setEditedResponse] = useState(response);

  const handleStatusClick = (newStatus) => {
    const updatedStatus = status === newStatus ? null : newStatus;
    setStatus(updatedStatus);
    if (onStatusChange) {
      onStatusChange(updatedStatus);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    setIsEditing(false);
    setStatus('edited');
    if (onStatusChange) {
      onStatusChange('edited', editedResponse);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedResponse(response);
  };

  const getObjectionSummary = (objectionText) => {
    if (!objectionText) return 'Objection';
    
    if (objectionText.toLowerCase().includes('price') || objectionText.toLowerCase().includes('expensive') || objectionText.toLowerCase().includes('cost')) {
      return 'Pricing Concern';
    }
    if (objectionText.toLowerCase().includes('timing') || objectionText.toLowerCase().includes('move') || objectionText.toLowerCase().includes('date')) {
      return 'Move-In Timing';
    }
    if (objectionText.toLowerCase().includes('pet')) {
      return 'Pet Policy';
    }
    if (objectionText.toLowerCase().includes('amenity') || objectionText.toLowerCase().includes('amenities')) {
      return 'Amenities Question';
    }
    if (objectionText.toLowerCase().includes('location')) {
      return 'Location Concern';
    }
    if (objectionText.toLowerCase().includes('not ready') || objectionText.toLowerCase().includes('thinking')) {
      return 'Not Ready to Commit';
    }
    
    return objectionText.length > 30 ? objectionText.substring(0, 30) + '...' : objectionText;
  };

  const getResponseHeadline = (responseText) => {
    if (!responseText) return 'Suggested Response';
    
    const firstSentence = responseText.split('.')[0];
    return firstSentence.length > 50 ? firstSentence.substring(0, 50) + '...' : firstSentence;
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-3 overflow-hidden">
      <div className="grid grid-cols-2 divide-x divide-gray-200">
        <div className="p-4 bg-yellow-50">
          <div className="flex items-start justify-between mb-2">
            <h4 className="text-sm font-semibold text-gray-900">⚠️ {getObjectionSummary(objection)}</h4>
            {timestamp && (
              <span className="text-xs text-gray-500">{formatTime(timestamp)}</span>
            )}
          </div>
          <p className="text-sm text-gray-700 italic">"{objection}"</p>
        </div>

        <div className="p-4 bg-blue-50">
          <div className="mb-2">
            <h4 className="text-sm font-semibold text-blue-900">💡 {getResponseHeadline(editedResponse)}</h4>
          </div>
          
          {isEditing ? (
            <div>
              <textarea
                value={editedResponse}
                onChange={(e) => setEditedResponse(e.target.value)}
                className="w-full px-2 py-2 text-sm border border-blue-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[100px]"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleSaveEdit}
                  className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Save
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="px-3 py-1 text-xs bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-700">{editedResponse}</p>
          )}
        </div>
      </div>

      <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => handleStatusClick('used')}
            className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
              status === 'used'
                ? 'bg-green-600 text-white'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
            }`}
          >
            ✓ Used
          </button>
          <button
            onClick={handleEdit}
            className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
              status === 'edited'
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
            }`}
          >
            ✏️ Edit
          </button>
          <button
            onClick={() => handleStatusClick('skipped')}
            className={`px-3 py-1 text-xs rounded font-medium transition-colors ${
              status === 'skipped'
                ? 'bg-gray-600 text-white'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
            }`}
          >
            ⊘ Skip
          </button>
        </div>
        
        {status && (
          <span className="text-xs text-gray-500 italic">
            Marked as {status}
          </span>
        )}
      </div>
    </div>
  );
}
