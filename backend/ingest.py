import hashlib
import os
from pathlib import Path
from typing import Iterable

import chromadb
from dotenv import load_dotenv
from pypdf import PdfReader

load_dotenv(Path(__file__).resolve().with_name(".env"))

CHUNK_SIZE = 900
CHUNK_OVERLAP = 120


class Embeddings:
    def __init__(self):
        self.provider = os.getenv("EMBEDDING_PROVIDER", "sentence_transformers").lower()

        if self.provider == "openai":
            import httpx

            self.api_key = os.getenv("EMBEDDING_API_KEY")
            self.api_base = os.getenv("EMBEDDING_API_BASE", "https://api.openai.com/v1")
            self.model = os.getenv("EMBEDDING_MODEL", "text-embedding-3-small")
            self.client = httpx.Client(timeout=30.0)
            self._sentence_model = None
        else:
            from sentence_transformers import SentenceTransformer

            self.model = os.getenv(
                "EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2"
            )
            self._sentence_model = SentenceTransformer(self.model)
            self.client = None

    def embed(self, texts: list[str]) -> list[list[float]]:
        if self.provider == "openai":
            if not self.api_key:
                raise RuntimeError("EMBEDDING_API_KEY is not configured")
            response = self.client.post(
                f"{self.api_base.rstrip('/')}/embeddings",
                headers={"Authorization": f"Bearer {self.api_key}"},
                json={"model": self.model, "input": texts},
            )
            response.raise_for_status()
            data = response.json()["data"]
            return [item["embedding"] for item in sorted(data, key=lambda item: item["index"])]
        return self._sentence_model.encode(texts, normalize_embeddings=True).tolist()


def split_text(text: str, size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP):
    text = " ".join(text.split())
    if not text:
        return []

    chunks = []
    start = 0
    while start < len(text):
        end = min(start + size, len(text))
        chunks.append(text[start:end])
        if end == len(text):
            break
        start = end - overlap
    return chunks


def chunk_profile(path: Path) -> Iterable[dict]:
    text = path.read_text(encoding="utf-8")
    section = "Professional Profile"
    for paragraph in text.split("\n\n"):
        paragraph = paragraph.strip()
        if not paragraph:
            continue
        first_line = paragraph.splitlines()[0]
        if len(paragraph.splitlines()) == 1:
            section = first_line
            continue
        for chunk in split_text(paragraph):
            yield {
                "text": chunk,
                "document_name": "Hima Teja approved profile",
                "section": section,
                "page": None,
                "source_id": "approved-profile",
            }


def chunk_pdf(path: Path) -> Iterable[dict]:
    if not path.exists():
        return

    reader = PdfReader(str(path))
    for page_number, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        section = "Resume"
        for line in text.splitlines():
            stripped = line.strip()
            if stripped and len(stripped) < 80 and stripped.isupper():
                section = stripped.title()
                break
        for chunk in split_text(text):
            yield {
                "text": chunk,
                "document_name": path.name,
                "section": section,
                "page": page_number,
                "source_id": f"resume-pdf-{path.stem}",
            }


def reindex() -> int:
    profile_path = Path(os.getenv("APP_PROFILE_PATH", "./backend/profile.txt")).resolve()
    resume_path = Path(
        os.getenv("RESUME_PDF_PATH", "./public/media/HimaTeja-FullStackDev (9).pdf")
    ).resolve()
    chroma_path = Path(
        os.getenv("CHROMA_PERSIST_DIRECTORY", "./backend/chroma")
    ).resolve()

    if not profile_path.exists():
        raise RuntimeError(f"Approved profile not found: {profile_path}")

    chunks = list(chunk_profile(profile_path))
    chunks.extend(list(chunk_pdf(resume_path)))

    embeddings = Embeddings()
    vectors = embeddings.embed([chunk["text"] for chunk in chunks])

    client = chromadb.PersistentClient(path=str(chroma_path))
    collection_name = os.getenv("CHROMA_COLLECTION", "teja_profile")
    try:
        client.delete_collection(collection_name)
    except Exception:
        pass
    collection = client.create_collection(collection_name)

    ids = []
    documents = []
    metadatas = []
    for index, (chunk, vector) in enumerate(zip(chunks, vectors)):
        digest = hashlib.sha256(chunk["text"].encode("utf-8")).hexdigest()[:16]
        ids.append(f"chunk-{index}-{digest}")
        documents.append(chunk["text"])
        metadatas.append({
            "document_name": chunk["document_name"],
            "section": chunk["section"],
            "page": chunk["page"] if chunk["page"] is not None else 0,
            "source_id": chunk["source_id"],
        })

    collection.add(ids=ids, documents=documents, metadatas=metadatas, embeddings=vectors)
    return len(ids)


if __name__ == "__main__":
    print(f"Indexed {reindex()} chunks")
