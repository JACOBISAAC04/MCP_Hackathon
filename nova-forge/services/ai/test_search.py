from sentence_transformers import SentenceTransformer
from vector_store import search_similar

model = SentenceTransformer("all-MiniLM-L6-v2")

query = """
Temperature: 92
Vibration: 5.3
Pressure: 100
RPM: 3000
"""

embedding = model.encode(query)

results = search_similar(embedding)

for r in results:
    print("=" * 60)
    print("Failure:", r["failure_type"])
    print("Similarity:", round(r["similarity_score"], 3))
    print("Symptoms:", r["symptoms_text"])