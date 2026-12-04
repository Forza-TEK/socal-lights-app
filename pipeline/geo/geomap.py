import json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def decode(topo, obj):
    sx, sy = topo["transform"]["scale"]; tx, ty = topo["transform"]["translate"]
    arcs = []
    for a in topo["arcs"]:
        x = y = 0; pts = []
        for dx, dy in a:
            x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
        arcs.append(pts)
    def ring(idx):
        out = []
        for i in idx:
            pts = arcs[i] if i >= 0 else arcs[~i][::-1]
            out.extend(pts if not out else pts[1:])
        return out
    feats = {}
    for g in topo["objects"][obj]["geometries"]:
        if g["type"] == "Polygon": polys = [g["arcs"]]
        elif g["type"] == "MultiPolygon": polys = g["arcs"]
        else: continue
        feats[int(g["id"])] = [[ring(r) for r in poly] for poly in polys]
    return feats

def albers(lon, lat, p1=29.5, p2=45.5, p0=37.5, l0=-96.0):
    r = math.radians; n = (math.sin(r(p1)) + math.sin(r(p2))) / 2
    C = math.cos(r(p1)) ** 2 + 2 * n * math.sin(r(p1))
    rho0 = math.sqrt(C - 2 * n * math.sin(r(p0))) / n
    rho = math.sqrt(C - 2 * n * math.sin(r(lat))) / n
    th = n * r(lon - l0)
    return rho * math.sin(th), -(rho0 - rho * math.cos(th))   # y down

class USMap:
    def __init__(self, path="us-10m.json"):
        topo = json.load(open(path)); self.states = decode(topo, "states")
        self.proj = {}
        for sid, polys in self.states.items():
            if sid in (2, 15) or sid > 56: continue
            self.proj[sid] = [[[albers(lo, la) for lo, la in rg] for rg in poly] for poly in polys]
        xs = [p[0] for pl in self.proj.values() for poly in pl for rg in poly for p in rg]
        ys = [p[1] for pl in self.proj.values() for poly in pl for rg in poly for p in rg]
        self.bounds = (min(xs), min(ys), max(xs), max(ys))
    def point(self, lon, lat): return albers(lon, lat)
    def draw(self, d, view, size, fills, outline=(20, 20, 40), width=2):
        """view=(cx,cy,scale) in projected units -> pixels; fills: {fips:(r,g,b[,a])}"""
        cx, cy, s = view; W, H = size
        T = lambda p: ((p[0] - cx) * s + W / 2, (p[1] - cy) * s + H / 2)
        for sid, polys in self.proj.items():
            col = fills.get(sid, (52, 58, 82))
            for poly in polys:
                pts = [T(p) for p in poly[0]]
                if max(x for x, _ in pts) < -50 or min(x for x, _ in pts) > W + 50: continue
                d.polygon(pts, fill=col, outline=outline)
