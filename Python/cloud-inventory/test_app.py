"""Regression tests for the Flask inventory prototype."""

import os
import unittest
from unittest.mock import patch

from app import app


class InventoryTests(unittest.TestCase):
    def setUp(self):
        env = patch.dict(os.environ, clear=True)
        env.start()
        self.addCleanup(env.stop)
        self.client = app.test_client()

    def test_demo_totals_and_case_insensitive_search(self):
        response = self.client.get("/unique")
        self.assertIn(b"Demo notebook", response.data)
        self.assertIn(b"<td>5</td>", response.data)

        response = self.client.get("/search", query_string={"query": "PENCIL"})
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"Demo pencil", response.data)
        self.assertNotIn(b"Demo notebook", response.data)

    def test_invalid_image_url_never_calls_provider(self):
        with patch("app.requests.request") as provider:
            response = self.client.get("/image_search", query_string={"image-url": "http://example.test"})
        self.assertEqual(response.status_code, 400)
        provider.assert_not_called()

    def test_image_search_requires_configuration(self):
        response = self.client.get("/image_search", query_string={"image-url": "https://example.test/image.png"})
        self.assertEqual(response.status_code, 503)

    def test_malformed_optional_translation_preserves_valid_matches(self):
        os.environ.update({
            "IMAGE_ANALYSIS_KEY": "test-key",
            "TRANSLATION_KEY": "test-key",
            "TRANSLATION_URL": "https://example.test/translate",
        })
        provider_responses = [
            {"tags": [{"name": "notebook", "confidence": 0.99}, {"name": "pencil", "confidence": 0.5}]},
            [{"translations": 42}, {"translations": [{"text": "notebook"}]}],
        ]
        with patch("app.service_json", side_effect=provider_responses):
            response = self.client.get("/image_search", query_string={"image-url": "https://example.test/image.png"})
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"Demo notebook", response.data)
        self.assertNotIn(b"Demo pencil", response.data)


if __name__ == "__main__":
    unittest.main()
