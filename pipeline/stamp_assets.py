"""HTML 이 부르는 css·js 주소에 버전 꼬리표(?v=…)를 붙입니다.

브라우저는 한 번 받은 파일을 한동안 다시 묻지 않고 씁니다. 파일 몇 개만 새로
받으면 예전 코드와 새 코드가 섞여 "○○ is not a function" 같은 오류가 납니다.
꼬리표를 파일 내용으로 만들면, 내용이 바뀐 순간 주소가 달라져 모두 새로 받습니다.

css·js 를 고친 뒤 실행합니다:  python -m pipeline.stamp_assets
"""
import hashlib
import re
from pathlib import Path

DOCS = Path(__file__).resolve().parent.parent / "docs"
PAGES = ("index.html", "verdict.html")
ASSET = re.compile(r'((?:src|href)=")((?:js|css)/[^"?]+)(?:\?v=[0-9a-f]+)?(")')


def version() -> str:
    digest = hashlib.sha256()
    files = [p for folder in ("css", "js") for p in (DOCS / folder).rglob("*") if p.is_file()]
    for path in sorted(files, key=lambda p: p.relative_to(DOCS).as_posix()):
        digest.update(path.relative_to(DOCS).as_posix().encode())
        # 윈도와 깃허브의 줄바꿈 차이로 버전이 달라지지 않게 맞춥니다
        digest.update(path.read_bytes().replace(b"\r\n", b"\n"))
    return digest.hexdigest()[:8]


def main() -> None:
    tag = version()
    for name in PAGES:
        page = DOCS / name
        text, count = ASSET.subn(rf"\g<1>\g<2>?v={tag}\g<3>", page.read_text(encoding="utf-8"))
        page.write_text(text, encoding="utf-8", newline="\n")
        print(f"{name}: {count}개 주소에 v={tag}")


if __name__ == "__main__":
    main()
