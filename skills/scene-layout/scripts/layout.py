"""장면 배치: 그림에서 좌표와 축척을 재고, 물건 자리가 가리거나 떠 있지 않은지 계산한다. Pillow만 쓴다. 그림은 그리지 않는다.

  python layout.py grid <그림> <새 그림.png> --size 400x600 [--step 10] [--zoom 3] [--crop x0,y0,x1,y1]
         좌표를 읽을 격자. size = 장면 틀(장면 파일의 size와 같게), crop도 그 단위
  python layout.py camera --line x0,y0,x1,y1 --line x0,y0,x1,y1 ... --height 실제m,발y,화면키 ...
         땅 위의 나란한 선 두 개씩 → 눈높이 선, 키를 아는 것 → 카메라 높이
  python layout.py check <장면.json> [--draw <새 판.png>] [--bg <배경>]
         자리 검사. --draw는 구역·자리·1m 눈금을 변형마다 한 칸씩 그린다. --bg는 배경 위에 그리고 asset-gen place에 줄 값도 낸다
  python layout.py prop <물건.png> --m 4.5 [--stem 2.2]
         자른 그림의 실제 비율 → props에 넣을 값. stem(맨 기둥의 키 m)을 주면 기둥 폭과 밑동 자리도 잰다
  python layout.py test

장면 파일의 꼴은 SKILL.md "장면 파일". 끝 값: 0 걸림 없음 · 1 안 됨 · 2 걸림
"""
import argparse
import json
import pathlib
import sys
import tempfile

from PIL import Image, ImageDraw


# ---- 계산 ----

def per_m(scene, y):
    """발밑이 y인 자리에서 1m의 화면 길이. 원근이면 카메라 높이만 한 물건의 머리가 눈높이 선에 닿는다."""
    if "scale" in scene:  # 옆에서 본 그림처럼 깊이에 따라 크기가 안 변하는 장면
        return scene["scale"]
    c = scene["camera"]
    return (y - c["eyeY"]) / c["heightM"]


def rect(z):
    return z["x"], z["y"], z["x"] + z["w"], z["y"] + z["h"]


def area(r):
    return max(0, r[2] - r[0]) * max(0, r[3] - r[1])


def overlap(a, b):
    return area((max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])))


def inside(x, y, poly):
    c = False
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        if (y0 > y) != (y1 > y) and x < x0 + (y - y0) * (x1 - x0) / (y1 - y0):
            c = not c
    return c


def boxes(scene, slot, prop):
    """물건이 차지하는 상자. 자리의 점은 땅에 닿는 밑동(foot = 그림 폭에서 밑동의 자리, 0~1).
    밑이 가는 것(나무·파라솔)은 윗부분과 기둥 둘로 나눈다."""
    p = scene["props"][prop]
    k, x, y = per_m(scene, slot["y"]), slot["x"], slot["y"]
    left, right, top = x - p["w"] * k * p.get("foot", 0.5), x + p["w"] * k * (1 - p.get("foot", 0.5)), y - p["h"] * k
    if "stem" not in p:
        return [(left, top, right, y)]
    sh, sw = p["stem"]
    return [(left, top, right, y - sh * k), (x - sw * k / 2, y - sh * k, x + sw * k / 2, y)]


def variants(scene):
    """자리마다 변형(계절 등)에 따라 올 물건이 다를 수 있다. 변형이 없으면 빈 이름 하나."""
    return list(dict.fromkeys(v for s in scene["slots"] if isinstance(s["prop"], dict) for v in s["prop"])) or [""]


def standing(scene, variant):
    """이 변형에서 서 있는 (자리, 물건 이름), 뒤에 있는 것부터."""
    out = [(s, s["prop"].get(variant) if isinstance(s["prop"], dict) else s["prop"]) for s in scene["slots"]]
    return sorted([p for p in out if p[1]], key=lambda p: p[0]["y"])


