import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import ToggleSwitch from './ToggleSwitch';

const Accordion = ({ data, userPref, onToggle }) => {
  const [openItems, setOpenItems] = useState({});

  const toggleItem = (id) => {
    setOpenItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.id} className="border border-gray-200/50 rounded-2xl overflow-hidden backdrop-blur-sm bg-white/50 shadow-sm hover:shadow-md transition-all duration-300">
          <div
            className="flex items-center justify-between p-6 cursor-pointer hover:bg-gray-50/80 transition-all duration-200"
            onClick={() => toggleItem(item.id)}
          >
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center shadow-sm">
                <span className="text-lg">{item.icon}</span>
              </div>
              <div className="flex items-center space-x-3">
                <ChevronRight 
                  className={`w-5 h-5 text-gray-500 transition-all duration-300 ${
                    openItems[item.id] ? 'rotate-90 text-blue-600' : ''
                  }`}
                />
                <div>
                  <h3 className="font-semibold text-gray-900 text-lg">{item.title}</h3>
                  {item.required && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                      Required
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <ToggleSwitch
              checked={userPref[item.id] || false}
              onChange={(checked) => onToggle(item.id, checked)}
              disabled={item.required}
              onClick={(e) => e.stopPropagation()}
              size="medium"
            />
          </div>
          
          {openItems[item.id] && (
            <div className="px-6 pb-6 bg-gradient-to-r from-gray-50/50 to-white/50 backdrop-blur-sm animate-in slide-in-from-top duration-300">
              <div className="border-t border-gray-200/50 pt-4">
                <p className="text-gray-700 leading-relaxed mb-4">
                  {item.description}
                </p>
                {item.details && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {item.details.map((detail, index) => (
                      <div key={index} className="bg-white/80 backdrop-blur-sm rounded-xl p-3 border border-gray-100">
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                          {detail.label}
                        </div>
                        <div className="text-sm text-gray-700 font-medium">
                          {detail.value}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default Accordion;