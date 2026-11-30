# Cloud inventory search

A Flask coursework prototype for product search and stock aggregation. It groups duplicate inventory rows by product name, supports case-insensitive text search, and can match high-confidence image tags returned by an external service.

```sh
python -m pip install -r requirements.txt
python -m flask --app app run
```

From this directory, open the printed local URL. The default inventory uses three synthetic rows and works offline. A configured inventory endpoint should return a JSON object with a `data` array of product objects containing `name` and `stock`.

The [environment example](.env.example) lists optional upstream settings. Image search requires an image-analysis service and key. Translation is optional and requires a separate service and key. Configure those values in the process environment and use only image URLs suitable for sharing with the configured provider.
