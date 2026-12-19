"""Audit the packaged WGS84 KML and GeoJSON using only Python 3."""
from collections import Counter
import json
from pathlib import Path
from xml.etree import ElementTree as ET

BASE = Path(__file__).resolve().parents[1] / "survey" / "辛集地理核对"
NS = {"k": "http://www.opengis.net/kml/2.2"}


def require(result, message):
    if not result:
        raise ValueError(message)


def area(ring):
    # Local reference reduces cancellation for house-sized footprints.
    x0, y0 = ring[0]
    return sum(
        (x - x0) * (v - y0) - (y - y0) * (u - x0)
        for (x, y), (u, v) in zip(ring, ring[1:])
    )


def audit():
    features = json.loads(BASE.with_suffix(".geojson").read_text("utf-8"))["features"]
    document = ET.parse(BASE.with_suffix(".kml"))
    markers = document.findall(".//k:Placemark", NS)
    require(not document.findall(".//k:NetworkLink", NS), "Unexpected network link")
    visible = [f for f in features if f["geometry"]]
    require(len(visible) == len(markers), "Geometry and placemark counts differ")
    directory = [f for f in features if f["properties"]["layer"].startswith(("居民点 ·", "街村目录 ·"))]
    codes = [c for f in directory for c in f["properties"]["code"].split(",")]
    require(len(codes) == len(set(codes)) == 344, "Check village codes")
    require(sum(not f["geometry"] for f in directory) == 10, "Ten old streets have no independent point")
    counts = Counter()
    for marker, feature in zip(markers, visible):
        props = feature["properties"]
        name = props["name"]
        require(marker.findtext("k:name", namespaces=NS) == name, f"Name mismatch near {name}")
        geometry = feature["geometry"]
        kind, coords = geometry["type"], geometry["coordinates"]
        counts[kind] += 1
        shape = marker.find("k:" + kind, NS)
        require(shape is not None, f"{name}: expected {kind}")
        if kind == "Point":
            coords = [coords]
        elif kind == "Polygon":
            require(len(coords) == 1, f"{name}: export holes as inner rings")
            coords = coords[0]
            require(len(coords) >= 4 and coords[0] == coords[-1] and area(coords) > 0, f"{name}: invalid exterior ring")
        elif kind != "LineString" or len(coords) < 2:
            raise ValueError(f"{name}: unexpected shape")
        require(all(114.9 < x < 115.65 and 37.59 < y < 38.2 for x, y in coords), f"{name}: suspect WGS84 position")
        if "game_height_m" in props:
            counts["extruded"] += 1
            height = props["game_height_m"]
            require(kind == "Polygon" and height > 0, f"{name}: invalid model")
            require(shape.findtext("k:altitudeMode", namespaces=NS) == "relativeToGround", f"{name}: wrong vertical datum")
            require(shape.findtext("k:extrude", namespaces=NS) == "1", f"{name}: missing extrusion")
            coords = [p + [height] for p in coords]
        points = shape.findall(".//k:coordinates", NS)
        require(len(points) == 1, f"{name}: unexpected coordinate blocks")
        pairs = [list(map(float, pt.split(","))) for pt in points[0].text.split()]
        require(pairs == coords, f"{name}: KML and GeoJSON disagree")
    targets = [p for p in markers if p.findtext("k:name", namespaces=NS) == "府北街 · 分享视角中心"]
    require(len(targets) == 1, "The saved Earth view needs one marker")
    view = targets[0].find("k:LookAt", NS)
    for key, value in (("longitude", 115.22068637), ("latitude", 37.94542483), ("range", 716.40216666), ("heading", 0), ("tilt", 0)):
        require(float(view.findtext("k:" + key, namespaces=NS)) == value, "Earth camera: " + key)
    print(len(codes), "codes,", len(markers), "placemarks,", dict(counts))


if __name__ == "__main__":
    audit()
