export const ADD_CATEGORY = `
  mutation AddCategory($name: String!) {
    addCategory(name: $name) {
      id
      name
    }
  }
`;

export const ADD_SUB_CATEGORY = `
  mutation AddSubCategory($categoryID: ID!, $name: String!) {
    addSubCategory(categoryID: $categoryID, name: $name) {
      id
      name
    }
  }
`;

export const ADD_PRODUCT = `
  mutation AddProduct($input: NewProduct!) {
    createProduct(input: $input) {
      id
      name
    }
  }
`;

export const ADD_PRODUCT_VARIANT = `
 mutation CreateVariants($input: [NewVariant!]!) {
  createVariants(input: $input) {
    id
    name
    productId
    quantityType
    price
    stock
    imageUrl
    subcategoryID
    sellerId
    createdAt
  }
}
`;

export const UPDATE_PRODUCT_VARIANTS = `
  mutation UpdateVariants($input: [UpdateVariant]!) {
    updateVariants(input: $input) {
      id
      productId
      name
      price
      stock
    }
  }
`;

export const CREATE_SESSION_CHECKOUT = `
mutation CreateCheckoutSession($input: CreateCheckoutSessionInput!){
  createCheckoutSession(input:$input){
    externalId status expiresAt
  }
}`;

export const UPDATE_SESSION_ADDRESS = `
mutation UpdateSessionAddress($input: UpdateSessionAddressInput!){
  updateSessionAddress(input:$input){
    success
  }
}`;

export const UPDATE_SESSION_PAYMENT_METHOD = `
mutation UpdateSessionPayment($input: UpdateSessionPaymentMethodInput!){
  updateSessionPaymentMethod(input:$input){
    success
  }
}`;

export const CONFIRM_CHECKOUT_SESSION = `
mutation ConfirmCheckoutSession($input: ConfirmCheckoutSessionInput!){
  confirmCheckoutSession(input:$input){
    success
    message
    order_external_id
   }
}`;

export const CREATE_POS_ORDER = `
mutation CreatePosOrder($input: CreatePosOrderInput!) {
  createPosOrder(input: $input) {
    success
    message
    order {
      id
      externalId
      invoiceNumber
      status
      pricing {
        currency
        subtotal
        tax
        discount
        shippingFee
        total
      }
      items {
        id
        quantity
        quantityType
        pricing {
          price
          subtotal
        }
        variant {
          id
          name
          productName
          imageUrl
        }
      }
      timestamps {
        createdAt
        updatedAt
      }
    }
  }
}`;
