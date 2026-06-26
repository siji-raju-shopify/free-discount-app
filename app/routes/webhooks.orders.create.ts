import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, payload } = await authenticate.webhook(request);

  const order = payload;

  console.log("Order received:", order.id);

  if (!order.customer?.admin_graphql_api_id) {
    return new Response();
  }

  // Check if UGC offer was used
  const ugcOfferUsed = order.note_attributes?.some(
    (attr: any) =>
      attr.name === "ugc_offer" && attr.value === "true"
  );

  if (!ugcOfferUsed) {
    console.log("Normal order. Skipping tag.");
    return new Response();
  }

  const mutation = `
    mutation customerUpdate($input: CustomerInput!) {
      customerUpdate(input: $input) {
        customer {
          id
          tags
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

console.log("Customer ID:", order.customer.admin_graphql_api_id);

const response = await admin.graphql(mutation, {
  variables: {
    input: {
      id: order.customer.admin_graphql_api_id,
      tags: ["UGC_USED"],
    },
  },
});

const result = await response.json();

console.log("====================");
console.log("Customer Update Result");
console.log(JSON.stringify(result, null, 2));
console.log("====================");
};