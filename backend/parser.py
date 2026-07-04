import io
import os
import logging

logger = logging.getLogger("parser")

def extract_text_from_pdf(file_bytes):
    """Extract raw text from PDF bytes in-memory using pypdf."""
    try:
        import pypdf
        reader = pypdf.PdfReader(io.BytesIO(file_bytes))
        text = []
        for i, page in enumerate(reader.pages):
            page_text = page.extract_text()
            if page_text:
                text.append(page_text)
        return "\n".join(text)
    except ImportError:
        logger.error("pypdf is not installed. Please run pip install pypdf")
        return "[Error: pypdf not installed on server. Cannot parse PDF]"
    except Exception as e:
        logger.error(f"Error parsing PDF: {e}")
        return f"[Error parsing PDF: {e}]"


def extract_text_from_docx(file_bytes):
    """Extract raw text from DOCX bytes in-memory using python-docx."""
    try:
        import docx
        doc = docx.Document(io.BytesIO(file_bytes))
        text = []
        for para in doc.paragraphs:
            if para.text:
                text.append(para.text)
        for table in doc.tables:
            for row in table.rows:
                row_text = [cell.text for cell in row.cells if cell.text]
                if row_text:
                    text.append(" | ".join(row_text))
        return "\n".join(text)
    except ImportError:
        logger.error("python-docx is not installed. Please run pip install python-docx")
        return "[Error: python-docx not installed on server. Cannot parse DOCX]"
    except Exception as e:
        logger.error(f"Error parsing DOCX: {e}")
        return f"[Error parsing DOCX: {e}]"


def extract_text_from_txt(file_bytes):
    """Decode raw TXT bytes into UTF-8 or Fallback ASCII/Latin1."""
    try:
        return file_bytes.decode('utf-8')
    except UnicodeDecodeError:
        try:
            return file_bytes.decode('latin-1')
        except Exception as e:
            return f"[Error decoding text file: {e}]"


def parse_resume(file_bytes, filename):
    """
    Main router to extract text from a file based on its extension.
    Supported extensions: .pdf, .docx, .txt
    """
    _, ext = os.path.splitext(filename.lower())
    
    if ext == '.pdf':
        return extract_text_from_pdf(file_bytes)
    elif ext == '.docx':
        return extract_text_from_docx(file_bytes)
    elif ext == '.txt':
        return extract_text_from_txt(file_bytes)
    else:
        # Fallback for raw files, try text decoding
        try:
            return extract_text_from_txt(file_bytes)
        except Exception:
            raise ValueError(f"Unsupported file format: {ext}")
