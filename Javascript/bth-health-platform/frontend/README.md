# React frontend

The frontend provides a Swedish-language practice workflow with generated questions, hints, and grading feedback. Instructor views display course data, aggregate answer history, and feedback.

```sh
npm ci
HOST=127.0.0.1 npm start
npm run lint
npm test
CI=true npm run build
```

Start the [backend](../backend/) first. The development server proxies `/api` to port 5000 on loopback. The compiled UI uses relative API URLs, so serve it alongside Express using `BTH_WEB_ROOT` or configure the same origin to forward `/api` to Express.

The [environment example](.env.example) lists optional Microsoft Entra application and redirect URI settings. Restart the dev server after changing them. For the built UI, provide them when building.

The frontend Dockerfile builds static assets and serves them with Nginx. Use the same-origin Express setup above for a combined local application.
