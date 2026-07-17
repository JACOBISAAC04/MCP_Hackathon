import json
from sentence_transformers import SentenceTransformer

from llm import ask_llm
from prompts import (
    SYSTEM_PROMPT,
    DIAGNOSIS_SCHEMA,
    build_diagnosis_prompt,
)
from vector_store import search_similar

embedding_model = SentenceTransformer("all-MiniLM-L6-v2")


def diagnose(machine, temperature, vibration, pressure, rpm):

    query = f"""
    Machine: {machine}
    Temperature: {temperature}
    Vibration: {vibration}
    Pressure: {pressure}
    RPM: {rpm}
    """

    query_embedding = embedding_model.encode(query)

    similar_records = search_similar(query_embedding)

    prompt = build_diagnosis_prompt(
        machine,
        temperature,
        vibration,
        pressure,
        rpm,
        similar_records,
    )

    raw = ask_llm(
        prompt,
        system=SYSTEM_PROMPT,
        schema=DIAGNOSIS_SCHEMA,
    )

    return json.loads(raw)