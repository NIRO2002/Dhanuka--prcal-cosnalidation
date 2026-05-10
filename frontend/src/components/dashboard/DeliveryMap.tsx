import { MapContainer, TileLayer, CircleMarker, Polyline, Popup } from "react-leaflet";

interface DeliveryMapProps {
  clusters: { parcel_id: number; lat: number; lng: number; color: string }[];
  routeLines: Array<[number, number]>;
}

function DeliveryMap({ clusters, routeLines }: DeliveryMapProps) {
  return (
    <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Delivery Network Overview</h2>
          <p className="text-sm text-slate-500">Live cluster markers and route line connections.</p>
        </div>
      </div>
      <div className="h-[420px] rounded-3xl overflow-hidden">
        <MapContainer center={[7.8731, 80.7718]} zoom={7} className="h-full w-full" scrollWheelZoom={false}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {clusters.map((cluster) => (
            <CircleMarker
              key={cluster.parcel_id}
              center={[cluster.lat, cluster.lng]}
              radius={8}
              pathOptions={{ color: cluster.color, fillColor: cluster.color, fillOpacity: 0.75 }}
            >
              <Popup>
                Parcel {cluster.parcel_id} <br /> Cluster {cluster.cluster_id + 1}
              </Popup>
            </CircleMarker>
          ))}
          {routeLines.length > 1 ? <Polyline pathOptions={{ color: "#1D4ED8", weight: 4, opacity: 0.8 }} positions={routeLines} /> : null}
        </MapContainer>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 text-sm text-slate-600">
        <div className="rounded-2xl bg-slate-50 px-4 py-3">Cluster 1</div>
        <div className="rounded-2xl bg-slate-50 px-4 py-3">Cluster 2</div>
        <div className="rounded-2xl bg-slate-50 px-4 py-3">Cluster 3</div>
      </div>
    </div>
  );
}

export default DeliveryMap;
