import math
from typing import Any, Dict, List


class ChromaService:
    def __init__(self) -> None:
        self.collections: Dict[str, Dict[str, Any]] = {}

    def _get_collection(self, name: str) -> Dict[str, Any]:
        if name not in self.collections:
            self.collections[name] = {
                'ids': [],
                'documents': [],
                'embeddings': [],
                'metadatas': [],
            }
        return self.collections[name]

    def persist_chunks(
        self,
        collection_name: str,
        ids: List[str],
        documents: List[str],
        embeddings: List[List[float]],
        metadatas: List[Dict[str, Any]],
    ) -> None:
        collection = self._get_collection(collection_name)
        collection['ids'] = ids
        collection['documents'] = documents
        collection['embeddings'] = embeddings
        collection['metadatas'] = metadatas

    def query(
        self,
        collection_name: str,
        query_embedding: List[float],
        n_results: int = 5,
    ) -> Dict[str, Any]:
        collection = self._get_collection(collection_name)
        embeddings = collection['embeddings']

        if not embeddings:
            return {'documents': [[]], 'metadatas': [[]], 'distances': [[]]}

        scored = [
            (index, self._cosine_similarity(query_embedding, embedding))
            for index, embedding in enumerate(embeddings)
        ]
        scored.sort(key=lambda item: item[1], reverse=True)
        top = scored[:n_results]

        documents = [[collection['documents'][index] for index, _ in top]]
        metadatas = [[collection['metadatas'][index] for index, _ in top]]
        distances = [[1.0 - score if score is not None else None for _, score in top]]

        return {'documents': documents, 'metadatas': metadatas, 'distances': distances}

    def _cosine_similarity(self, a: List[float], b: List[float]) -> float:
        numerator = sum(x * y for x, y in zip(a, b))
        norm_a = math.sqrt(sum(x * x for x in a))
        norm_b = math.sqrt(sum(y * y for y in b))

        if norm_a == 0 or norm_b == 0:
            return 0.0

        return numerator / (norm_a * norm_b)
