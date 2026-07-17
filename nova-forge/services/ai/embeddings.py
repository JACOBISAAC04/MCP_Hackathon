import json
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")

def load_records():
    with open("sample_data.json", "r", encoding="utf-8") as f:
        return json.load(f)

def record_to_text(record):
    return f"""
Failure Type: {record['failure_type']}

Symptoms:
{record['symptoms_text']}

Solutions:
{" ".join(record['solution'])}
"""

def generate_embeddings():
    records = load_records()

    texts = [record_to_text(r) for r in records]

    embeddings = model.encode(texts)

    return records, embeddings


if __name__ == "__main__":
    records, embeddings = generate_embeddings()

    print(f"Loaded {len(records)} records")

    print(f"Embedding shape: {embeddings.shape}")