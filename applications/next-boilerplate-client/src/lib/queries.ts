import { gql } from '@apollo/client'

export const PRODUCTS_QUERY_EXAMPLE = gql`
  query Products($first: Int) {
    products(first: $first) {
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
      nodes {
        id
        name
      }
    }
  }
`

export const PRODUCTS_QUERY = gql`
  query Products($searchTerm: String, $first: Int) {
    products(searchTerm: $searchTerm, first: $first) {
      nodes {
        id
        name
        imageUrl
      }
    }
  }
`

export const USERS_QUERY = gql`
  query Users($searchTerm: String, $first: Int) {
    users(searchTerm: $searchTerm, first: $first) {
      nodes {
        id
        firstName
        lastName
      }
    }
  }
`

export const PURCHASES_QUERY = gql`
  query Purchases(
    $productIds: [ID]
    $userIds: [ID]
    $first: Int
    $last: Int
    $before: String
    $after: String
  ) {
    purchases(
      productIds: $productIds
      userIds: $userIds
      first: $first
      last: $last
      before: $before
      after: $after
    ) {
      nodes {
        id
        date
        user { id firstName lastName email }
        product { id name imageUrl}
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }`