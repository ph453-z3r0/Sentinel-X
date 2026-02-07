from PIL import Image
from PIL.ExifTags import TAGS
import os
import re
import string

class ExtractionService:
    """
    Automated Extraction Layer for Sentinel-X.
    Parses images, documents, and binaries for metadata and content.
    """
    
    @staticmethod
    def extract_all(file_path: str, mime_type: str) -> dict:
        data = {
            "file_type": mime_type,
            "extracted_text": "",
            "metadata": {},
            "strings": [],
            "entropy": 0.0
        }
        
        try:
            if "image" in mime_type:
                data.update(ExtractionService._extract_image_data(file_path))
            elif "text" in mime_type or "pdf" in mime_type or "document" in mime_type:
                data.update(ExtractionService._extract_document_data(file_path))
            else:
                data.update(ExtractionService._extract_binary_data(file_path))
                
        except Exception as e:
            print(f"Extraction Error: {e}")
            data["error"] = str(e)
            
        return data

    @staticmethod
    def _extract_image_data(file_path: str) -> dict:
        results = {"metadata": {}, "extracted_text": ""}
        try:
            import pytesseract
            with Image.open(file_path) as img:
                # Exif
                try:
                    exif_data = img.getexif()
                    if exif_data:
                        for tag_id, value in exif_data.items():
                            tag = TAGS.get(tag_id, tag_id)
                            results["metadata"][str(tag)] = str(value)
                    else:
                        print(f"No EXIF data found for {file_path}")
                except Exception as e:
                    print(f"EXIF Extraction Warning: {e}")

                # QC: Basic Image Info
                results["metadata"]["format"] = img.format
                results["metadata"]["mode"] = img.mode
                results["metadata"]["size"] = str(img.size)

                # Real OCR
                try:
                    # Check if binary exists in common paths if needed, or let pytesseract throw
                    text = pytesseract.image_to_string(img)
                    if text.strip():
                        results["extracted_text"] = text
                    else:
                        results["extracted_text"] = "[OCR] No extracted text found."
                except Exception as e:
                    print(f"OCR Error (Is tesseract installed?): {e}")
                    results["extracted_text"] = "[OCR Failed] Tesseract binary not found. Please install: sudo apt install tesseract-ocr"
                
        except ImportError:
             results["extracted_text"] = "pytesseract library missing."
        except Exception as e:
            print(f"Image Extraction Error: {e}")
            results["error"] = str(e)
            
        return results

    @staticmethod
    def _extract_document_data(file_path: str) -> dict:
        results = {"extracted_text": ""}
        try:
            with open(file_path, "r", errors="ignore") as f:
                content = f.read(2048) # Read first 2KB for preview
                results["extracted_text"] = content
        except Exception:
            results["extracted_text"] = "[Unreadable Document]"
        return results

    @staticmethod
    def _extract_binary_data(file_path: str) -> dict:
        results = {"strings": [], "metadata": {}}
        try:
            # Extract printable strings (simulating 'strings' command)
            with open(file_path, "rb") as f:
                content = f.read()
                # Find ASCII strings of length > 4
                text = content.decode("ascii", errors="ignore")
                found_strings = re.findall(r"[A-Za-z0-9/\-:.,_$%'()[\]<> ]{5,}", text)
                results["strings"] = found_strings[:50] # Limit to top 50
                
        except Exception:
            pass
        return results

extraction_service = ExtractionService()
