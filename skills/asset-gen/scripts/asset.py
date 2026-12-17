"""agy(Antigravity CLI)로 에셋을 만들고, 단색 바탕을 지우고, 시트를 자르고, 나란히 본다. Pillow·numpy만 쓴다.

  python asset.py make <새 그림 이름> --brief <지시.txt> [--ref <그림> ...최대 3] [--aspect 3:2]
         확장자는 agy가 준 대로 붙는다(대개 .jpg). 옆에 <이름>.json 기록
  python asset.py cut <시트> <나올 폴더> --names "a,b;c,-" [--align feet|pose] [--height px]
         pose에서: [--base 서기] 높이를 이 칸에 맞춤  [--head 우산=812] 머리 가운데를 시트 x로 직접
         [--canvas 216x288] 모두 이 크기의 틀에, 아래 가운데로(지금 쓰는 파일과 px를 맞출 때)
  python asset.py board <판.png> <통과한 그림> <같은 포즈의 새 그림> <새 그림> ... [--small 64]
  python asset.py place <장면.png> <배경> --put "소품.png,가운데x,발y,높이" ...
  python asset.py test        생성 없이 스스로 시험

끝 값: 0 됨 · 1 안 됨 · 3 그림은 저장했지만 참고 그림이 들어갔는지 확인 못 함 · 4 잘랐지만 바탕색이 남음
       5 한도·로그인·혼잡으로 막힘(다른 그림도 안 되니 멈출 것)
"""
import argparse
import datetime
import hashlib
import io
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import time

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

AGY = shutil.which("agy") or str(pathlib.Path(os.environ.get("LOCALAPPDATA", ""), "agy", "bin", "agy.exe"))
BRAIN = pathlib.Path.home() / ".gemini" / "antigravity-cli" / "brain"
MAX_REFS = 3  # agy 1.5.32 안의 오류 글: image_paths accepts at most 3 images
ASK = (
    "Generate exactly one image with your image generation tool. Call the tool once: do not review, edit or retry "
    "the result. Do not run any shell commands and do not copy or move the file. Use aspect ratio {aspect}. "
    "{refs}Pass the brief below to the tool word for word; do not add style words or details of your own. "
    "Reply with only the generated file path.\n\nBRIEF:\n{brief}"
)
ASK_REFS = "Pass these files as the tool's input images (ImagePaths), in this order: {}. "


# ---- 만들기 ----

class Blocked(ValueError):
    """이 그림만이 아니라 agy가 막힌 것."""


# shortcut: 오류 글의 낱말로 가린다(agy에 오류 종류 칸이 없음), 못 가리면 끝 값 1. agy가 칸을 주면 바꾼다
PICTURES = (".jpg", ".jpeg", ".png", ".webp")
BLOCKED = re.compile(r"\b(429|503)\b|quota|rate.?limit|resource.?exhausted|unavailable|overloaded|"
                     r"authentication|not (logged|signed) in|log ?in required", re.I)

def made_file(out, brain):
    """agy의 답(JSON)에서 만든 그림의 경로. 실패해도 끝 값이 0일 수 있어 파일이 있는지로 가린다."""
    r = json.loads(out)
    if r.get("denied_actions"):
        raise ValueError(f"거부된 동작이 있음: {r['denied_actions']}")
    m = re.search(r"(?:[A-Za-z]:[\\/]|/)[^\n\"`<>|]*?\.(?:jpe?g|png|webp)",
                  re.sub(r"file://(/(?=[A-Za-z]:))?", "", r.get("response") or ""))
    if not m:
        raise ValueError(f"답에 그림 경로가 없음: {r.get('status')} {r.get('error') or r.get('response') or ''}"[:400])
    path = pathlib.Path(m[0]).resolve()
    if not path.is_relative_to(brain.resolve()) or not path.is_file():
        raise ValueError(f"agy 폴더에 그 파일이 없음: {path}")
    return path