def load(path):
    """빠뜨린 칸이 '걸림 없음'으로 지나가지 않게 먼저 막는다."""
    s = json.loads(pathlib.Path(path).read_text(encoding="utf-8-sig"))
    lack = [k for k in ("size", "keepOut", "standOn", "props", "slots") if not s.get(k)]
    if lack:
        raise ValueError(f"비었거나 없는 칸: {lack}")
    if ("scale" in s) == ("camera" in s):
        raise ValueError("camera(원근)와 scale(1m 길이가 같음) 가운데 하나만 있어야 함")
    if (s["scale"] if "scale" in s else s["camera"]["heightM"]) <= 0:
        raise ValueError("scale·heightM은 0보다 커야 함")
    ids = [z["id"] for z in s["keepOut"] + s["slots"]]
    if len(set(ids)) != len(ids):
        raise ValueError(f"id가 겹침: {sorted({i for i in ids if ids.count(i) > 1})}")
    for name, p in s["props"].items():
        if min(p["h"], p["w"], *p.get("stem", [1])) <= 0 or not 0 <= p.get("foot", 0.5) <= 1 or p.get("stem", [0])[0] >= p["h"]:
            raise ValueError(f"props {name}의 값이 틀림: {p}")
    names = set(variants(s))
    for slot in s["slots"]:
        p = slot["prop"]
        if isinstance(p, dict) and set(p) != names:
            raise ValueError(f"{slot['id']}에 빠진 변형: {sorted(names - set(p))} (비우려면 null)")
        unknown = {v for v in (p.values() if isinstance(p, dict) else [p]) if v} - set(s["props"])
        if unknown:
            raise ValueError(f"{slot['id']}의 물건이 props에 없음: {sorted(unknown)}")
        for zone, most in slot.get("allow", {}).items():
            if zone not in ids or not 0 < most <= 1:
                raise ValueError(f"{slot['id']}의 allow가 틀림: {zone}={most} (있는 id, 0보다 크고 1 이하)")
        if per_m(s, slot["y"]) <= 0:
            raise ValueError(f"{slot['id']}의 발밑이 눈높이 선보다 위")
    return s


def check(scene):
    """걸린 것 {말: [변형]}. 비율은 상자로 센 것이라 잎 사이 틈만큼 실제보다 크다."""
    bad = {}
    for v in variants(scene):
        here = standing(scene, v)
        for i, (s, prop) in enumerate(here):
            bs, allow, said = boxes(scene, s, prop), s.get("allow", {}), []

            def covers(name, targets):
                got = sum(overlap(a, b) for a in bs for b in targets) / sum(map(area, targets))
                if got > allow.get(name, 0) + 1e-9:
                    said.append(f"{s['id']}({prop})이 {name}을 {f'{got:.0%}' if got >= 0.01 else '1% 미만'} 가림"
                                + (f" (허용 {allow[name]:.0%})" if name in allow else ""))
            for z in scene["keepOut"]:
                covers(z["id"], [rect(z)])
                if len(bs) == 2 and z["id"] in allow and overlap(bs[1], rect(z)):  # 허용은 잎 같은 윗부분의 것
                    said.append(f"{s['id']}({prop})의 기둥이 {z['id']}에 걸침")
            for back, other in here[:i]:
                covers(back["id"], boxes(scene, back, other))
            if not any(inside(s["x"], s["y"] - 0.01, a["poly"]) for a in scene["standOn"]):
                said.append(f"{s['id']}의 발밑이 설 수 있는 면 밖")
            w, h = scene["size"]
            if not s.get("cropped") and any(b[0] < 0 or b[1] < 0 or b[2] > w or b[3] > h for b in bs):
                said.append(f"{s['id']}({prop})이 틀 밖으로 나감 (일부러면 cropped)")
            for text in said:
                bad.setdefault(text, []).append(v)
    return bad


def camera(lines, heights):
    """(묶음마다 만나는 y, 눈높이 선, [물건마다 카메라 높이])"""
    if len(lines) % 2 or not lines or not heights:
        raise ValueError("--line은 둘씩, --height는 하나 이상")
    ys = []
    for (x1, y1, x2, y2), (x3, y3, x4, y4) in zip(lines[::2], lines[1::2]):
        d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
        if abs(d) < 1e-9:
            raise ValueError("두 선이 그림에서 나란해 안 만남(원근이 없으면 scale을 쓸 것)")
        ys.append(y1 + ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d * (y2 - y1))
    eye = sum(ys) / len(ys)
    if any(foot <= eye or px <= 0 for _, foot, px in heights):
        raise ValueError(f"발밑이 눈높이 선({eye:.0f})보다 위이거나 화면 키가 0")
    return ys, eye, [m * (foot - eye) / px for m, foot, px in heights]


