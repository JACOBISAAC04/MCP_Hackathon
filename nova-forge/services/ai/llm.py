import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1",
)

MODEL = "openai/gpt-oss-120b"  # swap to openai/gpt-oss-20b for more raw speed at demo time

def ask_llm(prompt, system=None, schema=None):
    messages = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})

    kwargs = {}
    if schema:
        kwargs["response_format"] = {
            "type": "json_schema",
            "json_schema": {"name": "diagnosis_response", "strict": True, "schema": schema},
        }

    response = client.chat.completions.create(
        model=MODEL,
        messages=messages,
        temperature=0.3,
        **kwargs,
    )
    return response.choices[0].message.content