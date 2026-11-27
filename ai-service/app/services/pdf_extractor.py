import fitz  # PyMuPDF
import re
from typing import Optional

def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from a PDF file using PyMuPDF."""
    try:
        doc = fitz.open(file_path)
        text_parts = []
        for page_num, page in enumerate(doc):
            text = page.get_text("text")
            if text.strip():
                text_parts.append(f"[Page {page_num + 1}]\n{text}")
        doc.close()
        
        full_text = "\n\n".join(text_parts)
        if len(full_text.strip()) < 50:
            raise ValueError("PDF appears to be empty or scanned. Please upload a text-based PDF.")
        
        return full_text
    except fitz.FileDataError:
        raise ValueError("Invalid or corrupted PDF file.")
    except Exception as e:
        raise ValueError(f"PDF extraction failed: {str(e)}")