def prop_size(src, m, stem=None):
    """자른 그림(투명 바탕)에서 props에 넣을 값. 폭은 그림 전체의 비율로(asset-gen place가 그림 전체를 줄인다).
    stem(m)을 주면 그 아래쪽 줄들에서 기둥의 폭과 밑동 자리를 잰다. 밑이 넓은 물건은 가운데로 둔다."""
    a = Image.open(src).convert("RGBA").getchannel("A").point(lambda v: 255 if v > 127 else 0)
    px = a.height / m
    out = {"h": m, "w": round(a.width / px, 2)}
    if stem:
        if not 0 < stem < m:
            raise ValueError("기둥 키는 0보다 크고 전체 키보다 작아야 함")
        low = [a.crop((0, y, a.width, y + 1)).getbbox() for y in range(int(a.height - stem * px * 0.6), int(a.height - stem * px * 0.2))]
        rows = sorted((r[2] - r[0], (r[0] + r[2]) / 2) for r in low if r)
        if not rows:
            raise ValueError("기둥 자리에 그림이 없음")
        wide, mid = rows[len(rows) // 2][0], sorted(r[1] for r in rows)[len(rows) // 2]
        out.update(stem=[stem, round(wide / px, 2)], foot=round(mid / a.width, 2))
    return out


# ---- 그리기 ----

def fresh(target):
    if pathlib.Path(target).exists():
        raise ValueError(f"이미 있음(덮어쓰지 않음): {target}")


def grid(src, target, size, step=10, zoom=3, crop=None):
    fresh(target)
    w, h = size
    x0, y0, x1, y1 = crop or (0, 0, w, h)
    im = Image.open(src).convert("RGB").resize((w * zoom, h * zoom), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    for horizontal, end in ((False, w), (True, h)):
        for v in range(0, end, step):
            color = "#D00000" if v % (step * 5) == 0 else "#E8A0A0"
            d.line((0, v * zoom, w * zoom, v * zoom) if horizontal else (v * zoom, 0, v * zoom, h * zoom), fill=color)
            d.text((x0 * zoom + 2, v * zoom) if horizontal else (v * zoom + 2, y0 * zoom + 2), str(v), fill="#D00000")
    im.crop(tuple(v * zoom for v in (x0, y0, x1, y1))).save(target)


def draw(scene, target, bg=None, zoom=2):
    """변형마다 한 칸: 설 수 있는 면(초록), 비워 둘 구역(빨강), 물건 상자와 발밑(파랑), 양옆 1m 눈금(주황)."""
    fresh(target)
    w, h = scene["size"]
    names = variants(scene)
    sheet = Image.new("RGB", (w * zoom * len(names), h * zoom))
    base = Image.open(bg).convert("RGB").resize((w * zoom, h * zoom), Image.LANCZOS) if bg else Image.new("RGB", (w * zoom, h * zoom), "#DDDDDD")
    for i, v in enumerate(names):
        im = base.copy()
        d = ImageDraw.Draw(im, "RGBA")

        def up(values):
            return tuple(n * zoom for n in values)
        for a in scene["standOn"]:
            d.polygon([up(p) for p in a["poly"]], fill=(60, 170, 70, 80), outline=(30, 110, 40, 255))
        for z in scene["keepOut"]:
            d.rectangle(up(rect(z)), fill=(220, 30, 30, 40), outline=(220, 30, 30, 255))
            d.text((z["x"] * zoom + 3, z["y"] * zoom + 3), z["id"], fill=(220, 30, 30, 255))
        for y in range(h, 0, -max(1, h // 8)):
            m = per_m(scene, y)
            if m > 0:
                for x in (0, w - 3):
                    d.rectangle(up((x, y - m, x + 3, y)), fill=(235, 120, 20, 200), outline=(90, 40, 0, 255))
                d.text((5 * zoom, y * zoom - 12), f"1m={m:.0f}", fill=(150, 70, 0, 255))
        for s, prop in standing(scene, v):
            for b in boxes(scene, s, prop):
                d.rectangle(up(b), fill=(30, 60, 200, 60), outline=(30, 60, 200, 255), width=zoom)
            d.ellipse(up((s["x"] - 2, s["y"] - 2, s["x"] + 2, s["y"] + 2)), fill=(30, 60, 200, 255))
            d.text((boxes(scene, s, prop)[0][0] * zoom + 4, boxes(scene, s, prop)[0][1] * zoom + 4), f"{s['id']} {prop}", fill=(20, 30, 120, 255))
        d.text((4, 4), v, fill=(0, 0, 0, 255))
        sheet.paste(im, (i * w * zoom, 0))
    sheet.save(target)


# ---- 시험 ----

def test():
    near = lambda a, b: abs(a - b) < 1e-6
    good = {"size": [400, 600], "camera": {"eyeY": 100, "heightM": 2},
            "keepOut": [{"id": "door", "x": 300, "y": 100, "w": 50, "h": 100}],
            "standOn": [{"id": "walk", "poly": [[0, 200], [400, 200], [400, 600], [0, 600]]}],
            "props": {"box": {"h": 1, "w": 1}, "tree": {"h": 1.9, "w": 2, "stem": [1, 0.2]}},
            "slots": [{"id": "A", "x": 100, "y": 300, "prop": "box"}]}

    def scene(slots, **more):
        return {**good, "slots": slots, **more}

    def slot(sid, x, y, prop="box", **more):
        return {"id": sid, "x": x, "y": y, "prop": prop, **more}
    assert near(per_m(good, 300) * 2, 200)  # 카메라 높이만 한 물건은 머리가 눈높이 선에
    assert near(per_m({"scale": 40}, 10), 40)
    assert check(good) == {}
    assert list(check(scene([slot("A", 325, 220)]))) == ["A(box)이 door을 40% 가림"]
    assert check(scene([slot("A", 325, 220, allow={"door": 0.5})])) == {}
    assert "허용 30%" in list(check(scene([slot("A", 325, 220, allow={"door": 0.3})])))[0]
    assert "설 수 있는 면 밖" in list(check(scene([slot("A", 100, 190)])))[0]
    assert "틀 밖" in list(check(scene([slot("A", 10, 300)])))[0]
    assert check(scene([slot("A", 10, 300, cropped=True)])) == {}
    # 앞의 물건이 뒤의 물건을 가림: 순서는 파일이 아니라 발밑 y
    assert list(check(scene([slot("F", 110, 310), slot("B", 100, 300)])))[0].startswith("F(box)이 B을")
    # 기둥 옆의 빈 곳에는 설 수 있다
    assert check(scene([slot("T", 150, 400, "tree"), slot("B", 210, 395)], props={**good["props"], "box": {"h": 0.5, "w": 0.5}})) == {}
    # 밑동이 한쪽에 치우친 그림: 자리의 점이 밑동이고 윗부분이 옆으로 뻗는다
    lean = {**good["props"], "tree": {"h": 1.9, "w": 2, "stem": [1, 0.2], "foot": 0.9}}
    assert [round(v) for v in boxes({**good, "props": lean}, slot("T", 350, 300), "tree")[0]] == [170, 110, 370, 200]
    over = scene([slot("T", 380, 300, "tree", allow={"door": 1}, cropped=True)], props=lean)
    assert check(over) == {}
    over["slots"][0]["x"] = 320  # 잎은 허용돼도 기둥이 문 앞에 서면 걸림
    over["slots"][0]["y"] = 280
    assert list(check(over)) == ["T(tree)의 기둥이 door에 걸침"]
    assert "1% 미만" in list(check(scene([slot("A", 250.1, 220)], props={"box": {"h": 1, "w": 1.67}})))[0]
    # 같은 자리도 변형이 다르면 안 부딪힘, 부딪히는 변형의 이름을 댐
    s = scene([slot("A", 100, 300, {"summer": "box", "winter": None}), slot("B", 110, 310, {"summer": None, "winter": "box"})])
    assert variants(s) == ["summer", "winter"] and check(s) == {}
    s["slots"][1]["prop"]["summer"] = "box"
    assert list(check(s).values()) == [["summer"]]

    ys, eye, hs = camera([(100, 200, 0, 400), (300, 200, 400, 400)], [(2, 300, 200 * 300 / 300), (1, 400, 400 / 3)])
    assert near(ys[0], 0) and near(eye, 0) and near(hs[0], 3) and near(hs[1], 3)

    def fails(why, f, *a, **k):
        try:
            f(*a, **k)
        except ValueError as e:
            assert why in str(e), f"{why!r}가 아니라 {e}"
            return
        raise AssertionError(f"막혀야 하는데 지나감: {why}")
    fails("안 만남", camera, [(0, 0, 0, 9), (5, 0, 5, 9)], [(1, 9, 9)])
    fails("눈높이 선", camera, [(100, 200, 0, 400), (300, 200, 400, 400)], [(2, -5, 20)])
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d)

        def read(s):
            (d / "s.json").write_text(json.dumps(s), encoding="utf-8")
            return load(d / "s.json")
        assert read(good) == good
        fails("비었거나", read, {**good, "standOn": []})
        fails("비었거나", read, {**good, "slots": []})
        fails("하나만", read, {**good, "scale": 3})
        fails("id가 겹침", read, scene([slot("door", 100, 300)]))
        fails("props에 없음", read, scene([slot("A", 100, 300, "cat")]))
        fails("allow가 틀림", read, scene([slot("A", 100, 300, allow={"dor": 0.5})]))
        fails("빠진 변형", read, scene([slot("A", 100, 300, {"summer": "box", "winter": "box"}), slot("B", 250, 300, {"summer": "box"})]))
        fails("눈높이 선보다 위", read, scene([slot("A", 100, 90)]))
        fails("값이 틀림", read, {**good, "props": {"box": {"h": 1, "w": 1, "stem": [2, 0.1]}}})
        tree = Image.new("RGBA", (100, 200))
        tree.paste("green", (0, 0, 100, 100))
        tree.paste("brown", (80, 100, 90, 200))
        tree.save(d / "t.png")
        assert prop_size(d / "t.png", 4) == {"h": 4, "w": 2.0}
        assert prop_size(d / "t.png", 4, 2) == {"h": 4, "w": 2.0, "stem": [2, 0.2], "foot": 0.85}
        Image.new("RGB", (800, 1200), "white").save(d / "bg.png")
        draw(s, d / "o.png", d / "bg.png")
        assert Image.open(d / "o.png").size == (1600, 1200)  # 변형 둘이 나란히
        fails("이미 있음", draw, s, d / "o.png")
        grid(d / "bg.png", d / "g.png", (400, 600), crop=(0, 100, 400, 300))
        assert Image.open(d / "g.png").size == (1200, 600)
    print("ok")


def numbers(n):
    def parse(text):
        v = tuple(float(t) for t in text.split(","))
        if len(v) != n:
            raise argparse.ArgumentTypeError(f"숫자 {n}개여야 함: {text}")
        return v
    return parse


def main():
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    g = sub.add_parser("grid")
    g.add_argument("src")
    g.add_argument("target")
    g.add_argument("--size", required=True, type=lambda t: tuple(map(int, t.split("x"))))
    g.add_argument("--step", type=int, default=10)
    g.add_argument("--zoom", type=int, default=3)
    g.add_argument("--crop", type=lambda t: tuple(map(int, t.split(","))))
    c = sub.add_parser("camera")
    c.add_argument("--line", action="append", required=True, type=numbers(4))
    c.add_argument("--height", action="append", required=True, type=numbers(3))
    k = sub.add_parser("check")
    k.add_argument("scene")
    k.add_argument("--draw")
    k.add_argument("--bg")
    r = sub.add_parser("prop")
    r.add_argument("src")
    r.add_argument("--m", type=float, required=True, help="실제 키")
    r.add_argument("--stem", type=float, help="맨 기둥의 키 m")
    sub.add_parser("test")
    a = p.parse_args()
    try:
        if a.cmd == "grid":
            grid(a.src, a.target, a.size, a.step, a.zoom, a.crop)
        elif a.cmd == "camera":
            ys, eye, hs = camera(a.line, a.height)
            print("선이 만나는 y: " + ", ".join(f"{y:.1f}" for y in ys))
            print("카메라 높이(m): " + ", ".join(f"{h:.2f}" for h in hs) + f" · 서로 {max(hs) / min(hs) - 1:.0%} 차이")
            print(json.dumps({"camera": {"eyeY": round(eye, 1), "heightM": round(sum(hs) / len(hs), 2)}}))
        elif a.cmd == "prop":
            print(json.dumps(prop_size(a.src, a.m, a.stem)))
        elif a.cmd == "check":
            if a.draw:
                fresh(a.draw)
            scene = load(a.scene)
            k = Image.open(a.bg).width / scene["size"][0] if a.bg else None
            for v in variants(scene):
                for s, prop in standing(scene, v):
                    p = scene["props"][prop]
                    h, w = p["h"] * per_m(scene, s["y"]), p["w"] * per_m(scene, s["y"])
                    mid = s["x"] + w * (0.5 - p.get("foot", 0.5))  # place는 그림의 아래 가운데를 받는다
                    put = f' · --put "{prop}.png,{round(mid * k)},{round(s["y"] * k)},{round(h * k)}"' if k else ""
                    print(f"{v + ' ' if v else ''}{s['id']} {prop}: 폭 {w:.0f} x 키 {h:.0f}{put}")
            if a.draw:
                draw(scene, a.draw, a.bg)
            bad = check(scene)
            for text, where in bad.items():
                print(f"걸림: {text}" + (f" [{', '.join(where)}]" if where != [""] else ""))
            print("걸림 없음" if not bad else f"걸림 {len(bad)}개")
            sys.exit(2 if bad else 0)
        else:
            test()
    except KeyError as e:
        sys.exit(f"안 됨: 장면 파일에 {e} 칸이 없음")
    except (OSError, ValueError) as e:
        sys.exit(f"안 됨({type(e).__name__}): {e}")


if __name__ == "__main__":
    main()
