---
title: "Python SDK Pilot"
description: "The FOH Python SDK is a pilot surface focused on core partner operations."
---

The FOH Python SDK is a pilot surface focused on core partner operations.

## Scope

Current pilot supports:

- service-token authentication
- org-scoped client
- agents: list/get
- webhooks: list/register
- idempotency key helper

## Installation

Use the public repo:

```bash
python -m pip install "git+https://github.com/iiko38/front-of-house-sdk-python.git"
```

## Minimal auth + list flow

```python
from front_of_house_sdk import FohClient, get_service_token

service = get_service_token(
    email="operator@agency.com",
    password="replace-me",
    base_url="https://api.frontofhouse.okii.uk",
)

client = FohClient(
    token=service["token"],
    org_id="replace-with-org-uuid",
    base_url="https://api.frontofhouse.okii.uk",
)

agents = client.agents.list()
print("agents:", len(agents.get("agents", [])))
```

## Register a webhook

```python
from front_of_house_sdk import generate_idempotency_key

key = generate_idempotency_key("register-webhook")
webhook = client.webhooks.register(
    {"url": "https://example.com/foh/webhook"},
    idempotency_key=key,
)
print(webhook)
```

## Known pilot limits

- Not all API operations are exposed yet.
- Use direct REST calls for uncovered endpoints (`/api` has the canonical contract).
- Keep Python pilot usage server-side only.

## Related

- `guides/partner-quickstart.md`
- `guides/error-handling-and-debugging.md`