def tool_calls(brain, since, image_name):
    """agy 대화 기록에서 이 그림을 만든 도구 호출들. 문서에 없는 꼴이라 못 읽으면 빈 목록."""
    for log in brain.glob("*/.system_generated/logs/transcript_full.jsonl"):
        try:
            if log.stat().st_mtime < since:
                continue
            steps = [json.loads(s) for s in log.read_text(encoding="utf-8").splitlines() if s.strip()]
            calls = [c.get("args") or {} for s in steps for c in s.get("tool_calls") or []
                     if c.get("name") == "generate_image"]
            if any(c.get("ImageName") == image_name for c in calls):
                return calls
        except (OSError, ValueError, AttributeError, TypeError):
            continue
    return []


def make(target, brief, refs, aspect, run=subprocess.run, brain=BRAIN):
    target = pathlib.Path(target).resolve()
    if target.suffix or not target.parent.is_dir():
        raise ValueError(f"새 그림은 있는 폴더 안의 확장자 없는 이름이어야 함: {target}")
    if any(target.with_name(target.name + x).exists() for x in (*PICTURES, ".json")):  # 지시 글 .txt는 옆에 있어도 됨
        raise ValueError(f"이미 있음(덮어쓰지 않음, 이름 끝에 -v2): {target}")
    if len(refs) > MAX_REFS:
        raise ValueError(f"참고 그림은 {MAX_REFS}장까지")
    since = time.time() - 2
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:  # 저장소가 안 보이는 빈 폴더
        sent = []
        for i, ref in enumerate(refs, 1):  # 투명 바탕이 검게 읽히지 않게 흰 바탕에 얹어 보낸다
            img = Image.open(ref).convert("RGBA")
            sent.append(pathlib.Path(d).resolve() / f"ref{i}.png")
            Image.alpha_composite(Image.new("RGBA", img.size, "white"), img).convert("RGB").save(sent[-1])
        ask = ASK.format(aspect=aspect, brief=brief.strip(),
                         refs=ASK_REFS.format(", ".join(map(str, sent))) if sent else "")
        r = None
        try:
            r = run([AGY, "-p", ask, "--output-format", "json"], cwd=d, stdin=subprocess.DEVNULL,
                    capture_output=True, encoding="utf-8", errors="replace", timeout=600)
            src = made_file(r.stdout or "{}", brain)
        except (ValueError, subprocess.TimeoutExpired) as e:
            left = [str(f) for f in brain.glob("*/*.*") if f.suffix.lower() in PICTURES
                    and f.stat().st_mtime >= since]
            why = f"{e} (끝 값 {r.returncode}) {(r.stderr or '')[-300:]}" if r else "600초를 넘김"
            kind = Blocked if r and BLOCKED.search(why) else ValueError
            raise kind(why + (f"\n그 사이 생긴 그림(다시 만들기 전에 볼 것): {left}" if left else "")) from None
    image_name = re.sub(r"_\d+$", "", src.stem)  # agy는 이름 뒤에 _<시각>을 붙인다
    calls = tool_calls(brain, since, image_name)
    used = next((c for c in calls if c.get("ImageName") == image_name), {})
    refs_sent = len(used.get("ImagePaths") or []) if calls else None
    target = target.with_suffix(src.suffix.lower())
    shutil.move(src, target)
    note = {
        "file": target.name, "sha256": hashlib.sha256(target.read_bytes()).hexdigest(), "ai_generated": True,
        "tool": "agy", "made": datetime.date.today().isoformat(), "size": Image.open(target).size, "aspect": aspect,
        "refs": [{"file": pathlib.Path(p).name, "sha256": hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()}
                 for p in refs],
        "refs_sent": refs_sent, "tool_calls": len(calls) or None, "brief": brief.strip(),
        "sent_prompt": used.get("Prompt"),
    }
    target.with_suffix(".json").write_text(json.dumps(note, ensure_ascii=False, indent=1), encoding="utf-8")
    return note


# ---- 바탕 지우기와 자르기 ----

def grow(mask, px):
    return np.asarray(Image.fromarray(mask.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(px * 2 + 1))) > 0


