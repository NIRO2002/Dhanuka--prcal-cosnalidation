import React from 'react';
import { X, ChevronDown } from 'lucide-react';

interface FilterOption {
  label: string;
  value: string;
}

interface FilterField {
  key: string;
  label: string;
  type: 'select' | 'checkbox' | 'date-range' | 'search';
  options?: FilterOption[];
  placeholder?: string;
}

interface FilterPanelProps {
  fields: FilterField[];
  values: Record<string, any>;
  onChange: (key: string, value: any) => void;
  onApply: () => void;
  onReset: () => void;
  isOpen?: boolean;
  onToggle?: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  fields,
  values,
  onChange,
  onApply,
  onReset,
  isOpen = true,
  onToggle,
}) => {
  return (
    <div className={`bg-white border rounded-lg transition-all ${isOpen ? 'p-4' : 'p-2'}`}>
      {onToggle && (
        <button
          onClick={onToggle}
          className="flex items-center gap-2 w-full text-gray-700 font-medium mb-4"
        >
          <ChevronDown size={18} className={isOpen ? 'rotate-180' : ''} />
          Filters
        </button>
      )}

      {isOpen && (
        <>
          <div className="space-y-4">
            {fields.map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                </label>

                {field.type === 'select' && (
                  <select
                    value={values[field.key] || ''}
                    onChange={(e) => onChange(field.key, e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">All {field.label}</option>
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}

                {field.type === 'checkbox' && (
                  <div className="space-y-2">
                    {field.options?.map((opt) => (
                      <label key={opt.value} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={(values[field.key] || []).includes(opt.value)}
                          onChange={(e) => {
                            const current = values[field.key] || [];
                            if (e.target.checked) {
                              onChange(field.key, [...current, opt.value]);
                            } else {
                              onChange(field.key, current.filter((v: string) => v !== opt.value));
                            }
                          }}
                          className="rounded"
                        />
                        <span className="text-sm text-gray-700">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                )}

                {field.type === 'search' && (
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    value={values[field.key] || ''}
                    onChange={(e) => onChange(field.key, e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                )}

                {field.type === 'date-range' && (
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={values[`${field.key}_from`] || ''}
                      onChange={(e) => onChange(`${field.key}_from`, e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-lg text-sm"
                    />
                    <input
                      type="date"
                      value={values[`${field.key}_to`] || ''}
                      onChange={(e) => onChange(`${field.key}_to`, e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 flex gap-3 pt-4 border-t">
            <button
              onClick={onReset}
              className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
            >
              Reset
            </button>
            <button
              onClick={onApply}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Apply Filters
            </button>
          </div>
        </>
      )}
    </div>
  );
};
