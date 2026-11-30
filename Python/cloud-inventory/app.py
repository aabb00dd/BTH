"""Flask prototype for inventory aggregation and optional image-tag search."""

import os
from urllib.parse import urlsplit

import requests
from flask import Flask, abort, render_template, request

app = Flask(__name__)


def service_json(url_variable, **options):
    url = os.environ.get(url_variable)
    if not url:
        abort(503, description=f"Configure {url_variable} to use this feature.")
    try:
        response = requests.request("POST" if "json" in options else "GET", url, timeout=10, allow_redirects=False, **options)
        if not 200 <= response.status_code < 300:
            abort(502, description="The upstream service rejected the request.")
        return response.json()
    except (requests.RequestException, ValueError):
        abort(502, description="The upstream service did not return a usable response.")


def fetch_data():
    if not os.environ.get("INVENTORY_URL"):
        return [
            {"name": "Demo notebook", "stock": 3},
            {"name": "Demo notebook", "stock": 2},
            {"name": "Demo pencil", "stock": 8},
        ]
    payload = service_json("INVENTORY_URL")
    if not isinstance(payload, dict) or not isinstance(payload.get("data"), list):
        abort(502, description="The inventory service returned an unexpected response.")
    return [product for product in payload["data"] if isinstance(product, dict)]


def get_unique_products(data):
    totals = {}
    for product in data:
        name = product.get("name")
        if not isinstance(name, str) or not name.strip():
            continue
        try:
            stock = max(0, int(str(product.get("stock", 0))))
        except ValueError:
            stock = 0
        totals[name] = totals.get(name, 0) + stock
    return [{"name": name, "stock": stock} for name, stock in sorted(totals.items())]


def product_page(title, products=None):
    return render_template("inventory.html", title=title, products=products)


@app.get("/")
def home():
    return product_page("Inventory lookup")


@app.get("/unique")
def unique():
    return product_page("Inventory totals", get_unique_products(fetch_data()))


@app.get("/search")
def search():
    query = request.args.get("query", "").strip().casefold()
    matches = [
        product for product in fetch_data()
        if query in str(product.get("name", "")).casefold()
    ]
    return product_page("Search results", get_unique_products(matches))


@app.get("/image_search")
def image_search():
    image_url = request.args.get("image-url", "").strip()
    try:
        parsed = urlsplit(image_url)
        valid_url = parsed.scheme == "https" and parsed.hostname and not parsed.username
    except ValueError:
        valid_url = False
    if not valid_url:
        abort(400, description="Supply an HTTPS image URL.")
    key = os.environ.get("IMAGE_ANALYSIS_KEY")
    if not key:
        abort(503, description="Configure IMAGE_ANALYSIS_KEY to use image search.")

    payload = service_json("IMAGE_ANALYSIS_URL", headers={"secret": key}, json={"url": image_url})
    if not isinstance(payload, dict) or not isinstance(payload.get("tags"), list):
        abort(502, description="The image service returned an unexpected response.")
    tags = [
        tag["name"].casefold()
        for tag in payload["tags"]
        if isinstance(tag, dict) and isinstance(tag.get("name"), str)
        and tag["name"].strip() and isinstance(tag.get("confidence"), (int, float))
        and tag["confidence"] >= 0.97
    ]
    if tags and os.environ.get("TRANSLATION_URL"):
        key = os.environ.get("TRANSLATION_KEY")
        if not key:
            abort(503, description="Configure TRANSLATION_KEY to translate image tags.")
        response = service_json("TRANSLATION_URL", headers={"secret": key},
                                json=[{"text": tag} for tag in tags])
        if not isinstance(response, list):
            abort(502, description="The translation service returned an unexpected response.")
        for item in response:
            if not isinstance(item, dict):
                continue
            translations = item.get("translations")
            if not isinstance(translations, list):
                continue
            for translation in translations:
                if isinstance(translation, dict) and isinstance(translation.get("text"), str):
                    translated = translation["text"].strip().casefold()
                    if translated:
                        tags.append(translated)

    matches = [
        product for product in fetch_data()
        if any(tag in str(product.get("name", "")).casefold() for tag in tags)
    ]
    return product_page("Image search results", get_unique_products(matches))
