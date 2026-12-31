import os
from google import genai
import json
from datetime import datetime

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

MODEL = "gemini-3.5-flash-lite"


def generate_answer(question, retrieved_chunks):

    if not retrieved_chunks:
        return {
            "answer": "I couldn't find relevant information in your documents.",
            "sources": []
        }

    context = ""

    for index, chunk in enumerate(retrieved_chunks, start=1):
        context += f"""
Source {index}
Filename: {chunk['filename']}
Page: {chunk['page']}
Content:
{chunk['text']}
"""

    prompt = f"""
You are Organix, a personal document assistant.

Answer the user's question using only the provided document context.

Instructions:
1. Give a clear and accurate answer.
2. Do not invent information.
3. If the context does not contain the answer, say so.
4. Keep the answer easy to understand.
5. Use the provided document information as evidence.

Document Context:
{context}

User Question:
{question}
"""

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt
    )

    sources = [
        {
            "filename": chunk["filename"],
            "page": chunk["page"]
        }
        for chunk in retrieved_chunks
    ]

    return {
        "answer": response.text,
        "sources": sources
    }


def extract_reminder_suggestions(filename, chunks):
    if not chunks:
        return []

    context = ""

    for chunk in chunks:
        context += f"""
Page: {chunk['page']}
Content:
{chunk['text']}
"""

    prompt = f"""
You are Organix, an assistant that identifies actionable reminders
from uploaded documents.

Document: {filename}

Document content:
{context}

Identify only actionable events that a user may need to remember.

Examples:
- Payment due dates
- Assignment submission deadlines
- Project milestones
- Meeting dates
- Appointments
- Explicit follow-up tasks with deadlines

Return ONLY a valid JSON array.

Each item must have:
{{
    "title": "Short reminder title",
    "description": "Brief explanation with relevant document details",
    "date": "YYYY-MM-DD",
    "time": "HH:MM",
    "timeIsEstimated": true,
    "page": 1
}}

Rules:
1. Use only information explicitly supported by the document.
2. Do not invent dates or deadlines.
3. Only include dates where the day, month and year can be established.
4. If no time is specified, use 09:00 and set timeIsEstimated to true.
5. If a time is explicitly specified, use it and set timeIsEstimated to false.
6. Include the source page number.
7. Do not create reminders for general information without an actionable date.
8. Return an empty array if no suitable reminders exist.
9. Do not include markdown code fences or explanations.
"""

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt
    )

    try:
        suggestions = json.loads(response.text.strip())

        if not isinstance(suggestions, list):
            return []

        valid_suggestions = []

        for item in suggestions:
            try:
                datetime.strptime(item["date"], "%Y-%m-%d")
                datetime.strptime(item.get("time", "09:00"), "%H:%M")

                if not item.get("title"):
                    continue

                valid_suggestions.append({
                    "title": item["title"].strip(),
                    "description": item.get("description", ""),
                    "date": item["date"],
                    "time": item.get("time", "09:00"),
                    "timeIsEstimated": item.get(
                        "timeIsEstimated", True
                    ),
                    "page": item.get("page")
                })

            except (ValueError, KeyError, TypeError):
                continue

        return valid_suggestions

    except (json.JSONDecodeError, AttributeError, TypeError):
        return []