def cutout(img):
    """또렷한 단색(자홍·초록 등) 바탕을 지우고 가장자리에 섞인 바탕색을 뺀다. (RGBA 그림, 번짐 지도)"""
    if "A" in img.getbands() and img.getchannel("A").getextrema()[0] == 0:  # agy가 투명 PNG로 줄 때도 있다
        return img.convert("RGBA"), np.zeros((img.height, img.width), bool)
    a = np.asarray(img.convert("RGB")).astype(float)
    ring = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)])
    key = np.median(ring, axis=0)
    hi = key > 128
    if hi.all() or not hi.any():
        raise ValueError(f"바탕이 또렷한 단색이 아님: {key.astype(int).tolist()} (자홍 #FF00FF나 초록 #00FF00 바탕이어야 함)")

    def keyness(p):
        return p[..., hi].min(-1) - p[..., ~hi].max(-1)
    full = keyness(key)
    if full < 120:
        raise ValueError(f"바탕색이 흐림: {key.astype(int).tolist()}")
    if (keyness(ring) / full < 0.8).mean() > 0.01:
        raise ValueError("그림이 가장자리에 닿아 잘렸거나 바탕이 고르지 않음")
    k = np.clip(keyness(a) / full, 0, 1)
    bg = k > 0.5  # 바탕 + 바탕에 진 그림자(반투명 검정이 된다) + 좁은 틈. 0.35로 낮추면 보라 꽃이 뚫린다
    near = grow(bg, 4)  # JPG는 색이 2~3px 번진다. 안쪽의 분홍·보라는 건드리지 않게 테두리만
    alpha = np.where(near, 1 - k, 1.0)
    alpha[k > 0.9] = 0
    color = np.clip((a - (1 - alpha[..., None]) * key) / np.maximum(alpha, 0.05)[..., None], 0, 255)
    spill = ~near & (k > 0.2)  # 테두리보다 안쪽에 남은 바탕색: 빛 반사·분홍 무늬
    out = np.dstack([color, alpha * 255]).round().astype(np.uint8)
    out[alpha == 0] = 0
    return Image.fromarray(out, "RGBA"), spill


def runs(on, gap):
    """참인 구간들. 짧은 틈은 잇고(빗방울 묶음) 잡티는 버린다."""
    segs, start = [], None
    for i, v in enumerate([*on, False]):
        if v and start is None:
            start = i
        elif not v and start is not None:
            if segs and start - segs[-1][1] < gap:
                segs[-1] = (segs[-1][0], i)
            else:
                segs.append((start, i))
            start = None
    return [s for s in segs if s[1] - s[0] >= 16]


def split(img, rows, gap=12):
    """이름 표(줄마다 칸 이름)대로 시트를 나눈다. (이름, 칸 상자) 목록과 버린 조각 px."""
    solid = np.asarray(img.getchannel("A")) > 127
    ys = runs(solid.any(1), gap)
    if len(ys) != len(rows):
        raise ValueError(f"{len(rows)}줄이어야 하는데 {len(ys)}줄 찾음")
    found = []
    for (y0, y1), names in zip(ys, rows):
        xs = runs(solid[y0:y1].any(0), gap)
        if len(xs) != len(names):
            raise ValueError(f"{names} 줄에 {len(names)}개여야 하는데 {len(xs)}개 찾음")
        for (x0, x1), name in zip(xs, names):
            sub = solid[y0:y1, x0:x1].any(1).nonzero()[0]
            found.append((name, (x0, y0 + sub[0], x1, y0 + sub[-1] + 1)))
    return found, int(solid.sum() - sum(solid[b[1]:b[3], b[0]:b[2]].sum() for _, b in found))


def holes(alpha):
    """바깥과 안 이어진 투명한 곳의 비율(%). 틈이면 정상, 무늬였으면 바탕색과 비슷해 뚫린 것."""
    m = Image.new("L", (alpha.width + 2, alpha.height + 2))
    m.paste(alpha.point(lambda v: 255 if v > 127 else 0), (1, 1))
    m.thumbnail((256, 256), Image.NEAREST)
    m = m.crop((-1, -1, m.width + 1, m.height + 1))
    ImageDraw.floodfill(m, (0, 0), 128)
    a = np.asarray(m)
    return round(100 * (a == 0).sum() / max((a != 128).sum(), 1), 1)


