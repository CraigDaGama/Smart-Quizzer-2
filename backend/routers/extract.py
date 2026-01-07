from fastapi import APIRouter, UploadFile, File, HTTPException
import PyPDF2
from pydantic import BaseModel

router = APIRouter()

class ExtractResponse(BaseModel):
    text: str
    filename: str

@router.post("/", response_model=ExtractResponse)
async def extract_text(file: UploadFile = File(...)):
    try:
        content_type = file.content_type
        filename = file.filename
        text = ""

        if content_type == "text/plain" or filename.endswith(".txt"):
            content = await file.read()
            text = content.decode("utf-8")
        elif content_type == "application/pdf" or filename.endswith(".pdf"):
            # PyPDF2 expects a file-like object
            # We can't just pass SpooledTemporaryFile directly to some versions comfortably if async, 
            # but usually it works. Let's try direct usage or BytesIO.
            import io
            content = await file.read()
            pdf_file = io.BytesIO(content)
            reader = PyPDF2.PdfReader(pdf_file)
            for page in reader.pages:
                text += page.extract_text() or ""
        else:
            raise HTTPException(status_code=400, detail="Unsupported file type. Upload PDF or TXT.")

        text = text.strip()
        if not text:
             raise HTTPException(status_code=400, detail="Could not extract text from file.")

        return {"text": text, "filename": filename}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
