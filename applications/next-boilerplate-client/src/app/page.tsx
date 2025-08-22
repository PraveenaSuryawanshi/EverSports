'use client'

import { useQuery } from '@apollo/client'
import { useState, useCallback, useEffect } from 'react'
import { MultiSelect } from './components/MultiSelect'
import { PRODUCTS_QUERY, USERS_QUERY, PURCHASES_QUERY} from '@/lib/queries'
import './globals.css'
import Pagination from './components/Pagination'
import PurchaseList from './components/PurchaseList'

interface Purchase {
  id: string
  date: string
  user: { id: string; firstName: string; lastName: string; email: string }
  product: { id: string; name: string }
}
interface ProductNode { id: string; name: string }
interface UserNode { id: string; firstName: string; lastName: string }

const PAGE_SIZE = 12

export default function Home() {
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([])
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([])

  // Cursor-based pagination state
  const [afterCursor, setAfterCursor] = useState<string | null>(null)
  const [cursorHistory, setCursorHistory] = useState<string[]>([])

  // Reset pagination when filters change
  useEffect(() => {
    setAfterCursor(null)
    setCursorHistory([])
  }, [selectedProductIds, selectedUserIds])

  const {
    data: productsData,
    loading: productsLoading,
    refetch: refetchProducts,
  } = useQuery(PRODUCTS_QUERY, {
    variables: { first: 100 }, // plenty for filters
    notifyOnNetworkStatusChange: true,
  })

  const {
    data: usersData,
    loading: usersLoading,
    refetch: refetchUsers,
  } = useQuery(USERS_QUERY, {
    variables: { first: 100 }, // plenty for filters
    notifyOnNetworkStatusChange: true,
  })

  const {
    data: purchasesData,
    loading: purchasesLoading,
    refetch: refetchPurchases,
  } = useQuery(PURCHASES_QUERY, {
    variables: {
      productIds: selectedProductIds.length ? selectedProductIds : undefined,
      userIds: selectedUserIds.length ? selectedUserIds : undefined,
      first: PAGE_SIZE,
      after: afterCursor ?? undefined,
    },
    notifyOnNetworkStatusChange: true,
  })

  const handleProductSearch = useCallback(
    (searchTerm: string) => refetchProducts({ searchTerm, first: 100 }),
    [refetchProducts]
  )

  const handleUserSearch = useCallback(
    (searchTerm: string) => refetchUsers({ searchTerm, first: 100 }),
    [refetchUsers]
  )

  const formatUserData = (users: UserNode[]): { id: string; name: string }[] =>
    users.map((u) => ({ id: u.id, name: `${u.firstName} ${u.lastName}` }))

  const clearFilters = () => {
    setSelectedProductIds([])
    setSelectedUserIds([])
  }

  const purchases: Purchase[] = purchasesData?.purchases?.nodes || []
  const pageInfo = purchasesData?.purchases?.pageInfo
  const products: ProductNode[] = productsData?.products?.nodes || []
  const users: UserNode[] = usersData?.users?.nodes || []

  const onNextPage = useCallback(() => {
    const end = pageInfo?.endCursor
    if (!end) return
    setCursorHistory((prev) => [...prev, afterCursor ?? ''])
    setAfterCursor(end)
    refetchPurchases({
      productIds: selectedProductIds.length ? selectedProductIds : undefined,
      userIds: selectedUserIds.length ? selectedUserIds : undefined,
      first: PAGE_SIZE,
      after: end,
    })
  }, [pageInfo?.endCursor, afterCursor, refetchPurchases, selectedProductIds, selectedUserIds])

  const onPrevPage = useCallback(() => {
    if (cursorHistory.length === 0) {
      setAfterCursor(null)
      refetchPurchases({
        productIds: selectedProductIds.length ? selectedProductIds : undefined,
        userIds: selectedUserIds.length ? selectedUserIds : undefined,
        first: PAGE_SIZE,
        after: undefined,
      })
      return
    }
    const newHistory = [...cursorHistory]
    const prevAfter = newHistory.pop() || null
    setCursorHistory(newHistory)
    setAfterCursor(prevAfter)
    refetchPurchases({
      productIds: selectedProductIds.length ? selectedProductIds : undefined,
      userIds: selectedUserIds.length ? selectedUserIds : undefined,
      first: PAGE_SIZE,
      after: prevAfter || undefined,
    })
  }, [cursorHistory, refetchPurchases, selectedProductIds, selectedUserIds])

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4 space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Purchased Products</h1>

          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Filters</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Products</label>
                <MultiSelect
                  items={products}
                  selectedItems={selectedProductIds}
                  onSelectionChange={setSelectedProductIds}
                  label="Select Products"
                  onSearch={handleProductSearch}
                  loading={productsLoading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Users</label>
                <MultiSelect
                  items={formatUserData(users)}
                  selectedItems={selectedUserIds}
                  onSelectionChange={setSelectedUserIds}
                  label="Select Users"
                  onSearch={handleUserSearch}
                  loading={usersLoading}
                />
              </div>
            </div>

            <button
              onClick={clearFilters}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
            >
              Clear Filters
            </button>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium text-gray-900">Results</h2>
                  <p className="mt-1 text-sm text-gray-600">
                    {purchases.length} purchase(s) on this page
                  </p>
                </div>
              </div>
            </div>

            {purchasesLoading ? (
              <div className="p-6 text-center text-gray-500">Loading purchases...</div>
            ) : purchases.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No purchases found matching your filters</div>
            ) : (
              <>
                <PurchaseList purchases={purchases} />
                <div className="px-6 pb-6">
                  <Pagination
                    pageInfo={pageInfo}
                    loading={purchasesLoading}
                    onNext={onNextPage}
                    onPrev={onPrevPage}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
