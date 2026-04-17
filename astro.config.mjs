import { defineConfig } from "astro/config";
import { stainlessDocs } from "@stainless-api/docs";

export default defineConfig({
  integrations: [
    stainlessDocs({
      title: "Front Of House Docs",
      description: "Public API, SDK, and operator integration docs for Front Of House.",
      apiReference: {
        stainlessProject: "front-of-house-api",
        basePath: "/api",
        defaultLanguage: "typescript",
        expandResources: true,
        contentPanel: {
          layout: "double-pane"
        },
        tabs: [
          {
            label: "Guides",
            link: "/",
            sidebar: [
              "guides/partner-quickstart",
              "guides/authentication-and-org-scope",
              "guides/typescript-sdk-quickstart",
              "guides/python-sdk-pilot",
              "guides/agent-lifecycle",
              "guides/webhooks-security",
              "guides/idempotency-retries-and-rate-limits",
              "guides/error-handling-and-debugging",
              "guides/agent-testing",
              "reference/openapi-spec",
              "reference/docs-quality-scorecard",
              "reference/headers-and-contract",
              "reference/error-model",
              "reference/partner-api-versioning",
              "reference/partner-api-changelog"
            ]
          },
          {
            label: "API",
            link: "/api"
          }
        ],
        header: {
          layout: "stacked",
          links: [
            {
              label: "TypeScript SDK",
              link: "https://github.com/iiko38/front-of-house-sdk-typescript",
              variant: "ghost"
            },
            {
              label: "Python SDK",
              link: "https://github.com/iiko38/front-of-house-sdk-python",
              variant: "ghost"
            },
            {
              label: "OpenAPI",
              link: "/openapi/partner-openapi.yaml",
              variant: "ghost"
            }
          ]
        }
      }
    })
  ]
});
