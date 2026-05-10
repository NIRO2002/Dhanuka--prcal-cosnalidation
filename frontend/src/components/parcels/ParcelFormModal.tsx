import React, { useState } from 'react';
import { Parcel } from '../../types';
import { Modal } from '../common';

interface ParcelFormModalProps {
  isOpen: boolean;
  parcel?: Parcel;
  onClose: () => void;
  onSave: (parcel: Partial<Parcel>) => void;
  isLoading?: boolean;
}

export const ParcelFormModal: React.FC<ParcelFormModalProps> = ({
  isOpen,
  parcel,
  onClose,
  onSave,
  isLoading,
}) => {
  const [formData, setFormData] = useState<Partial<Parcel>>(
    parcel || {
      tracking_number: '',
      sender_name: '',
      recipient_name: '',
      recipient_address: '',
      weight_kg: 1,
      status: 'pending',
      fragility: 'none',
      stackable: true,
      priority: 'medium',
      cod_amount: 0,
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Modal
      isOpen={isOpen}
      title={parcel ? 'Edit Parcel' : 'Add New Parcel'}
      onClose={onClose}
      size="lg"
      footer={
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : 'Save Parcel'}
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Tracking and Names */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tracking Number
            </label>
            <input
              type="text"
              value={formData.tracking_number || ''}
              onChange={(e) => setFormData({ ...formData, tracking_number: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sender Name
            </label>
            <input
              type="text"
              value={formData.sender_name || ''}
              onChange={(e) => setFormData({ ...formData, sender_name: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        {/* Recipient Information */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Recipient Name
          </label>
          <input
            type="text"
            value={formData.recipient_name || ''}
            onChange={(e) => setFormData({ ...formData, recipient_name: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Recipient Address
          </label>
          <textarea
            value={formData.recipient_address || ''}
            onChange={(e) => setFormData({ ...formData, recipient_address: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            rows={3}
            required
          />
        </div>

        {/* Weight and Dimensions */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.weight_kg || 1}
              onChange={(e) => setFormData({ ...formData, weight_kg: Number(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Volume (m³)
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.volume_m3 || 0.1}
              onChange={(e) => setFormData({ ...formData, volume_m3: Number(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Fragility and Properties */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fragility
            </label>
            <select
              value={formData.fragility || 'none'}
              onChange={(e) => setFormData({ ...formData, fragility: e.target.value as any })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="none">None</option>
              <option value="fragile">Fragile</option>
              <option value="very_fragile">Very Fragile</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <select
              value={formData.priority || 'medium'}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={formData.status || 'pending'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="pending">Pending</option>
              <option value="in_transit">In Transit</option>
              <option value="delivered">Delivered</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {/* Features */}
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.stackable || false}
              onChange={(e) => setFormData({ ...formData, stackable: e.target.checked })}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm font-medium text-gray-700">Stackable</span>
          </label>
        </div>

        {/* Special Instructions and COD */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Special Instructions
            </label>
            <textarea
              value={formData.special_instructions || ''}
              onChange={(e) => setFormData({ ...formData, special_instructions: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              COD Amount (if any)
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.cod_amount || 0}
              onChange={(e) => setFormData({ ...formData, cod_amount: Number(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
