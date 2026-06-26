import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useFetcher } from "react-router";

import { authenticate } from "../shopify.server";
import { boundary } from "@shopify/shopify-app-react-router/server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(`
    mutation {
      discountAutomaticAppCreate(
        automaticAppDiscount: {
          title: "Highest Product Free ABC123"
          functionHandle: "discount-function"
          startsAt: "2026-06-25T00:00:00Z"
        }
      ) {
        automaticAppDiscount {
          discountId
        }
        userErrors {
          field
          message
        }
      }
    }
  `);

  const json = await response.json();

  console.log(JSON.stringify(json, null, 2));

  return Response.json(json);
};

export default function Index() {
  const fetcher = useFetcher();

  const createDiscount = () => {
    fetcher.submit({}, { method: "post" });
  };

  return (
    <s-page heading="UGC Discount">
      <s-section heading="Highest Priced Product Free">
        <s-paragraph>
          This app creates an automatic discount that makes the highest priced
          product free when the UGC offer conditions are met.
        </s-paragraph>

        <s-stack direction="inline" gap="base">
          <s-button onClick={createDiscount}>
            Create Discount
          </s-button>
        </s-stack>

        {fetcher.data && (
  <pre>
    {JSON.stringify(fetcher.data, null, 2)}
  </pre>
)}
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};