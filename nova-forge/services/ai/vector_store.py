import faiss
import numpy as np
from embeddings import generate_embeddings

records, embeddings = generate_embeddings()

embeddings = np.array(embeddings).astype("float32")

faiss.normalize_L2(embeddings)

index = faiss.IndexFlatIP(embeddings.shape[1])

index.add(embeddings)

def search_similar(query_embedding, top_k=5):
    query_embedding = np.array([query_embedding]).astype("float32")

    faiss.normalize_L2(query_embedding)

    scores, indices = index.search(query_embedding, top_k)

    results = []

    for score, idx in zip(scores[0], indices[0]):
        record = records[idx].copy()
        record["similarity_score"] = float(score)
        results.append(record)

    return results