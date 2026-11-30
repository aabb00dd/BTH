# Cloud inventory search

A Flask coursework prototype for product search and stock aggregation. It groups duplicate inventory rows by product name, supports case-insensitive text search, and can match high-confidence image tags returned by an external service.

## Local demonstration

![The running inventory page shows grouped totals of five demo notebooks and eight demo pencils](docs/images/demo-stock-totals.png)

The screenshot uses the built-in synthetic inventory and shows aggregation of duplicate product rows. Local checks covered the inventory page, stock totals, text search, and the missing image-service configuration response.

## Request flow

```mermaid
flowchart LR
    Browser["Browser form"] --> Flask["Flask route"]
    Flask -->|Default| Seed["Synthetic demo inventory"]
    Flask -->|When configured| Remote["Inventory JSON service"]
    Flask -->|Optional image workflow| Tags["Image analysis and optional translation"]
    Seed --> Aggregate["Filter and group by product name"]
    Remote --> Aggregate
    Tags --> Aggregate
    Aggregate --> Page["Rendered result table"]
```

```sh
python -m pip install -r requirements.txt
python -m flask --app app run
```

From this directory, open the printed local URL. The default inventory uses three synthetic rows and works offline. A configured inventory endpoint should return a JSON object with a `data` array of product objects containing `name` and `stock`.

The [environment example](.env.example) lists optional upstream settings. Image search requires an image-analysis service and key. Translation is optional and requires a separate service and key. Configure those values in the process environment and use only image URLs suitable for sharing with the configured provider.

## Tests

From this directory, run `python -m unittest -v` after installing the requirements. The tests use demo records and mocked provider responses. They cover totals, case-insensitive search, URL and configuration errors, and malformed optional translations. The Cloud Inventory workflow runs these tests when the project changes.
