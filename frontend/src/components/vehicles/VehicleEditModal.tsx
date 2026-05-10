import React, { useState, useEffect } from 'react';
import { Modal } from '../common';
import { Vehicle } from '../../types';

interface VehicleEditModalProps {
  isOpen: boolean;
  vehicle?: Vehicle;
  onClose: () => void;
  onSave: (vehicle: Partial<Vehicle>) => void;
  isLoading?: boolean;
}

export const VehicleEditModal: React.FC<VehicleEditModalProps> = ({
  isOpen,
  vehicle,
  onClose,
  onSave,
  isLoading,
}) => {
  const [formData, setFormData] = useState<Partial<Vehicle>>({
    name: '',
    license_plate: '',
    type: 'van',
    capacity_kg: 1000,
    status: 'active',
    fuel_type: 'diesel',
    fuel_efficiency_kmpl: 5,
    max_stack_weight_kg: 500,
    refrigeration_support: false,
    maintenance_status: 'operational',
  });

  useEffect(() => {
    if (vehicle) {
      setFormData(vehicle);
    }
  }, [vehicle]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Modal
      isOpen={isOpen}
      title={vehicle ? `Edit ${vehicle.name}` : 'Add New Vehicle'}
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
            {isLoading ? 'Saving...' : 'Save Vehicle'}
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Basic Information */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vehicle Name
            </label>
            <input
              type="text"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              License Plate
            </label>
            <input
              type="text"
              value={formData.license_plate || ''}
              onChange={(e) => setFormData({ ...formData, license_plate: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        {/* Type and Capacity */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vehicle Type
            </label>
            <select
              value={formData.type || 'van'}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="van">Van</option>
              <option value="truck">Truck</option>
              <option value="bike">Bike</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Capacity (kg)
            </label>
            <input
              type="number"
              value={formData.capacity_kg || 1000}
              onChange={(e) => setFormData({ ...formData, capacity_kg: Number(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={formData.status || 'active'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
        </div>

        {/* Fuel and Efficiency */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fuel Type
            </label>
            <select
              value={formData.fuel_type || 'diesel'}
              onChange={(e) => setFormData({ ...formData, fuel_type: e.target.value as any })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="diesel">Diesel</option>
              <option value="petrol">Petrol</option>
              <option value="electric">Electric</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fuel Efficiency (km/L)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.fuel_efficiency_kmpl || 5}
              onChange={(e) => setFormData({ ...formData, fuel_efficiency_kmpl: Number(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Stack and Maintenance */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Stack Weight (kg)
            </label>
            <input
              type="number"
              value={formData.max_stack_weight_kg || 500}
              onChange={(e) => setFormData({ ...formData, max_stack_weight_kg: Number(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Maintenance Status
            </label>
            <select
              value={formData.maintenance_status || 'operational'}
              onChange={(e) => setFormData({ ...formData, maintenance_status: e.target.value as any })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="operational">Operational</option>
              <option value="due_soon">Due Soon</option>
              <option value="scheduled">Scheduled</option>
              <option value="in_progress">In Progress</option>
            </select>
          </div>
        </div>

        {/* Features */}
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.refrigeration_support || false}
              onChange={(e) => setFormData({ ...formData, refrigeration_support: e.target.checked })}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm font-medium text-gray-700">Refrigeration Support</span>
          </label>
        </div>
      </form>
    </Modal>
  );
};