def cut(sheet, outdir, names, align="feet", height=None, base=None, heads=None, canvas=None):
    rows = [[n.strip() for n in r.split(",")] for r in names.split(";")]
    flat = [n for r in rows for n in r if n != "-"]
    if len(set(flat)) != len(flat) or not all(re.fullmatch(r"[\w-]+", n) for n in flat):
        raise ValueError("이름이 겹치거나 글자·숫자·-·_ 밖의 글자가 있음")
    heads = heads or {}
    if not {*heads, *([base] if base else [])} <= set(flat):
        raise ValueError("--base·--head의 이름이 --names에 없음")
    outdir = pathlib.Path(outdir)
    there = [n for n in flat if (outdir / f"{n}.png").exists()]
    if there:
        raise ValueError(f"이미 있음(통과한 그림을 덮지 않게 새 폴더로): {there}")
    img, spill = cutout(Image.open(sheet))
    found, lost = split(img, rows)
    parts = [p for p in found if p[0] != "-"]  # 버린 칸이 틀 크기·바닥선에 끼지 않게
    if not parts:
        raise ValueError("남길 칸이 없음")
    pad = 2
    tallest = max(b[3] - b[1] for _, b in parts) + pad
    measured = next((b[3] - b[1] + pad for n, b in parts if n == base), tallest)
    scale = height / measured if height else 1
    if scale > 1:
        raise ValueError(f"늘리지 않음: 시트에서 {base or '가장 큰 것'}이 {measured}px")
    boxes = {}
    for name, (x0, y0, x1, y1) in parts:
        if align == "feet":  # 물건: 딱 맞게. 기준점은 그림 아래 가운데
            boxes[name] = (x0 - pad, y0 - pad, x1 + pad, y1)
        else:  # 포즈: 모두 같은 틀, 바닥선 공통, 머리(위 30%) 가운데를 틀 가운데에
            head = (np.asarray(img.getchannel("A"))[y0:y0 + (y1 - y0) * 3 // 10, x0:x1] > 127).any(0).nonzero()[0]
            boxes[name] = (heads.get(name, x0 + (int(head[0]) + int(head[-1])) // 2), x0, x1, y1)
    if align == "pose":
        # shortcut: 줄마다 가장 아래 점을 바닥으로 본다, 뛰는 포즈가 필요해지면 바닥선을 따로 받는다
        floor = {n: max(b[3] for m, b in parts if m in r) for r in rows for n in r}
        half = max(max(c - x0, x1 - c) for c, x0, x1, _ in boxes.values()) + pad
        boxes = {n: (c - half, floor[n] - tallest, c + half, floor[n]) for n, (c, *_) in boxes.items()}
    report, pieces = [], {}
    for name, (x0, y0, x1, y1) in parts:
        piece = Image.new("RGBA", img.size)  # 틀이 옆 칸에 걸쳐도 옆 그림이 안 들어오게 이 칸만 옮긴다
        cell = (max(x0 - pad, 0), max(y0 - pad, 0), min(x1 + pad, img.width), y1)
        piece.paste(img.crop(cell), cell[:2])
        piece = piece.crop(boxes[name])
        if scale < 1:
            piece = piece.resize((max(1, round(piece.width * scale)), max(1, round(piece.height * scale))), Image.LANCZOS)
        if canvas:
            if piece.width > canvas[0] or piece.height > canvas[1]:
                raise ValueError(f"{name}이 {piece.width}x{piece.height}라 틀 {canvas[0]}x{canvas[1]}에 안 들어감(--height를 줄일 것)")
            frame = Image.new("RGBA", canvas)
            frame.paste(piece, ((canvas[0] - piece.width) // 2, canvas[1] - piece.height))
            piece = frame
        pieces[name] = piece
        shown = (np.asarray(img.getchannel("A"))[y0:y1, x0:x1] > 0).sum()
        report.append((name, piece.size, round(100 * spill[y0:y1, x0:x1].sum() / shown, 2), holes(piece.getchannel("A"))))
    outdir.mkdir(parents=True, exist_ok=True)
    for name, piece in pieces.items():  # 다 된 뒤에 한꺼번에: 중간에 막혀도 반만 나오지 않게
        piece.save(outdir / f"{name}.png")
    return report, lost


# ---- 나란히 보기 ----

def fresh(target):
    if pathlib.Path(target).exists():
        raise ValueError(f"이미 있음(덮어쓰지 않음): {target}")


def board(target, files, small):
    """칸 = 그림(첫 칸이 통과한 그림), 줄 = 흰 바탕 · 어두운 바탕 · 실루엣 · 실제 크기.

    새 그림끼리는 배율이 하나라 서로의 크기와 바닥선이 그대로 보인다. 통과한 그림은 첫 새 그림의 키에 맞춘다.
    small은 첫 새 그림의 화면 높이."""
    fresh(target)
    pics = []
    for i, f in enumerate(files):
        p = Image.open(f).convert("RGBA")
        x0, y0, x1, y1 = p.getbbox()
        pics.append(p.crop((x0, y0, x1, y1 if i == 0 else p.height)))  # 새 그림의 아래 여백은 남긴다(떠 있으면 보이게)
    first = pics[min(1, len(pics) - 1)].height
    pics[0] = pics[0].resize((max(1, round(pics[0].width * first / pics[0].height)), first), Image.LANCZOS)
    h, gap = 320, 24

    def scaled(k):
        return [p.resize((max(1, round(p.width * k)), max(1, round(p.height * k))), Image.LANCZOS) for p in pics]
    tall, tiny = scaled(h / max(p.height for p in pics)), scaled(small / first)
    low = max(p.height for p in tiny)
    cols = [max(p.width, t.width, 70) + gap for p, t in zip(tall, tiny)]
    canvas = Image.new("RGB", (sum(cols) + gap, (h + gap) * 3 + low + gap * 3), "white")
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((0, h + gap * 3 // 2, canvas.width, h * 2 + gap * 5 // 2), fill="#14161C")
    x = gap
    for i, (p, t, w) in enumerate(zip(tall, tiny, cols)):
        canvas.paste(p, (x, gap + h - p.height), p)
        canvas.paste(p, (x, h * 2 + gap * 2 - p.height), p)
        canvas.paste("#444444", (x, h * 3 + gap * 3 - p.height), p.getchannel("A"))
        canvas.paste(t, (x, h * 3 + gap * 4 + low - t.height), t)
        draw.text((x, 6), "APPROVED" if i == 0 else f"NEW {i}", fill="#B00020" if i == 0 else "black")
        x += w
    canvas.save(target)


def place(target, background, puts):
    """소품을 배경에 놓는다. 발(그림 아래 가운데)을 (x, y)에, 아래쪽에 선 것이 앞에."""
    fresh(target)
    scene = Image.open(background).convert("RGBA")
    items = []
    for text in puts:
        f, *nums = text.rsplit(",", 3)
        x, y, h = map(int, nums)
        p = Image.open(f).convert("RGBA")
        if h > p.height:
            raise ValueError(f"늘리지 않음: {f}는 {p.height}px")
        items.append((y, x, p.resize((max(1, round(p.width * h / p.height)), h), Image.LANCZOS)))
    for y, x, p in sorted(items, key=lambda i: i[0]):
        layer = Image.new("RGBA", scene.size)
        layer.paste(p, (x - p.width // 2, y - p.height))
        scene = Image.alpha_composite(scene, layer)
    scene.save(target)


# ---- 시험 ----

def test():
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d).resolve()
        # 바탕 지우기: 정답을 아는 그림을 자홍에 얹고 JPG로 저장해 흐린 가장자리까지 되찾나
        big = Image.new("RGBA", (2400, 1600))
        dr = ImageDraw.Draw(big)
        for x in (200, 1000, 1800):
            dr.ellipse((x, 300, x + 400, 1100), fill="#26365A", outline="#1E2430", width=16)
            dr.ellipse((x + 120, 500, x + 280, 660), fill="#F0A0B0")  # 안쪽 분홍은 그대로여야 함
        truth = big.resize((600, 400), Image.LANCZOS)
        sheet = Image.new("RGB", truth.size, "#FF00FF")
        sheet.paste(truth, (0, 0), truth)
        sheet.save(d / "s.jpg", quality=90)
        got, _ = cutout(Image.open(d / "s.jpg"))
        ta, ga = (np.asarray(i).astype(float) for i in (truth, got))
        assert np.abs(ta[..., 3] - ga[..., 3]).mean() < 2, "투명도"
        for bgc in (0, 255):  # 밝은·어두운 바탕에 얹어 정답과 비교
            over = [i[..., :3] * i[..., 3:] / 255 + bgc * (1 - i[..., 3:] / 255) for i in (ta, ga)]
            assert np.abs(over[0] - over[1]).mean() < 2.5, "색 번짐"
        assert np.abs(ga[145, 100, :3] - (240, 160, 176)).max() < 12, "안쪽 분홍이 바뀜"

        rep, lost = cut(d / "s.jpg", d / "out", "a,-,c", "pose", 100)
        assert lost == 0 and rep[0][3] == 0, (rep, lost)
        assert [r[0] for r in rep] == ["a", "c"] and rep[0][1] == rep[1][1] and rep[0][1][1] == 100, rep
        assert not (d / "out" / "-.png").exists()
        board(d / "b.png", [d / "out" / "a.png", d / "out" / "c.png"], 64)
        assert Image.open(d / "b.png").width > 100
        assert cutout(Image.open(d / "out" / "a.png"))[0].tobytes() == Image.open(d / "out" / "a.png").tobytes()
        line = Image.new("RGB", (80, 80), "#FF00FF")  # 어두운 몸 사이의 실선은 남아도 알려야 함
        line.paste("#1E2430", (20, 20, 60, 60))
        line.paste("#702080", (39, 25, 41, 55))
        line.save(d / "l.png")
        assert cut(d / "l.png", d / "line", "a")[0][0][2] > 0.1, "실선을 못 알림"
        shade = Image.new("RGB", (80, 80), "#FF00FF")  # 바탕에 진 그림자는 자홍이 아니라 반투명 검정으로
        shade.paste("#B200B2", (20, 20, 60, 60))
        r, g, b, al = cutout(shade)[0].getpixel((40, 40))
        assert max(r, g, b) < 12 and 60 < al < 95, (r, g, b, al)
        Image.new("RGB", (80, 80), "white").save(d / "w.png")
        edge = Image.new("RGB", (80, 80), "#FF00FF")
        edge.paste("navy", (0, 20, 30, 60))
        edge.save(d / "e.png")

        def fails(why, f, *a, **k):  # 다른 까닭으로 막힌 것을 통과로 세지 않게 오류 글까지 본다
            try:
                f(*a, **k)
            except ValueError as e:
                assert why in str(e), f"{why!r}가 아니라 {e}"
                return
            raise AssertionError(f"막혀야 하는데 지나감: {a}")

        # 두 줄 시트: 키가 다른 칸, 버리는 칸, 물건을 든 칸
        two = Image.new("RGB", (400, 400), "#FF00FF")
        for box in ((40, 60, 80, 160), (200, 20, 240, 160), (40, 250, 80, 350), (200, 240, 300, 390)):
            two.paste("navy", box)
        two.paste("#C020C0", (50, 280, 70, 300))  # 바탕과 비슷한 무늬: 뚫리면 알려야 함
        two.paste("navy", (330, 100, 338, 108))   # 작은 조각: 버린 것을 알려야 함
        two.save(d / "t.png")
        rep, lost = cut(d / "t.png", d / "two", "a,b;c,-", "pose", 51, base="a", heads={"b": 230})
        assert lost == 64 and rep[2][3] > 3, (rep, lost)
        assert len({x[1] for x in rep}) == 1 and rep[0][1][1] == 71, rep  # a가 51이 되면 b는 71
        for n, top in (("a", 21), ("b", 1), ("c", 21)):
            box = Image.open(d / "two" / f"{n}.png").getchannel("A").point(lambda v: v > 127).getbbox()
            assert box[3] == 71 and abs(box[1] - top) <= 1, (n, box)
        rep, _ = cut(d / "t.png", d / "fit", "a,b;c,-", height=40, canvas=(60, 44))
        assert {x[1] for x in rep} == {(60, 44)} and Image.open(d / "fit" / "b.png").getpixel((30, 43))[3] > 127, rep
        fails("안 들어감", cut, d / "t.png", d / "nofit", "a,b;c,-", height=40, canvas=(60, 30))
        assert not (d / "nofit").exists()
        board(d / "b2.png", [d / "two" / f"{n}.png" for n in "abc"], 40)
        place(d / "p.png", d / "t.png", [f"{d / 'two' / 'a.png'},120,200,40"])
        assert Image.open(d / "p.png").getpixel((120, 190))[:3] == (0, 0, 128)
        fails("단색이 아님", cut, d / "w.png", d / "x", "a")          # 흰 바탕
        fails("가장자리", cut, d / "e.png", d / "x", "a")          # 가장자리에 닿음
        fails("2개여야", cut, d / "s.jpg", d / "x", "a,b")        # 개수 다름
        fails("밖의 글자", cut, d / "s.jpg", d / "x", "a,../b,c")   # 폴더 밖 이름
        fails("늘리지", cut, d / "s.jpg", d / "x", "a,b,c", height=999)  # 늘리기
        fails("이미 있음", cut, d / "s.jpg", d / "out", "a,b,c")
        fails("이미 있음", board, d / "out" / "a.png", [d / "out" / "c.png"], 64)  # 판 이름을 빠뜨림

        # 만들기: 가짜 agy로 답 읽기·참고 그림 확인·기록까지
        brain = d / "brain"
        jpg = io.BytesIO()
        Image.new("RGB", (30, 20)).save(jpg, "JPEG")

        def fake(reply=None, refs=True, **extra):
            def run(cmd, cwd, **_):
                assert "--dangerously-skip-permissions" not in cmd
                (brain / "c" / ".system_generated" / "logs").mkdir(parents=True, exist_ok=True)
                made = brain / "c" / "cat_1.jpg"
                made.write_bytes(jpg.getvalue())
                args = {"ImageName": "cat", "Prompt": "p", **({"ImagePaths": ["r"]} if refs else {})}
                (brain / "c/.system_generated/logs/transcript_full.jsonl").write_text(
                    json.dumps({"tool_calls": [{"name": "generate_image", "args": args}]}), encoding="utf-8")
                return subprocess.CompletedProcess(cmd, 0, json.dumps({"response": reply or f"ok\n{made}\n", **extra}), "")
            return run
        ref = d / "out" / "a.png"
        (d / "n.txt").write_text("brief", encoding="utf-8")  # 지시 글을 원본 옆에 두는 꼴(batch.md)
        note = make(d / "n", "brief", [ref], "3:2", fake(), brain)
        assert note["refs_sent"] == 1 and note["sent_prompt"] == "p" and (d / "n.json").is_file()
        assert make(d / "n2", "brief", [ref], "3:2", fake(refs=False), brain)["refs_sent"] == 0
        fails("이미 있음", make, d / "n", "b", [], "1:1", fake(), brain)
        fails("3장까지", make, d / "m", "b", [ref] * 4, "1:1", fake(), brain)
        fails("그 사이 생긴 그림", make, d / "m", "b", [], "1:1", fake("quota exceeded"), brain)  # 끝 값 0인 실패
        fails("경로가 없음", make, d / "m", "b", [], "1:1", fake("quota exceeded"), brain)
        fails("agy 폴더에", make, d / "m", "b", [], "1:1", fake(str(d / "s.jpg")), brain)
        fails("거부된", make, d / "m", "b", [], "1:1", fake(denied_actions=["copy"]), brain)
        assert not list(d.glob("m.*"))
        make(d / "u", "b", [], "1:1", fake((brain / "c" / "cat_1.jpg").as_uri()), brain)  # file:// 꼴의 답

        for text, kind in (("quota exceeded", Blocked), ("I could not draw that", ValueError)):
            try:
                make(d / "m", "b", [], "1:1", fake(text), brain)
            except ValueError as e:
                assert type(e) is kind, (text, e)

        def slow(cmd, **k):
            raise subprocess.TimeoutExpired(cmd, 600)
        fails("600초", make, d / "m", "b", [], "1:1", slow, brain)
    print("ok")


def ratio(text):
    if not re.fullmatch(r"[1-9]\d?:[1-9]\d?", text):
        raise argparse.ArgumentTypeError("3:2 꼴이어야 함")
    return text


def main():
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    m = sub.add_parser("make")
    m.add_argument("target")
    m.add_argument("--brief", required=True, help="영어 지시를 적은 글 파일")
    m.add_argument("--ref", action="append", default=[])
    m.add_argument("--aspect", default="1:1", type=ratio)
    c = sub.add_parser("cut")
    c.add_argument("sheet")
    c.add_argument("outdir")
    c.add_argument("--names", required=True, help="왼쪽부터, 줄은 ;로, 버릴 칸은 -")
    c.add_argument("--align", choices=["feet", "pose"], default="feet")
    c.add_argument("--height", type=int, help="가장 큰 것의 높이 px. 나머지는 같은 비율")
    c.add_argument("--base", help="--height를 이 칸의 키에 맞춘다(물건을 든 포즈가 더 클 때)")
    c.add_argument("--head", action="append", default=[], help="이름=시트 x. 머리 가운데를 직접 줄 때")
    c.add_argument("--canvas", type=lambda t: tuple(map(int, t.split("x"))), help="216x288 꼴")
    b = sub.add_parser("board")
    b.add_argument("target")
    b.add_argument("files", nargs="+")
    b.add_argument("--small", type=int, default=64)
    q = sub.add_parser("place")
    q.add_argument("target")
    q.add_argument("background")
    q.add_argument("--put", action="append", required=True)
    sub.add_parser("test")
    a = p.parse_args()
    try:
        if a.cmd == "make":
            note = make(a.target, pathlib.Path(a.brief).read_text(encoding="utf-8-sig"), a.ref, a.aspect)
            print(f"{note['file']} {note['size'][0]}x{note['size'][1]} · 도구 호출 {note['tool_calls'] or '모름'}번 · "
                  f"참고 {note['refs_sent'] if note['refs_sent'] is not None else '모름'}/{len(a.ref)}장")
            w, h = map(int, a.aspect.split(":"))
            if abs(note["size"][0] / note["size"][1] / (w / h) - 1) > 0.05:
                print(f"주의: 비율이 {a.aspect}이 아님")
            if a.ref and note["refs_sent"] != len(a.ref):
                sys.exit(3)
        elif a.cmd == "cut":
            heads = {n: int(x) for n, x in (h.split("=") for h in a.head)}
            report, lost = cut(a.sheet, a.outdir, a.names, a.align, a.height, a.base, heads, a.canvas)
            for name, size, spill, hole in report:
                print(f"{name} {size[0]}x{size[1]} 바탕색 남음 {spill}%{' <- 볼 것' if spill > 0.1 else ''} · 안쪽 구멍 {hole}%")
            if lost:
                print(f"주의: 칸에 안 든 작은 조각 {lost}px을 버림")
            sys.exit(4 if any(x[2] > 0.1 for x in report) else 0)
        elif a.cmd == "board":
            board(a.target, a.files, a.small)
        elif a.cmd == "place":
            place(a.target, a.background, a.put)
        else:
            test()
    except Blocked as e:
        print(f"막힘: {e}", file=sys.stderr)
        sys.exit(5)
    except (OSError, ValueError, subprocess.TimeoutExpired) as e:
        sys.exit(f"안 됨({type(e).__name__}): {e}")


if __name__ == "__main__":
    main()
