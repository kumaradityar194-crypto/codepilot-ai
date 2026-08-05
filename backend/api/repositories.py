from pathlib import Path

from fastapi import APIRouter

router = APIRouter(
    tags=["Repositories"],
)


@router.get("/repositories")
def repositories():

    embeddings_dir = Path("embeddings")

    if not embeddings_dir.exists():
        return {
            "count": 0,
            "repositories": [],
        }

    repos = sorted(
        folder.name
        for folder in embeddings_dir.iterdir()
        if folder.is_dir()
    )

    return {
        "count": len(repos),
        "repositories": repos,
    }