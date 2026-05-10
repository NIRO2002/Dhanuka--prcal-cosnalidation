import React, { useEffect } from 'react';
import { Trip, Vehicle } from '../../types';
import { MapPin, Clock, AlertTriangle, CheckCircle, Navigation, Fuel } from 'lucide-react';

interface TripTrackingPanelProps {
  trip: Trip;
  vehicle?: Vehicle;
}

export const TripTrackingPanel: React.FC<TripTrackingPanelProps> = ({ trip, vehicle }) => {
  const isDelayed = trip.is_delayed || false;
  const delayMinutes = trip.delay_min || 0;

  return (
    <div className="bg-white rounded-lg border p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900">{trip.trip_code}</h3>
          <p className="text-sm text-gray-600">Driver: {trip.driver_name}</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-sm font-semibold ${
            trip.status === 'in_progress'
              ? 'bg-blue-100 text-blue-800'
              : trip.status === 'completed'
              ? 'bg-green-100 text-green-800'
              : trip.status === 'failed'
              ? 'bg-red-100 text-red-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {trip.status.replace('_', ' ')}
        </span>
      </div>

      {/* Current Status */}
      <div className="mb-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-sm text-gray-600">Current Location</p>
            <p className="font-semibold text-gray-900 mt-1">{trip.current_address || 'Enroute'}</p>
          </div>
          {trip.vehicle_location && (
            <div className="text-right">
              <p className="text-xs text-gray-600">GPS</p>
              <p className="text-sm font-mono text-gray-900">
                {trip.vehicle_location.lat.toFixed(4)}, {trip.vehicle_location.lng.toFixed(4)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-gray-900">Progress</p>
          <p className="text-sm font-bold text-gray-900">{trip.progress_percent.toFixed(0)}%</p>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="h-3 rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${trip.progress_percent}%` }}
          />
        </div>
      </div>

      {/* Stop Information */}
      <div className="mb-6 p-4 rounded-lg bg-gray-50 border">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-gray-600 uppercase">Next Stop ETA</p>
            <p className="text-lg font-bold text-gray-900 mt-1">
              {trip.eta_next_stop_min ? `${trip.eta_next_stop_min} min` : 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 uppercase">Stops Completed</p>
            <p className="text-lg font-bold text-gray-900 mt-1">
              {trip.completed_stops}/{trip.total_stops}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 uppercase">Remaining</p>
            <p className="text-lg font-bold text-gray-900 mt-1">{trip.remaining_stops || 0}</p>
          </div>
        </div>
      </div>

      {/* Alerts and Warnings */}
      {(isDelayed || trip.traffic_alert) && (
        <div className="space-y-2">
          {isDelayed && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
              <AlertTriangle className="text-red-600 flex-shrink-0 mt-0.5" size={18} />
              <div>
                <p className="font-semibold text-red-900 text-sm">Trip Delayed</p>
                <p className="text-xs text-red-800 mt-0.5">{delayMinutes} minute delay</p>
              </div>
            </div>
          )}
          {trip.traffic_alert && (
            <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-200 flex items-start gap-3">
              <AlertTriangle className="text-yellow-600 flex-shrink-0 mt-0.5" size={18} />
              <div>
                <p className="font-semibold text-yellow-900 text-sm">Traffic Alert</p>
                <p className="text-xs text-yellow-800 mt-0.5">{trip.traffic_alert}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface TripListProps {
  trips: Trip[];
  onSelectTrip: (trip: Trip) => void;
  selectedTripId?: number;
}

export const TripList: React.FC<TripListProps> = ({ trips, onSelectTrip, selectedTripId }) => {
  const activeSortedTrips = trips.sort((a, b) => {
    const aStatus = a.status === 'in_progress' ? 0 : 1;
    const bStatus = b.status === 'in_progress' ? 0 : 1;
    return aStatus - bStatus;
  });

  return (
    <div className="bg-white rounded-lg border overflow-hidden">
      <div className="border-b px-6 py-4 bg-gray-50">
        <h3 className="font-semibold text-gray-900">Active Trips ({trips.filter((t) => t.status === 'in_progress').length})</h3>
      </div>

      <div className="space-y-1 max-h-96 overflow-y-auto">
        {activeSortedTrips.map((trip) => (
          <button
            key={trip.id}
            onClick={() => onSelectTrip(trip)}
            className={`w-full text-left px-6 py-4 border-b last:border-b-0 transition ${
              selectedTripId === trip.id
                ? 'bg-blue-50 border-l-4 border-l-blue-600'
                : 'hover:bg-gray-50'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{trip.trip_code}</p>
                <p className="text-xs text-gray-600 mt-1">{trip.driver_name}</p>
              </div>
              <div className="text-right">
                <span
                  className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                    trip.status === 'in_progress'
                      ? 'bg-blue-100 text-blue-800'
                      : trip.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {trip.status}
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-4 text-xs text-gray-600">
              {trip.is_delayed && (
                <span className="flex items-center gap-1 text-red-600 font-medium">
                  <AlertTriangle size={12} /> Delayed {trip.delay_min}m
                </span>
              )}
              <span className="flex items-center gap-1">
                <MapPin size={12} /> {trip.completed_stops}/{trip.total_stops} stops
              </span>
              <span className="flex items-center gap-1">
                {trip.progress_percent.toFixed(0)}%
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

interface DeliveryProofCaptureProps {
  tripCode: string;
  recipientName: string;
  onCapture: (imageUrl: string) => void;
  isLoading?: boolean;
}

export const DeliveryProofCapture: React.FC<DeliveryProofCaptureProps> = ({
  tripCode,
  recipientName,
  onCapture,
  isLoading,
}) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = React.useState(false);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (error) {
      console.error('Camera error:', error);
      alert('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((track) => track.stop());
      setIsCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0);
        const imageUrl = canvasRef.current.toDataURL('image/jpeg');
        onCapture(imageUrl);
        stopCamera();
      }
    }
  };

  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery Proof of Delivery</h3>

      <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200">
        <p className="text-sm text-gray-600">Trip: {tripCode}</p>
        <p className="text-sm font-medium text-gray-900">Recipient: {recipientName}</p>
      </div>

      {!isCameraActive ? (
        <button
          onClick={startCamera}
          className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium mb-4"
        >
          📷 Start Camera
        </button>
      ) : (
        <>
          <video ref={videoRef} autoPlay playsInline className="w-full rounded-lg mb-4 bg-black" />
          <canvas ref={canvasRef} style={{ display: 'none' }} width={640} height={480} />

          <div className="flex gap-3">
            <button
              onClick={capturePhoto}
              disabled={isLoading}
              className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition font-medium"
            >
              ✓ Capture
            </button>
            <button
              onClick={stopCamera}
              className="flex-1 px-4 py-3 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition font-medium"
            >
              ✕ Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
};
