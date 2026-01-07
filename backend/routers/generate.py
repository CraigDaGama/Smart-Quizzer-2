from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import json
import os
from huggingface_hub import InferenceClient

router = APIRouter()

from dotenv import load_dotenv

load_dotenv() # Ensure env is loaded

# Configuration
HF_API_KEY = os.getenv("HF_API_KEY")
MODEL_NAME = os.getenv("MODEL_NAME", "meta-llama/Meta-Llama-3-70B-Instruct")

if not HF_API_KEY:
    print("CRITICAL ERROR: HF_API_KEY not found in environment variables.")
else:
    print(f"HF_API_KEY loaded: {HF_API_KEY[:4]}...{HF_API_KEY[-4:]}")

client = InferenceClient(token=HF_API_KEY)

class QuizRequest(BaseModel):
    text: Optional[str] = None
    topic: Optional[str] = None
    amount: int = 5
    difficulty: str = "medium"

class QuizQuestion(BaseModel):
    question: str
    answer: str
    distractors: List[str]
    difficulty: str
    explanation: Optional[str] = None

class QuizResponse(BaseModel):
    questions: List[QuizQuestion]

# Prompts 
QUIZ_PROMPT = """
Generate {n} multiple-choice questions based on the following content.

Rules:
- Difficulty: {difficulty}
- Include explanations: True
- Return ONLY valid JSON
- No markdown formatting (no ```json code blocks)
- No extra text or preamble

JSON format:
[
  {{
    "question": "string",
    "answer": "string",
    "distractors": ["string", "string", "string"],
    "difficulty": "easy | medium | hard",
    "explanation": "string"
  }}
]

CONTENT:
{content}
"""

def _safe_json(text: str):
    """
    Cleaner for LLM output.
    """
    cleaned = text.strip()
    # Remove markdown code blocks if present
    if cleaned.startswith("```json"):
        cleaned = cleaned[7:]
    if cleaned.startswith("```"):
        cleaned = cleaned[3:]
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3]
    
    cleaned = cleaned.strip()

    try:
        return json.loads(cleaned)
    except Exception:
        # Fallback extraction
        start = cleaned.find("[")
        end = cleaned.rfind("]") + 1
        if start != -1 and end != -1:
            try:
                return json.loads(cleaned[start:end])
            except Exception:
                pass
    return []

@router.post("/", response_model=QuizResponse)
async def generate_quiz(req: QuizRequest):
    if not req.text and not req.topic:
        raise HTTPException(status_code=400, detail="Either 'text' or 'topic' must be provided.")
    
    content = ""
    if req.topic:
        content = f"Topic: {req.topic}. (Please generate questions relevant to this topic based on your general knowledge.)"
    else:
        # Truncate text to avoid token limits (rough safeguard)
        content = req.text[:12000] 

    prompt = QUIZ_PROMPT.format(
        n=req.amount,
        difficulty=req.difficulty,
        content=content
    )

    try:
        response = client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {"role": "system", "content": "You are a precise educational assistant that replies ONLY in valid, raw JSON array."},
                {"role": "user", "content": prompt},
            ],
            temperature=0.7,
            max_tokens=3000,
        )
        raw_output = response.choices[0].message.content
        questions = _safe_json(raw_output)
        
        if not questions:
             # Retry or fail
             print("Failed to parse:", raw_output)
             raise HTTPException(status_code=500, detail="Failed to parse valid JSON from AI response.")
             
        return {"questions": questions}

    except Exception as e:
        print(e)
        raise HTTPException(status_code=500, detail=str(e))
