from typing import List

import numpy as np
from sklearn.cluster import KMeans, DBSCAN
from sklearn.metrics import silhouette_score


CLUSTER_COLORS = ["#2563EB", "#16A34A", "#F59E0B", "#EF4444", "#8B5CF6", "#0EA5E9", "#EC4899", "#14B8A6"]


def cluster_parcels(
    parcels: List[dict],
    n_clusters: int = 3,
    algorithm: str = "kmeans",
    eps: float = 0.5,
    min_samples: int = 3,
) -> dict:
    valid = [p for p in parcels if p.get("recipient_lat") is not None and p.get("recipient_lng") is not None]
    if not valid:
        return {"clusters": [], "silhouette_score": None, "algorithm": algorithm}

    X = np.array([(p["recipient_lat"], p["recipient_lng"]) for p in valid])
    silhouette: float | None = None

    if algorithm == "dbscan":
        model = DBSCAN(eps=eps, min_samples=min_samples)
        labels = model.fit_predict(X)
        unique_labels = set(labels)
        n_clusters_found = len(unique_labels - {-1})
        # Silhouette requires at least 2 clusters and no all-noise result
        if n_clusters_found >= 2 and len(set(labels)) > 1:
            try:
                silhouette = round(float(silhouette_score(X, labels)), 4)
            except Exception:
                silhouette = None
    else:
        effective = min(n_clusters, len(X))
        model = KMeans(n_clusters=effective, random_state=42, n_init="auto")
        labels = model.fit_predict(X)
        if effective >= 2:
            try:
                silhouette = round(float(silhouette_score(X, labels)), 4)
            except Exception:
                silhouette = None

    results = []
    for parcel, label in zip(valid, labels):
        label_int = int(label)
        results.append({
            "parcel_id": parcel["id"],
            "cluster_id": label_int,
            "lat": float(parcel["recipient_lat"]),
            "lng": float(parcel["recipient_lng"]),
            "color": CLUSTER_COLORS[label_int % len(CLUSTER_COLORS)] if label_int >= 0 else "#9CA3AF",
        })

    return {
        "clusters": results,
        "silhouette_score": silhouette,
        "algorithm": algorithm,
    }
