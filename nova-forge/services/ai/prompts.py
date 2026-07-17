SYSTEM_PROMPT = """You are an industrial predictive-maintenance diagnosis engine.
Given live sensor readings from a machine, and optionally a list of similar past
incidents, identify the most likely fault, rate your confidence from 0-100, explain
your reasoning using the actual sensor values (keep it to 1-2 sentences), and give
concrete recommended actions ordered from most to least urgent. If similar past
incidents are provided, use them to inform your diagnosis and cite what happened
before if relevant. If all readings look normal, set diagnosis to "Normal"."""

DIAGNOSIS_SCHEMA = {
    "type": "object",
    "properties": {
        "machine": {"type": "string"},
        "diagnosis": {"type": "string", "description": "Most likely fault, or 'Normal'"},
        "confidence": {"type": "number", "description": "0-100"},
        "reason": {"type": "string"},
        "recommendation": {
            "type": "array",
            "items": {"type": "string"},
            "description": "Ordered actions, most urgent first"
        },
        "similar_incidents_used": {
            "type": "array",
            "items": {"type": "string"},
            "description": "Short references to which past incidents (if any) informed this diagnosis"
        }
    },
    "required": ["machine", "diagnosis", "confidence", "reason", "recommendation", "similar_incidents_used"],
    "additionalProperties": False
}

def build_diagnosis_prompt(machine, temperature, vibration, pressure, rpm, similar_records):

    history = ""

    for record in similar_records:
        history += f"""
Failure Type: {record['failure_type']}
Symptoms: {record['symptoms_text']}
Recommended Solution:
{', '.join(record['solution'])}

"""

    return f"""
Machine: {machine}

Live Sensor Data

Temperature: {temperature} C
Vibration: {vibration} mm/s
Pressure: {pressure} kPa
RPM: {rpm}

Most Similar Historical Maintenance Records

{history}

Using the live sensor values and the historical records above:

1. Determine the most likely fault.
2. Give a confidence score (0-100).
3. Explain your reasoning.
4. Recommend actions.
5. Mention which historical failures influenced your decision.

Return ONLY valid JSON.
"""