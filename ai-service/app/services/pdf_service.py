from pathlib import Path
from pdfminer.high_level import extract_text


def extract_text_from_pdf(file_path: str) -> str:
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f'PDF file not found: {file_path}')

    text = extract_text(file_path)
    return text.strip() if text else ''
