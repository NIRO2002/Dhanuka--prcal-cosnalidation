import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
import { Zap, Download } from "lucide-react";
import { getParcels, clusterParcels } from "../services/api";
import type { Parcel, ClusterResponse, Cluster } from "../types";
import { ClusterAlgorithmSelector, ClusterVisualization, ClusterMetricsDisplay } from "../components/clustering/ClusterComponents";
import { SkeletonCard } from "../components/common";

export default function Clustering() {
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [clusters, setClusters] = useState<ClusterResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isClustering, setIsClustering] = useState(false);
  
  // Algorithm params
  const [algorithm, setAlgorithm] = useState<"kmeans" | "dbscan">("kmeans");
  const [nClusters, setNClusters] = useState(3);
  const [eps, setEps] = useState(0.5);
  const [minSamples, setMinSamples] = useState(3);

  const loadParcels = async () => {
    try {
      const data = await getParcels();
      setParcels(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadParcels(); }, []);

  const handleRunClustering = async () => {
    setIsClustering(true);
    try {
      const result = await clusterParcels(nClusters, algorithm, eps, minSamples);
      setClusters(result);
    } catch (e) {
      console.error(e);
      alert("Clustering failed. Check coordinates.");
    } finally {
      setIsClustering(false);
    }
  };

  const getStatusCounts = () => {
    if (!clusters) return [];
    const counts: Record<number, number> = {};
    clusters.clusters.forEach(c => {
      counts[c.cluster_id] = (counts[c.cluster_id] || 0) + 1;
    });
    return Object.entries(counts).map(([id, count]) => ({ id: Number(id), count }));
  };

  if (loading) return <SkeletonCard />;

  // Transform API clusters response to internal Cluster type
  const transformedClusters: Cluster[] = clusters ? 
    [...new Set(clusters.clusters.map(c => c.cluster_id))].map((clusterId) => {
      const clusterItems = clusters.clusters.filter(c => c.cluster_id === clusterId);
      const avgLat = clusterItems.reduce((sum, c) => sum + c.lat, 0) / clusterItems.length;
      const avgLng = clusterItems.reduce((sum, c) => sum + c.lng, 0) / clusterItems.length;
      
      return {
        id: clusterId,
        centroid_lat: avgLat,
        centroid_lng: avgLng,
        color: clusterItems[0]?.color || '#3B82F6',
        algorithm: algorithm as any,
        parcel_count: clusterItems.length,
        silhouette_score: clusters.silhouette_score || 0,
        davies_bouldin_score: 0,
        density: 0,
      } as Cluster;
    }) : [];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Parcel Clustering</h1>
          <p className="text-gray-600 mt-1">Optimize delivery zones using machine learning</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium">
          <Download size={16} /> Export Results
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Algorithm Selector */}
        <div>
          <ClusterAlgorithmSelector
            selectedAlgorithm={algorithm}
            numClusters={nClusters}
            onAlgorithmChange={setAlgorithm}
            onNumClustersChange={setNClusters}
            onCluster={handleRunClustering}
            isLoading={isClustering}
          />
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2 space-y-6">
          {clusters && (
            <>
              {/* Metrics Display */}
              <ClusterMetricsDisplay
                metrics={{
                  algorithm: algorithm,
                  num_clusters: transformedClusters.length,
                  silhouette_score: clusters.silhouette_score || 0,
                  davies_bouldin_score: 0,
                  avg_cluster_size: Math.round(parcels.length / transformedClusters.length),
                  outliers: getStatusCounts().find(({ id }) => id === -1)?.count || 0,
                }}
              />

              {/* Cluster Visualization */}
              <ClusterVisualization
                clusters={transformedClusters}
                metrics={{
                  algorithm: algorithm,
                  num_clusters: transformedClusters.length,
                  silhouette_score: clusters.silhouette_score || 0,
                  davies_bouldin_score: 0,
                  avg_cluster_size: Math.round(parcels.length / transformedClusters.length),
                  outliers: getStatusCounts().find(({ id }) => id === -1)?.count || 0,
                }}
              />
            </>
          )}

          {/* Map Visualization */}
          <div className="relative overflow-hidden rounded-lg border bg-white h-96 shadow-sm">
            <MapContainer center={[7.8731, 80.7718]} zoom={7} className="h-full w-full">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {clusters ? (
                clusters.clusters.map((c) => (
                  <CircleMarker
                    key={c.parcel_id}
                    center={[c.lat, c.lng]}
                    radius={8}
                    pathOptions={{ color: c.color, fillColor: c.color, fillOpacity: 0.7, weight: 2 }}
                  >
                    <Tooltip direction="top">
                      <p className="font-bold">{c.cluster_id === -1 ? "Outlier" : `Zone ${c.cluster_id + 1}`}</p>
                      <p className="text-xs">Parcel {c.parcel_id}</p>
                    </Tooltip>
                  </CircleMarker>
                ))
              ) : (
                parcels.map(p => p.recipient_lat && (
                  <CircleMarker
                    key={p.id}
                    center={[p.recipient_lat, p.recipient_lng]}
                    radius={6}
                    pathOptions={{ color: "#D1D5DB", fillColor: "#E5E7EB", fillOpacity: 0.5, weight: 1 }}
                  />
                ))
              )}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
