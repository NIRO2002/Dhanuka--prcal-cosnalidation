import React, { useState } from 'react';
import { Cluster, ClusterMetrics, Parcel } from '../../types';

interface ClusterVisualizationProps {
  clusters: Cluster[];
  metrics?: ClusterMetrics;
}

export const ClusterVisualization: React.FC<ClusterVisualizationProps> = ({
  clusters,
  metrics,
}) => {
  const [selectedCluster, setSelectedCluster] = useState<number | null>(null);

  return (
    <div className="bg-white rounded-lg border p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Cluster Visualization</h3>
        {metrics && (
          <p className="text-sm text-gray-600 mt-1">
            Algorithm: {metrics.algorithm} | Clusters: {metrics.num_clusters} | Silhouette Score: {metrics.silhouette_score.toFixed(2)}
          </p>
        )}
      </div>

      <div className="space-y-4">
        {clusters.map((cluster) => (
          <div
            key={cluster.id}
            onClick={() => setSelectedCluster(selectedCluster === cluster.id ? null : cluster.id)}
            className={`p-4 rounded-lg border-2 cursor-pointer transition ${
              selectedCluster === cluster.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            style={{
              backgroundColor: selectedCluster === cluster.id ? 'rgba(59, 130, 246, 0.05)' : 'white',
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div
                  className="w-6 h-6 rounded-full flex-shrink-0"
                  style={{ backgroundColor: cluster.color }}
                  title={`Cluster ${cluster.id}`}
                />
                <div>
                  <p className="font-medium text-gray-900">Cluster {cluster.id}</p>
                  <p className="text-sm text-gray-600">
                    Center: ({cluster.centroid_lat.toFixed(4)}, {cluster.centroid_lng.toFixed(4)})
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">{cluster.parcel_count}</p>
                  <p className="text-xs text-gray-600">parcels</p>
                </div>
              </div>
            </div>

            {selectedCluster === cluster.id && (
              <div className="mt-4 pt-4 border-t space-y-2">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Silhouette</p>
                    <p className="font-semibold text-gray-900">
                      {cluster.silhouette_score?.toFixed(2) || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Density</p>
                    <p className="font-semibold text-gray-900">
                      {cluster.density?.toFixed(2) || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Algorithm</p>
                    <p className="font-semibold text-gray-900 capitalize">{cluster.algorithm}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

interface ClusterMetricsDisplayProps {
  metrics: ClusterMetrics;
}

export const ClusterMetricsDisplay: React.FC<ClusterMetricsDisplayProps> = ({ metrics }) => {
  const metricsData = [
    {
      label: 'Algorithm',
      value: metrics.algorithm.toUpperCase(),
      format: 'text',
    },
    {
      label: 'Number of Clusters',
      value: metrics.num_clusters,
      format: 'number',
    },
    {
      label: 'Silhouette Score',
      value: metrics.silhouette_score,
      format: 'decimal',
      description: 'Higher is better (-1 to 1)',
    },
    {
      label: 'Davies-Bouldin Score',
      value: metrics.davies_bouldin_score,
      format: 'decimal',
      description: 'Lower is better',
    },
    {
      label: 'Average Cluster Size',
      value: metrics.avg_cluster_size,
      format: 'number',
    },
    {
      label: 'Outliers Detected',
      value: metrics.outliers,
      format: 'number',
      highlight: metrics.outliers > 0,
    },
  ];

  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Clustering Metrics</h3>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {metricsData.map((metric) => (
          <div
            key={metric.label}
            className={`p-4 rounded-lg border ${
              metric.highlight ? 'border-yellow-200 bg-yellow-50' : 'border-gray-200'
            }`}
          >
            <p className="text-xs text-gray-600 uppercase tracking-wider">{metric.label}</p>
            <p className={`text-2xl font-bold mt-2 ${metric.highlight ? 'text-yellow-700' : 'text-gray-900'}`}>
              {metric.format === 'decimal'
                ? (metric.value as number).toFixed(3)
                : metric.value}
            </p>
            {metric.description && (
              <p className="text-xs text-gray-600 mt-1">{metric.description}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

interface ClusterAlgorithmSelectorProps {
  selectedAlgorithm: 'kmeans' | 'dbscan';
  numClusters?: number;
  onAlgorithmChange: (algorithm: 'kmeans' | 'dbscan') => void;
  onNumClustersChange?: (count: number) => void;
  onCluster: () => void;
  isLoading?: boolean;
}

export const ClusterAlgorithmSelector: React.FC<ClusterAlgorithmSelectorProps> = ({
  selectedAlgorithm,
  numClusters = 3,
  onAlgorithmChange,
  onNumClustersChange,
  onCluster,
  isLoading,
}) => {
  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Clustering Configuration</h3>

      <div className="space-y-6">
        {/* Algorithm Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Algorithm</label>
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="algorithm"
                value="kmeans"
                checked={selectedAlgorithm === 'kmeans'}
                onChange={(e) => onAlgorithmChange(e.target.value as any)}
                className="w-4 h-4"
              />
              <div>
                <p className="font-medium text-gray-900">K-Means Clustering</p>
                <p className="text-xs text-gray-600">Partitions data into k clusters. Good for balanced distribution.</p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="algorithm"
                value="dbscan"
                checked={selectedAlgorithm === 'dbscan'}
                onChange={(e) => onAlgorithmChange(e.target.value as any)}
                className="w-4 h-4"
              />
              <div>
                <p className="font-medium text-gray-900">DBSCAN Clustering</p>
                <p className="text-xs text-gray-600">Density-based. Good for irregular shapes and outlier detection.</p>
              </div>
            </label>
          </div>
        </div>

        {/* Number of Clusters (K-Means only) */}
        {selectedAlgorithm === 'kmeans' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Number of Clusters</label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="2"
                max="10"
                value={numClusters}
                onChange={(e) => onNumClustersChange?.(Number(e.target.value))}
                className="flex-1"
              />
              <span className="text-2xl font-bold text-gray-900 w-12 text-center">{numClusters}</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">Recommended: 3-5 clusters for optimal delivery grouping</p>
          </div>
        )}

        {/* Cluster Button */}
        <button
          onClick={onCluster}
          disabled={isLoading}
          className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition font-semibold"
        >
          {isLoading ? 'Clustering in progress...' : 'Run Clustering'}
        </button>
      </div>
    </div>
  );
};
